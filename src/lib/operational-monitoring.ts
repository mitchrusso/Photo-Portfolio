import { isStorageRetentionLock } from "@/lib/storage-retention-policy"
import { createHash } from "node:crypto"

import { getPrismaClient } from "@/lib/db"
import { hasRequiredGmailScopes } from "@/lib/partnership-crm/google"
import { supportGmailAddress, supportGmailIsConfigured } from "@/lib/support-gmail"
import {
  getEmailQuotaLevel,
  getEmailQuotaLimits,
  getEmailQuotaWindowStarts,
} from "@/lib/email-delivery-policy"
import {
  CRITICAL_ALERT_COOLDOWN_MS,
  criticalAlertCooldownElapsed,
  stripeWebhookStaleBefore,
} from "@/lib/operational-health-rules"
import { assertPhotoStorageConfigured, getPhotoStorageProvider } from "@/lib/photo-storage"
import { getSupportBrand } from "@/lib/support-brands"
import { sendSupportGmail } from "@/lib/support-gmail"
import { getStripeConfigSummary } from "@/lib/stripe-config"

export type OperationalCategory = "AI" | "AUTH" | "BILLING" | "EMAIL" | "STORAGE" | "SYSTEM" | "UPLOAD"
export type OperationalSeverity = "CRITICAL" | "ERROR" | "INFO" | "WARNING"
export type OperationalServiceStatus = "DEGRADED" | "HEALTHY" | "OUTAGE"

type RecordOperationalEventInput = {
  category: OperationalCategory
  countOccurrence?: boolean
  fingerprint?: string
  message: string
  metadata?: Record<string, boolean | number | string | null | undefined>
  severity: OperationalSeverity
  source: string
  workspaceId?: string | null
}

function safeMessage(value: string) {
  return value.replace(/[\r\n]+/g, " ").trim().slice(0, 1000) || "Operational failure"
}

function cleanMetadata(value: Record<string, boolean | number | string | null | undefined> | undefined) {
  if (!value) return undefined
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, item]) => item !== undefined)
      .slice(0, 24)
      .map(([key, item]) => [key.slice(0, 80), typeof item === "string" ? item.slice(0, 500) : item]),
  )
}

function eventFingerprint(input: RecordOperationalEventInput) {
  if (input.fingerprint?.trim()) return input.fingerprint.trim().slice(0, 190)
  return createHash("sha256")
    .update([input.category, input.source, input.workspaceId ?? "platform", safeMessage(input.message)].join("|"))
    .digest("hex")
}

async function sendCriticalAlert(input: RecordOperationalEventInput, eventId: string, now: Date) {
  if (process.env.VERCEL_ENV !== "production") return false
  const brand = getSupportBrand()
  const adminUrl = `${(process.env.NEXT_PUBLIC_APP_URL ?? "https://photoview.io").replace(/\/+$/, "")}/admin?tab=health`
  const message = safeMessage(input.message)
  const deliveryKey = `operational-alert:${eventId}:${Math.floor(now.getTime() / CRITICAL_ALERT_COOLDOWN_MS)}`

  try {
    const delivery = await sendSupportGmail({
      body: `${message}\n\nSource: ${input.source}\nSeverity: ${input.severity}\nIncident: ${eventId}\n\nReview system health: ${adminUrl}`,
      deliveryKey,
      html: "",
      subject: `[PhotoView.io] ${input.category} incident`,
      to: brand.supportEmail,
    })
    if (delivery.state !== "sent" || !delivery.messageId) {
      console.error(JSON.stringify({ level: "error", message: "Operational alert Gmail delivery is not configured" }))
      return false
    }
    return true
  } catch (error) {
    console.error(JSON.stringify({
      error: error instanceof Error ? error.message : String(error),
      level: "error",
      message: "Operational alert email failed",
    }))
    return false
  }
}

export async function recordOperationalEvent(input: RecordOperationalEventInput) {
  const message = safeMessage(input.message)
  const fingerprint = eventFingerprint(input)
  const now = new Date()

  console.error(JSON.stringify({
    category: input.category,
    fingerprint,
    level: input.severity === "INFO" ? "info" : input.severity.toLowerCase(),
    message,
    source: input.source,
    workspaceId: input.workspaceId ?? null,
  }))

  if (!process.env.DATABASE_URL) return null

  try {
    const prisma = getPrismaClient()
    const event = await prisma.operationalEvent.upsert({
      create: {
        category: input.category,
        fingerprint,
        firstOccurredAt: now,
        lastOccurredAt: now,
        message,
        metadata: cleanMetadata(input.metadata),
        severity: input.severity,
        source: input.source,
        workspaceId: input.workspaceId ?? null,
      },
      update: {
        lastOccurredAt: now,
        message,
        metadata: cleanMetadata(input.metadata),
        occurrenceCount: input.countOccurrence === false ? 1 : { increment: 1 },
        resolvedAt: null,
        severity: input.severity,
        status: "OPEN",
        workspaceId: input.workspaceId ?? null,
      },
      where: { fingerprint },
    })

    const shouldAlert = input.severity === "CRITICAL" && criticalAlertCooldownElapsed(event.lastAlertedAt, now)
    if (shouldAlert) {
      const claimed = await prisma.operationalEvent.updateMany({
        data: { lastAlertedAt: now },
        where: {
          id: event.id,
          OR: [
            { lastAlertedAt: null },
            { lastAlertedAt: { lte: new Date(now.getTime() - CRITICAL_ALERT_COOLDOWN_MS) } },
          ],
        },
      })
      if (claimed.count === 1) {
        const delivered = await sendCriticalAlert(input, event.id, now)
        if (!delivered) {
          await prisma.operationalEvent.updateMany({
            data: { lastAlertedAt: event.lastAlertedAt },
            where: { id: event.id, lastAlertedAt: now },
          })
        }
      }
    }

    return event
  } catch (error) {
    console.error(JSON.stringify({
      error: error instanceof Error ? error.message : String(error),
      level: "error",
      message: "Operational event persistence failed",
      source: input.source,
    }))
    return null
  }
}

export async function resolveOperationalEventByFingerprint(fingerprint: string) {
  if (!process.env.DATABASE_URL) return
  await getPrismaClient().operationalEvent.updateMany({
    data: { resolvedAt: new Date(), status: "RESOLVED" },
    where: { fingerprint, status: "OPEN" },
  })
}

export async function resolveOperationalEventsByFingerprintPrefix(fingerprintPrefix: string) {
  if (!process.env.DATABASE_URL) return
  await getPrismaClient().operationalEvent.updateMany({
    data: { resolvedAt: new Date(), status: "RESOLVED" },
    where: { fingerprint: { startsWith: fingerprintPrefix }, status: "OPEN" },
  })
}

export async function resolveOperationalEventById(id: string) {
  return getPrismaClient().operationalEvent.update({
    data: { resolvedAt: new Date(), status: "RESOLVED" },
    where: { id },
  })
}

export async function getSubscriberServiceNotice() {
  if (!process.env.DATABASE_URL) return null
  const recentCutoff = new Date(Date.now() - 60 * 60 * 1000)
  const criticalCount = await getPrismaClient().operationalEvent.count({
    where: {
      lastOccurredAt: { gte: recentCutoff },
      severity: "CRITICAL",
      status: "OPEN",
      workspaceId: null,
    },
  })
  return criticalCount > 0
    ? "Some PhotoView.io services are experiencing delays. Your stored photographs remain safe; please retry the action shortly."
    : null
}

// Use one grouped snapshot so retention waits and genuine failures cannot drift
// between separate count queries. Unknown/null errors remain genuine failures.
export async function getStorageCleanupHealth() {
  const groups = await getPrismaClient().storageDeletionJob.groupBy({
    by: ["lastError"],
    where: { status: "FAILED" },
    _count: { _all: true },
  })
  let failedDeletionJobs = 0
  let deferredDeletionJobs = 0
  for (const group of groups) {
    if (group.lastError && isStorageRetentionLock(group.lastError)) deferredDeletionJobs += group._count._all
    else failedDeletionJobs += group._count._all
  }
  return { failedDeletionJobs, deferredDeletionJobs }
}

export async function getOperationalHealthSummary() {
  const prisma = getPrismaClient()
  const now = new Date()
  const since24Hours = new Date(now.getTime() - 24 * 60 * 60 * 1000)
  const quotaLimits = getEmailQuotaLimits()
  const quotaWindows = getEmailQuotaWindowStarts(now)
  const [
    events,
    storageCleanup,
    failedAutomationEmails,
    failedSupportEmails,
    failedWebhookEvents,
    staleWebhookEvents,
    emailAttempts24Hours,
    acceptedEmails24Hours,
    transactionalEmailAttempts24Hours,
    retryableEmailAttempts,
    deliveredEmails,
    deliveryProblemEmails,
    dailyEmailsSent,
    monthlyEmailsSent,
    recentEmailAttempts,
    supportAcceptedEmails24Hours,
    supportDeliveredEmails24Hours,
    supportPendingEmails,
    supportGmailConnection,
  ] = await Promise.all([
    prisma.operationalEvent.findMany({
      include: { workspace: { select: { name: true } } },
      orderBy: { lastOccurredAt: "desc" },
      take: 100,
    }),
    getStorageCleanupHealth(),
    prisma.emailAutomationDelivery.count({
      where: { status: "FAILED", updatedAt: { gte: since24Hours } },
    }),
    prisma.supportEmailOutbox.count({
      where: { status: "FAILED", updatedAt: { gte: since24Hours } },
    }),
    prisma.stripeWebhookEvent.count({ where: { status: "FAILED" } }),
    prisma.stripeWebhookEvent.count({
      where: { status: "PROCESSING", updatedAt: { lt: stripeWebhookStaleBefore(now) } },
    }),
    prisma.emailDeliveryAttempt.count({
      where: { createdAt: { gte: since24Hours } },
    }),
    prisma.emailDeliveryAttempt.count({
      where: { createdAt: { gte: since24Hours }, status: "SENT" },
    }),
    prisma.emailDeliveryAttempt.findMany({
      orderBy: { createdAt: "desc" },
      select: { requestId: true, status: true },
      where: {
        createdAt: { gte: since24Hours },
      },
    }),
    prisma.emailDeliveryAttempt.count({
      where: { createdAt: { gte: since24Hours }, status: "RETRYABLE_FAILURE" },
    }),
    prisma.emailDeliveryAttempt.count({
      where: {
        deliveryStatus: "DELIVERED",
        deliveryUpdatedAt: { gte: since24Hours },
      },
    }),
    prisma.emailDeliveryAttempt.count({
      where: {
        deliveryStatus: {
          in: ["BOUNCED", "COMPLAINED", "DELIVERY_DELAYED", "FAILED", "SUPPRESSED"],
        },
        deliveryUpdatedAt: { gte: since24Hours },
      },
    }),
    prisma.emailDeliveryAttempt.count({
      where: { createdAt: { gte: quotaWindows.day }, status: "SENT" },
    }),
    prisma.emailDeliveryAttempt.count({
      where: { createdAt: { gte: quotaWindows.month }, status: "SENT" },
    }),
    prisma.emailDeliveryAttempt.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        attempt: true,
        createdAt: true,
        deliveryStatus: true,
        deliveryUpdatedAt: true,
        errorCode: true,
        httpStatus: true,
        id: true,
        messageType: true,
        recipientDomain: true,
        status: true,
      },
      take: 20,
    }),
    prisma.supportEmailOutbox.count({
      where: { sentAt: { gte: since24Hours }, status: { in: ["SENT", "DELIVERED"] } },
    }),
    prisma.supportEmailOutbox.count({
      where: { deliveryCheckedAt: { gte: since24Hours }, status: "DELIVERED" },
    }),
    prisma.supportEmailOutbox.count({
      where: { status: { in: ["PENDING", "PROCESSING", "RETRY"] } },
    }),
    prisma.supportGoogleConnection.findUnique({ select: { email: true, scopes: true }, where: { email: supportGmailAddress() } }),
  ])
  const stripe = getStripeConfigSummary()
  let storageConfigured = true
  try {
    assertPhotoStorageConfigured()
  } catch {
    storageConfigured = false
  }
  const emailSendingConfigured = Boolean(process.env.RESEND_API_KEY && (process.env.EMAIL_FROM || process.env.RESEND_FROM_EMAIL))
  const emailWebhookConfigured = Boolean(process.env.RESEND_WEBHOOK_SECRET)
  const supportGmailConnected = supportGmailIsConfigured() && Boolean(supportGmailConnection && hasRequiredGmailScopes(supportGmailConnection.scopes))
  const dailyEmailLevel = getEmailQuotaLevel(dailyEmailsSent, quotaLimits.daily)
  const monthlyEmailLevel = getEmailQuotaLevel(monthlyEmailsSent, quotaLimits.monthly)
  const latestTransactionalStatusByRequest = new Map<string, string>()
  for (const attempt of transactionalEmailAttempts24Hours) {
    if (!latestTransactionalStatusByRequest.has(attempt.requestId)) latestTransactionalStatusByRequest.set(attempt.requestId, attempt.status)
  }
  const failedTransactionalEmails = [...latestTransactionalStatusByRequest.values()].filter((status) => ["FAILED", "NOT_CONFIGURED"].includes(status)).length
  const failedEmails24Hours = failedAutomationEmails + failedSupportEmails + failedTransactionalEmails
  const emailDegraded = !emailSendingConfigured
    || !emailWebhookConfigured
    || failedEmails24Hours > 0
    || dailyEmailLevel !== "healthy"
    || monthlyEmailLevel !== "healthy"
  const { failedDeletionJobs, deferredDeletionJobs } = storageCleanup
  const aiConfigured = Boolean(process.env.OPENAI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY)
  const openEvents = events.filter((event) => event.status === "OPEN")
  const criticalCount = openEvents.filter((event) => event.severity === "CRITICAL").length
  const warningCount = openEvents.filter((event) => ["ERROR", "WARNING"].includes(event.severity)).length
  const status: OperationalServiceStatus = criticalCount > 0
    ? "OUTAGE"
    : warningCount > 0 || failedDeletionJobs > 0 || deferredDeletionJobs > 0 || emailDegraded || !supportGmailConnected || failedWebhookEvents > 0 || staleWebhookEvents > 0 || !storageConfigured || (!stripe.isLiveReady && !stripe.isTestReady)
      ? "DEGRADED"
      : "HEALTHY"

  return {
    criticalCount,
    emailHealth: {
      accepted24Hours: acceptedEmails24Hours,
      attempts24Hours: emailAttempts24Hours,
      daily: {
        level: dailyEmailLevel,
        limit: quotaLimits.daily,
        sent: dailyEmailsSent,
      },
      failed24Hours: failedEmails24Hours,
      delivered24Hours: deliveredEmails,
      deliveryProblems24Hours: deliveryProblemEmails,
      monthly: {
        level: monthlyEmailLevel,
        limit: quotaLimits.monthly,
        sent: monthlyEmailsSent,
      },
      recentAttempts: recentEmailAttempts.map((attempt) => ({
        ...attempt,
        createdAt: attempt.createdAt.toISOString(),
        deliveryUpdatedAt: attempt.deliveryUpdatedAt?.toISOString() ?? null,
      })),
      retryableAttempts24Hours: retryableEmailAttempts,
      supportAccepted24Hours: supportAcceptedEmails24Hours,
      supportDelivered24Hours: supportDeliveredEmails24Hours,
      supportPending: supportPendingEmails,
    },
    events: events.map((event) => ({
      category: event.category,
      firstOccurredAt: event.firstOccurredAt.toISOString(),
      id: event.id,
      lastOccurredAt: event.lastOccurredAt.toISOString(),
      message: event.message,
      occurrenceCount: event.occurrenceCount,
      resolvedAt: event.resolvedAt?.toISOString() ?? null,
      severity: event.severity,
      source: event.source,
      status: event.status,
      workspaceName: event.workspace?.name ?? null,
    })),
    openCount: openEvents.length,
    services: [
      { detail: "Database queries are responding.", key: "database", label: "Database", status: "HEALTHY" as const },
      {
        detail: storageConfigured
          ? `${getPhotoStorageProvider() === "r2" ? "Cloudflare R2" : "Vercel Blob"} configured; ${failedDeletionJobs} failed cleanup jobs; ${deferredDeletionJobs} awaiting retention release (daily retry).`
          : "Photo storage configuration is incomplete.",
        key: "storage",
        label: "Photo storage",
        status: storageConfigured && failedDeletionJobs === 0 && deferredDeletionJobs === 0 ? "HEALTHY" as const : "DEGRADED" as const,
      },
      {
        detail: `${stripe.isLiveReady ? "Live billing configured." : stripe.isTestReady ? "Stripe test mode is ready." : "Stripe configuration needs attention."} ${failedWebhookEvents} failed and ${staleWebhookEvents} stale webhook events.`,
        key: "billing",
        label: "Billing",
        status: (stripe.isLiveReady || stripe.isTestReady) && failedWebhookEvents === 0 && staleWebhookEvents === 0 ? "HEALTHY" as const : "DEGRADED" as const,
      },
      {
        detail: emailSendingConfigured && emailWebhookConfigured
          ? `${dailyEmailsSent}/${quotaLimits.daily} sent today; ${acceptedEmails24Hours} provider-accepted, ${deliveredEmails} delivery-confirmed, ${deliveryProblemEmails} delivery problems, and ${failedEmails24Hours} send failures in 24 hours.`
          : !emailSendingConfigured
            ? "Email sending is not configured."
            : "Email sending works, but the signed Resend delivery webhook is not configured.",
        key: "email",
        label: "Email",
        status: emailDegraded ? "DEGRADED" as const : "HEALTHY" as const,
      },
      {
        detail: supportGmailConnected
          ? `Subscriber support responses are sent through ${supportGmailAddress()} Gmail; ${supportDeliveredEmails24Hours} verified delivered and ${supportPendingEmails} pending.`
          : `${supportGmailAddress()} Gmail needs to be connected before subscriber support responses can be sent.`,
        key: "support-email",
        label: "Support email",
        status: supportGmailConnected ? "HEALTHY" as const : "DEGRADED" as const,
      },
      {
        detail: aiConfigured ? "Subscriber AI assistance is configured." : "AI assistance configuration is missing.",
        key: "ai",
        label: "AI assistance",
        status: aiConfigured ? "HEALTHY" as const : "DEGRADED" as const,
      },
    ],
    status,
    warningCount,
  }
}
