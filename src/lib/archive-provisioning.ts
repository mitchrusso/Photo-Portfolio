import { randomBytes } from "node:crypto"
import Stripe from "stripe"

import { archiveLaunchWaiver } from "@/lib/archive-launch-policy"
import { getPrismaClient } from "@/lib/db"
import {
  ARCHIVE_PROVISIONING_FEE_CENTS,
  archiveProvisioningIsActive,
} from "@/lib/archive-storage"

export class ArchiveProvisioningError extends Error {
  readonly code: string
  readonly status: number

  constructor(
    code: string,
    message: string,
    status: number,
  ) {
    super(message)
    this.code = code
    this.name = "ArchiveProvisioningError"
    this.status = status
  }
}

function stripeClient() {
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) throw new ArchiveProvisioningError("billing_not_configured", "Archive activation is temporarily unavailable.", 503)
  return new Stripe(key, { apiVersion: "2026-12-16.endive" })
}

function integrationIdentifier() {
  return `photoview-archive-${randomBytes(8).toString("hex").slice(0, 8)}`
}

export async function createArchiveProvisioningCheckout({
  appUrl,
  workspaceId,
}: {
  appUrl: string
  workspaceId: string
}) {
  const prisma = getPrismaClient()
  const subscription = await prisma.subscription.findUnique({
    include: {
      plan: { select: { slug: true } },
      workspace: {
        include: {
          archiveProvisioning: true,
          members: {
            include: { user: true },
            orderBy: [{ role: "asc" }, { createdAt: "asc" }],
          },
        },
      },
    },
    where: { workspaceId },
  })
  if (!subscription) throw new ArchiveProvisioningError("account_not_found", "The PhotoView account could not be found.", 404)
  if (!new Set(["ACTIVE", "TRIALING"]).has(subscription.status)) {
    throw new ArchiveProvisioningError("subscription_inactive", "Reactivate the PhotoView subscription before enabling archival storage.", 409)
  }
  if (archiveProvisioningIsActive(subscription.workspace.archiveProvisioning?.status)) {
    return { alreadyActive: true as const, checkoutUrl: null }
  }

  const launchStart = process.env.ARCHIVE_LAUNCH_START_AT
  if (launchStart && !archiveLaunchWaiver(launchStart, new Date(launchStart))) {
    throw new ArchiveProvisioningError("launch_configuration_invalid", "Archive activation is temporarily unavailable. No charge was started.", 503)
  }
  const launchWaiver = archiveLaunchWaiver(launchStart)
  if (subscription.plan.slug === "premier" || launchWaiver) {
    await waiveArchiveProvisioningFee({
      workspaceId,
      waivedByUserId: null,
      reason: subscription.plan.slug === "premier"
        ? "Archive setup fee included with the Premier plan."
        : `Archive launch offer: setup fee waived through ${launchWaiver!.endsAt}.`,
    })
    return { alreadyActive: true as const, checkoutUrl: null }
  }

  const stripe = stripeClient()
  const pendingSessionId = subscription.workspace.archiveProvisioning?.status === "CHECKOUT_PENDING"
    ? subscription.workspace.archiveProvisioning.stripeCheckoutSessionId
    : null
  if (pendingSessionId) {
    try {
      const pending = await stripe.checkout.sessions.retrieve(pendingSessionId)
      if (pending.status === "open" && pending.url) {
        return { alreadyActive: false as const, checkoutUrl: pending.url }
      }
      if (pending.status === "complete" && pending.payment_status === "paid") {
        await fulfillArchiveProvisioningCheckout(pending as unknown as StripeCheckoutRecord)
        return { alreadyActive: true as const, checkoutUrl: null }
      }
      if (pending.status === "complete" && pending.payment_status === "unpaid") {
        throw new ArchiveProvisioningError(
          "payment_processing",
          "The archive activation payment is still processing. Wait for confirmation before trying again.",
          409,
        )
      }
    } catch (error) {
      if (error instanceof ArchiveProvisioningError) throw error
      if ((error as { statusCode?: number } | null)?.statusCode !== 404) {
        throw new ArchiveProvisioningError(
          "pending_checkout_unverified",
          "PhotoView could not verify the pending Stripe checkout. No new charge was started.",
          409,
        )
      }
      // The old session may have expired or been removed. A new attempt below
      // gets its own idempotency key and replaces the stale pending reference.
    }
  }

  await prisma.archiveProvisioning.upsert({
    create: { feeCents: ARCHIVE_PROVISIONING_FEE_CENTS, workspaceId },
    update: {},
    where: { workspaceId },
  })
  const attempt = await prisma.archiveProvisioning.update({
    data: {
      checkoutAttempt: { increment: 1 },
      feeCents: ARCHIVE_PROVISIONING_FEE_CENTS,
      status: "REQUIRED",
      stripeCheckoutSessionId: null,
    },
    where: { workspaceId },
  })
  const owner = subscription.workspace.members.find((member) => member.role === "OWNER") ?? subscription.workspace.members[0]
  const metadata = {
    feeCents: String(attempt.feeCents),
    purpose: "archive_provisioning",
    workspaceId,
  }
  const checkout = await stripe.checkout.sessions.create({
    cancel_url: `${appUrl}/dashboard?panel=settings&settings=archive&archiveActivation=cancelled`,
    ...(subscription.stripeCustomerId
      ? { customer: subscription.stripeCustomerId }
      : { customer_email: subscription.workspace.supportEmail ?? owner?.user.email ?? undefined }),
    integration_identifier: integrationIdentifier(),
    line_items: [{
      price_data: {
        currency: "usd",
        product_data: {
          description: "One-time account preparation for PhotoView Archive. No monthly Archive, per-file, restore, or separate storage fees. Files use the PhotoView plan allowance.",
          name: "PhotoView archival storage provisioning",
        },
        unit_amount: attempt.feeCents,
      },
      quantity: 1,
    }],
    metadata,
    mode: "payment",
    payment_intent_data: { metadata },
    success_url: `${appUrl}/dashboard?panel=settings&settings=archive&archiveActivation=success`,
  }, {
    idempotencyKey: `archive-provisioning:${workspaceId}:${attempt.checkoutAttempt}`,
  })
  if (!checkout.url) throw new ArchiveProvisioningError("checkout_unavailable", "Stripe could not open archive activation checkout.", 502)

  await prisma.archiveProvisioning.update({
    data: {
      status: "CHECKOUT_PENDING",
      stripeCheckoutSessionId: checkout.id,
    },
    where: { workspaceId },
  })
  return { alreadyActive: false as const, checkoutUrl: checkout.url }
}

type StripeCheckoutRecord = Record<string, unknown>

function stringValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value : null
}

function metadataFrom(session: StripeCheckoutRecord) {
  return typeof session.metadata === "object" && session.metadata !== null
    ? session.metadata as Record<string, unknown>
    : {}
}

export async function fulfillArchiveProvisioningCheckout(session: StripeCheckoutRecord) {
  const metadata = metadataFrom(session)
  const workspaceId = stringValue(metadata.workspaceId)
  const checkoutSessionId = stringValue(session.id)
  const expectedFee = Number(stringValue(metadata.feeCents))
  const amountTotal = typeof session.amount_total === "number" ? session.amount_total : null
  const paymentStatus = stringValue(session.payment_status)
  const currency = stringValue(session.currency)?.toLowerCase()
  if (!workspaceId || !checkoutSessionId || !Number.isInteger(expectedFee)) {
    return { handled: true, persisted: false, reason: "Archive activation checkout metadata was incomplete." }
  }
  if (paymentStatus !== "paid" || currency !== "usd" || amountTotal !== expectedFee || expectedFee !== ARCHIVE_PROVISIONING_FEE_CENTS) {
    return { handled: true, persisted: false, reason: "Archive activation payment was not confirmed for the required amount." }
  }

  const prisma = getPrismaClient()
  const workspace = await prisma.workspace.findUnique({ select: { id: true }, where: { id: workspaceId } })
  if (!workspace) return { handled: true, persisted: false, reason: "The archive activation workspace no longer exists." }
  const activatedAt = new Date()
  await prisma.archiveProvisioning.upsert({
    create: {
      activatedAt,
      feeCents: expectedFee,
      status: "ACTIVE",
      stripeCheckoutSessionId: checkoutSessionId,
      workspaceId,
    },
    update: {
      activatedAt,
      feeCents: expectedFee,
      status: "ACTIVE",
      stripeCheckoutSessionId: checkoutSessionId,
      waivedAt: null,
      waivedByUserId: null,
      waiverReason: null,
    },
    where: { workspaceId },
  })
  return { handled: true, persisted: true, workspaceId }
}

export async function failArchiveProvisioningCheckout(session: StripeCheckoutRecord) {
  const metadata = metadataFrom(session)
  const workspaceId = stringValue(metadata.workspaceId)
  const checkoutSessionId = stringValue(session.id)
  if (!workspaceId || !checkoutSessionId) {
    return { handled: true, persisted: false, reason: "Archive activation failure metadata was incomplete." }
  }
  const updated = await getPrismaClient().archiveProvisioning.updateMany({
    data: { status: "REQUIRED", stripeCheckoutSessionId: null },
    where: { status: "CHECKOUT_PENDING", stripeCheckoutSessionId: checkoutSessionId, workspaceId },
  })
  return {
    handled: true,
    persisted: updated.count === 1,
    reason: updated.count === 1 ? undefined : "The failed archive checkout was no longer pending.",
    workspaceId,
  }
}

export async function waiveArchiveProvisioningFee({
  reason,
  waivedByUserId,
  workspaceId,
}: {
  reason: string
  waivedByUserId: string | null
  workspaceId: string
}) {
  const prisma = getPrismaClient()
  const existing = await prisma.archiveProvisioning.findUnique({ where: { workspaceId } })
  if (existing?.status === "ACTIVE") {
    return { previousStatus: "ACTIVE", status: "ACTIVE" as const }
  }

  if (existing?.status === "CHECKOUT_PENDING" && existing.stripeCheckoutSessionId) {
    const stripe = stripeClient()
    let checkout: Stripe.Checkout.Session
    try {
      checkout = await stripe.checkout.sessions.retrieve(existing.stripeCheckoutSessionId)
    } catch {
      throw new ArchiveProvisioningError(
        "pending_checkout_unverified",
        "The pending Stripe checkout could not be verified, so the fee was not waived.",
        409,
      )
    }
    if (checkout.status === "complete" && checkout.payment_status === "paid") {
      await fulfillArchiveProvisioningCheckout(checkout as unknown as StripeCheckoutRecord)
      throw new ArchiveProvisioningError("already_paid", "The archive setup payment already completed and was not replaced by a waiver.", 409)
    }
    if (checkout.status === "open") {
      await stripe.checkout.sessions.expire(existing.stripeCheckoutSessionId)
    }
  }

  const waivedAt = new Date()
  await prisma.archiveProvisioning.upsert({
    create: {
      feeCents: ARCHIVE_PROVISIONING_FEE_CENTS,
      status: "WAIVED",
      waivedAt,
      waivedByUserId,
      waiverReason: reason,
      workspaceId,
    },
    update: {
      status: "WAIVED",
      stripeCheckoutSessionId: null,
      waivedAt,
      waivedByUserId,
      waiverReason: reason,
    },
    where: { workspaceId },
  })
  return { previousStatus: existing?.status ?? "REQUIRED", status: "WAIVED" as const }
}
