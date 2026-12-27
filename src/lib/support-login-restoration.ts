import { getPrismaClient } from "@/lib/db"
import {
  emailRecipientHash,
  ESSENTIAL_GMAIL_FALLBACK_REASON,
  ESSENTIAL_GMAIL_FALLBACK_SOURCE,
  normalizedEmail,
} from "@/lib/email-suppression"
import { requestMagicLogin } from "@/lib/magic-login"
import { recordOperationalEvent, resolveOperationalEventByFingerprint } from "@/lib/operational-monitoring"
import { queueSupportEmail } from "@/lib/support-email-outbox"
import {
  isExplicitLoginEmailRestorationConsent,
  LOGIN_EMAIL_RESTORATION_CONSENT_REQUIRED_PREFIX,
  LOGIN_EMAIL_RESTORATION_DELIVERY_PENDING_PREFIX,
} from "@/lib/support-login-restoration-rules"

const TERMINAL_DELIVERY_STATES = new Set(["BOUNCED", "COMPLAINED", "FAILED", "SUPPRESSED"])
const TERMINAL_DELIVERY_STATE_LIST = [...TERMINAL_DELIVERY_STATES]

function pendingAttemptId(note: string | null) {
  if (!note?.startsWith(LOGIN_EMAIL_RESTORATION_DELIVERY_PENDING_PREFIX)) return null
  const attemptId = note.slice(LOGIN_EMAIL_RESTORATION_DELIVERY_PENDING_PREFIX.length).split("|")[0]?.trim()
  return attemptId || null
}

async function removeResendSuppression(email: string) {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  if (!apiKey) throw new Error("RESEND_API_KEY is not configured.")
  const response = await fetch(`https://api.resend.com/suppressions/${encodeURIComponent(email)}`, {
    headers: { Authorization: `Bearer ${apiKey}` },
    method: "DELETE",
  })
  if (response.ok || response.status === 404) return
  const body = await response.json().catch(() => null) as { message?: unknown } | null
  const detail = typeof body?.message === "string" ? body.message.slice(0, 240) : `HTTP ${response.status}`
  throw new Error(`Resend suppression removal failed: ${detail}`)
}

async function startRestoration(report: {
  id: string
  reporterEmail: string
  reporterName: string
}) {
  const prisma = getPrismaClient()
  const email = normalizedEmail(report.reporterEmail)
  const latestInbound = await prisma.supportCaseMessage.findFirst({
    orderBy: { receivedAt: "desc" },
    select: { body: true, receivedAt: true, senderEmail: true },
    where: { direction: "INBOUND", reportId: report.id },
  })
  if (!latestInbound
    || normalizedEmail(latestInbound.senderEmail) !== email
    || !isExplicitLoginEmailRestorationConsent(latestInbound.body)) {
    return { reportId: report.id, state: "awaiting_consent" as const }
  }

  const alreadyAccepted = await prisma.emailDeliveryAttempt.findFirst({
    orderBy: { createdAt: "desc" },
    select: { id: true, providerMessageId: true },
    where: {
      createdAt: { gte: latestInbound.receivedAt },
      messageType: "magic_login",
      recipientHash: emailRecipientHash(email),
      status: "SENT",
      OR: [
        { deliveryStatus: null },
        { deliveryStatus: { notIn: TERMINAL_DELIVERY_STATE_LIST } },
      ],
    },
  })
  if (alreadyAccepted) {
    await prisma.subscriberFeedbackReport.update({
      data: {
        escalationReason: "A fresh login email was accepted and is awaiting delivery confirmation.",
        lifecycleState: "AWAITING_DELIVERY_CONFIRMATION",
        resolutionNote: `${LOGIN_EMAIL_RESTORATION_DELIVERY_PENDING_PREFIX}${alreadyAccepted.id}|${alreadyAccepted.providerMessageId ?? "provider-pending"}`,
        resolvedAt: null,
      },
      where: { id: report.id },
    })
    return { attemptId: alreadyAccepted.id, reportId: report.id, state: "delivery_pending" as const }
  }

  const startedAt = new Date()
  try {
    await removeResendSuppression(email)
    await prisma.emailSuppression.deleteMany({ where: { recipientHash: emailRecipientHash(email) } })
  } catch (error) {
    // The production Resend key is intentionally send-only. When Resend cannot
    // remove its provider-level suppression, explicit subscriber consent lets
    // PhotoView use the authenticated support Gmail path for login links only.
    await prisma.emailSuppression.upsert({
      create: {
        reason: ESSENTIAL_GMAIL_FALLBACK_REASON,
        recipientHash: emailRecipientHash(email),
        source: ESSENTIAL_GMAIL_FALLBACK_SOURCE,
      },
      update: {
        reason: ESSENTIAL_GMAIL_FALLBACK_REASON,
        source: ESSENTIAL_GMAIL_FALLBACK_SOURCE,
      },
      where: { recipientHash: emailRecipientHash(email) },
    })
    console.warn("Resend suppression removal unavailable; enabled consented Gmail login fallback", {
      emailHash: emailRecipientHash(email),
      error: error instanceof Error ? error.message : String(error),
      reportId: report.id,
    })
  }
  const login = await requestMagicLogin(email, { forceResend: true })
  if (!login.sent) {
    const reason = `A fresh login email could not be accepted after suppression removal (${login.status}).`
    await prisma.subscriberFeedbackReport.update({
      data: { escalatedAt: new Date(), escalationReason: reason, lifecycleState: "ESCALATED", resolvedAt: null },
      where: { id: report.id },
    })
    await recordOperationalEvent({
      category: "AUTH",
      fingerprint: `support:login-restoration:${report.id}`,
      message: reason,
      severity: "CRITICAL",
      source: "support-login-restoration",
    })
    return { reportId: report.id, state: "send_failed" as const }
  }

  const attempt = await prisma.emailDeliveryAttempt.findFirst({
    orderBy: { createdAt: "desc" },
    select: { id: true, providerMessageId: true },
    where: {
      createdAt: { gte: new Date(startedAt.getTime() - 5_000) },
      messageType: "magic_login",
      recipientHash: emailRecipientHash(email),
      status: "SENT",
      OR: [
        { deliveryStatus: null },
        { deliveryStatus: { notIn: TERMINAL_DELIVERY_STATE_LIST } },
      ],
    },
  })
  if (!attempt) throw new Error("The accepted login email attempt could not be identified.")

  await prisma.subscriberFeedbackReport.update({
    data: {
      escalationReason: "A fresh login email was accepted and is awaiting delivery confirmation.",
      lifecycleState: "AWAITING_DELIVERY_CONFIRMATION",
      resolutionNote: `${LOGIN_EMAIL_RESTORATION_DELIVERY_PENDING_PREFIX}${attempt.id}|${attempt.providerMessageId ?? "provider-pending"}`,
      resolvedAt: null,
    },
    where: { id: report.id },
  })
  return { attemptId: attempt.id, reportId: report.id, state: "delivery_pending" as const }
}

async function finishRestoration(report: {
  id: string
  reporterEmail: string
  reporterName: string
  resolutionNote: string | null
}) {
  const prisma = getPrismaClient()
  const attemptId = pendingAttemptId(report.resolutionNote)
  if (!attemptId) return { reportId: report.id, state: "invalid_marker" as const }
  const attempt = await prisma.emailDeliveryAttempt.findUnique({
    select: { deliveryStatus: true },
    where: { id: attemptId },
  })
  if (!attempt) throw new Error(`Login restoration attempt ${attemptId} no longer exists.`)
  const deliveryStatus = attempt.deliveryStatus?.toUpperCase() ?? null

  if (deliveryStatus === "DELIVERED") {
    const gmailFallback = await prisma.emailDeliveryAttempt.findUnique({
      select: { provider: true },
      where: { id: attemptId },
    })
    const resolutionNote = gmailFallback?.provider === "gmail"
      ? `Enabled the consented permanent Gmail fallback for PhotoView login links and verified delivery of fresh login attempt ${attemptId}. Other suppressed mail remains blocked.`
      : `Removed the consented email suppression from PhotoView and Resend, then verified delivery of fresh login attempt ${attemptId}. The removal persists unless the recipient reports a future PhotoView message as spam.`
    const queued = await queueSupportEmail({
      body: [
        `Hi ${report.reporterName || "there"},`,
        "",
        gmailFallback?.provider === "gmail"
          ? "Your PhotoView login emails now use our verified support mailbox instead of the provider path that was blocking them. We also sent a fresh login link and verified that it was delivered to this address."
          : "Your PhotoView login email block has been removed from both PhotoView and our email provider. We also sent a fresh login link and verified that it was delivered to this address.",
        "",
        gmailFallback?.provider === "gmail"
          ? "This login-delivery fix remains in place for future PhotoView login requests. To help with placement, please add support@photoview.io to your Xfinity contacts."
          : "This is a permanent fix for the current suppression. It would only be applied again if your mailbox reports a future PhotoView message as spam. To help prevent that, please mark PhotoView messages as Not Spam and add the PhotoView sender to your Xfinity contacts.",
        "",
        "Best,",
        "PhotoView.io Support",
      ].join("\n"),
      deliveryKey: `support-auth-restored:${report.id}:${attemptId}:v1`,
      recipientName: report.reporterName,
      reportId: report.id,
      resolutionNote,
      source: "support_auth_restored",
      subject: "Re: [PhotoView.io contact] Login",
      targetReportStatus: "ANSWERED",
      toEmail: report.reporterEmail,
    })
    await prisma.subscriberFeedbackReport.update({
      data: {
        escalationReason: null,
        lifecycleState: queued.state === "already_sent" ? "RESPONSE_ACCEPTED" : "RESPONSE_QUEUED",
      },
      where: { id: report.id },
    })
    await resolveOperationalEventByFingerprint(`support:login-restoration:${report.id}`)
    return { attemptId, outboxId: queued.id, reportId: report.id, state: "completion_queued" as const }
  }

  if (deliveryStatus && TERMINAL_DELIVERY_STATES.has(deliveryStatus)) {
    const reason = `Fresh login email ${attemptId} reached terminal delivery state ${deliveryStatus}.`
    await prisma.subscriberFeedbackReport.update({
      data: { escalatedAt: new Date(), escalationReason: reason, lifecycleState: "ESCALATED", resolvedAt: null },
      where: { id: report.id },
    })
    await recordOperationalEvent({
      category: "AUTH",
      fingerprint: `support:login-restoration:${report.id}`,
      message: reason,
      severity: "CRITICAL",
      source: "support-login-restoration",
    })
    return { attemptId, reportId: report.id, state: "delivery_failed" as const }
  }

  return { attemptId, reportId: report.id, state: "delivery_pending" as const }
}

export async function processSupportLoginRestorations(options: { limit?: number } = {}) {
  const prisma = getPrismaClient()
  const reports = await prisma.subscriberFeedbackReport.findMany({
    orderBy: { updatedAt: "asc" },
    select: { id: true, reporterEmail: true, reporterName: true, resolutionNote: true },
    take: Math.min(20, Math.max(1, options.limit ?? 10)),
    where: {
      OR: [
        { resolutionNote: { startsWith: LOGIN_EMAIL_RESTORATION_CONSENT_REQUIRED_PREFIX } },
        { resolutionNote: { startsWith: LOGIN_EMAIL_RESTORATION_DELIVERY_PENDING_PREFIX } },
      ],
      resolvedAt: null,
    },
  })

  const outcomes = []
  for (const report of reports) {
    try {
      outcomes.push(report.resolutionNote?.startsWith(LOGIN_EMAIL_RESTORATION_CONSENT_REQUIRED_PREFIX)
        ? await startRestoration(report)
        : await finishRestoration(report))
    } catch (error) {
      const reason = error instanceof Error ? error.message.slice(0, 500) : "Login email restoration failed."
      await prisma.subscriberFeedbackReport.update({
        data: { escalatedAt: new Date(), escalationReason: reason, lifecycleState: "ESCALATED", resolvedAt: null },
        where: { id: report.id },
      })
      await recordOperationalEvent({
        category: "AUTH",
        fingerprint: `support:login-restoration:${report.id}`,
        message: reason,
        severity: "CRITICAL",
        source: "support-login-restoration",
      })
      outcomes.push({ reportId: report.id, state: "failed" as const })
    }
  }
  return outcomes
}
