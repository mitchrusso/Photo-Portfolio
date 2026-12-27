import { getPrismaClient } from "@/lib/db"
import { recordOperationalEvent, resolveOperationalEventByFingerprint } from "@/lib/operational-monitoring"
import { deliverSupportAlerts } from "@/lib/support-alerts"
import { getSupportBrand } from "@/lib/support-brands"
import { deliverSupportEmailOutbox } from "@/lib/support-email-outbox"
import { processSupportCaseQueue, recoverVerifiedEscalatedQuestions, SUPPORT_BACKFILL_START, syncSupportMailbox } from "@/lib/support-engine"
import { isSupportEngineAllClear, isSupportEngineOperational } from "@/lib/support-health"
import { processSupportLoginRestorations } from "@/lib/support-login-restoration"

const WORKER_NAME = "photoview-support-engine"
export const EXTERNAL_WORKER_NAME = "photoview-external-support-watchdog"
const STALE_WORKER_MS = 15 * 60 * 1000
const STALE_EXTERNAL_WORKER_MS = 45 * 60 * 1000
const DELIVERY_SLA_MS = 60 * 60 * 1000
const MAX_CASE_BATCHES_PER_CYCLE = 4
const CASE_BATCH_SIZE = 25

type WatchdogIssue = {
  fingerprint: string
  message: string
  severity: "CRITICAL" | "ERROR" | "WARNING"
}

function watchdogAlertEventKey(fingerprint: string) {
  const contentVersion = fingerprint === "support:escalations-open" ? ":inline-customer-content-v2" : ""
  return `support-watchdog:${fingerprint}${contentVersion}`
}

async function ensureWatchdogAlert(issue: WatchdogIssue) {
  const prisma = getPrismaClient()
  const event = await recordOperationalEvent({
    category: "SYSTEM",
    countOccurrence: false,
    fingerprint: issue.fingerprint,
    message: issue.message,
    severity: issue.severity,
    source: "support-watchdog",
  })
  if (!event) return
  const brand = getSupportBrand()
  const eventKey = watchdogAlertEventKey(issue.fingerprint)
  const deliveries = issue.severity === "CRITICAL"
    ? [{ brandKey: brand.key, channel: "EMAIL" }, { brandKey: brand.key, channel: "SMS" }]
    : [{ brandKey: brand.key, channel: "EMAIL" }]
  await prisma.supportAlert.upsert({
    create: {
      adminUrl: `${brand.adminUrl}?watchdog=${encodeURIComponent(issue.fingerprint)}`,
      brandKey: brand.key,
      deliveries: { create: deliveries },
      eventKey,
      kind: issue.severity === "CRITICAL" ? "WATCHDOG_CRITICAL" : "WATCHDOG",
      summary: issue.message,
    },
    update: { summary: issue.message },
    where: { eventKey },
  })
}

export async function getSupportEngineHealth(now = new Date()) {
  const prisma = getPrismaClient()
  const staleBefore = new Date(now.getTime() - STALE_WORKER_MS)
  const externalStaleBefore = new Date(now.getTime() - STALE_EXTERNAL_WORKER_MS)
  const deliveryBefore = new Date(now.getTime() - DELIVERY_SLA_MS)
  const [heartbeat, externalHeartbeat, overdueCases, expiredLeases, overdueResponses, failedAlerts, unresolvedEscalations, stalledRepairs] = await Promise.all([
    prisma.supportWorkerHeartbeat.findUnique({ where: { name: WORKER_NAME } }),
    prisma.supportWorkerHeartbeat.findUnique({ where: { name: EXTERNAL_WORKER_NAME } }),
    prisma.subscriberFeedbackReport.count({
      where: { createdAt: { lte: staleBefore }, lifecycleState: { in: ["QUEUED", "RETRYING"] } },
    }),
    prisma.subscriberFeedbackReport.count({
      where: { leaseExpiresAt: { lte: now }, lifecycleState: "PROCESSING" },
    }),
    prisma.supportEmailOutbox.count({
      where: {
        OR: [
          { createdAt: { gte: SUPPORT_BACKFILL_START, lte: staleBefore }, status: { in: ["PENDING", "RETRY", "PROCESSING"] } },
          { createdAt: { gte: SUPPORT_BACKFILL_START }, sentAt: { lte: deliveryBefore }, status: "SENT" },
          { createdAt: { gte: SUPPORT_BACKFILL_START }, source: "support_resolution_owner_copy", status: "FAILED" },
        ],
      },
    }),
    prisma.supportAlertDelivery.count({ where: { status: "FAILED" } }),
    prisma.subscriberFeedbackReport.count({
      where: { escalatedAt: { lte: deliveryBefore }, lifecycleState: "ESCALATED", resolvedAt: null },
    }),
    prisma.subscriberFeedbackReport.count({
      where: { lifecycleState: "REPAIR_IN_PROGRESS", updatedAt: { lte: deliveryBefore } },
    }),
  ])
  const workerFresh = Boolean(
    heartbeat?.completedAt
    && heartbeat.completedAt > staleBefore
    && !heartbeat.lastError,
  )
  const externalWorkerFresh = Boolean(
    externalHeartbeat?.completedAt
    && externalHeartbeat.completedAt > externalStaleBefore
    && !externalHeartbeat.lastError,
  )
  const counts = { expiredLeases, failedAlerts, overdueCases, overdueResponses, stalledRepairs, unresolvedEscalations }
  const operationalState = { counts, externalWorkerFresh, workerFresh }
  const operational = isSupportEngineOperational(operationalState)
  const ok = isSupportEngineAllClear(operationalState)
  return {
    checkedAt: now.toISOString(),
    counts,
    externalLastCompletedAt: externalHeartbeat?.completedAt?.toISOString() ?? null,
    externalWorkerFresh,
    lastCompletedAt: heartbeat?.completedAt?.toISOString() ?? null,
    ok,
    operational,
    workerFresh,
  }
}

export async function runSupportWatchdog(now = new Date()) {
  const health = await getSupportEngineHealth(now)
  const issues: WatchdogIssue[] = []
  if (!health.workerFresh) issues.push({ fingerprint: "support:worker-stale", message: "PhotoView support processing has not completed within 15 minutes.", severity: "CRITICAL" })
  if (!health.externalWorkerFresh) issues.push({ fingerprint: "support:external-watchdog-stale", message: "The independent PhotoView support watchdog has not completed within 45 minutes.", severity: "CRITICAL" })
  if (health.counts.overdueCases > 0) issues.push({ fingerprint: "support:cases-overdue", message: `${health.counts.overdueCases} support case${health.counts.overdueCases === 1 ? " is" : "s are"} overdue for processing.`, severity: "CRITICAL" })
  if (health.counts.expiredLeases > 0) issues.push({ fingerprint: "support:leases-expired", message: `${health.counts.expiredLeases} support processing lease${health.counts.expiredLeases === 1 ? " has" : "s have"} expired.`, severity: "ERROR" })
  if (health.counts.overdueResponses > 0) issues.push({ fingerprint: "support:responses-overdue", message: `${health.counts.overdueResponses} support response${health.counts.overdueResponses === 1 ? " is" : "s are"} overdue for verified delivery.`, severity: "CRITICAL" })
  if (health.counts.failedAlerts > 0) issues.push({ fingerprint: "support:alerts-failed", message: `${health.counts.failedAlerts} owner alert channel${health.counts.failedAlerts === 1 ? " has" : "s have"} reached terminal failure.`, severity: "CRITICAL" })
  if (health.counts.stalledRepairs > 0) issues.push({ fingerprint: "support:repairs-stalled", message: `${health.counts.stalledRepairs} support repair${health.counts.stalledRepairs === 1 ? " has" : "s have"} remained in progress without completion for more than one hour.`, severity: "CRITICAL" })
  if (health.counts.unresolvedEscalations > 0) issues.push({ fingerprint: "support:escalations-open", message: `${health.counts.unresolvedEscalations} escalated support case${health.counts.unresolvedEscalations === 1 ? " remains" : "s remain"} unresolved after one hour.`, severity: "WARNING" })

  const known = [
    "support:worker-stale",
    "support:external-watchdog-stale",
    "support:cases-overdue",
    "support:leases-expired",
    "support:responses-overdue",
    "support:alerts-failed",
    "support:repairs-stalled",
    "support:escalations-open",
  ]
  for (const fingerprint of known) {
    const issue = issues.find((candidate) => candidate.fingerprint === fingerprint)
    if (issue) await ensureWatchdogAlert(issue)
    else await resolveOperationalEventByFingerprint(fingerprint)
  }
  return { health, issues }
}

export async function runSupportEngineCycle(now = new Date()) {
  const prisma = getPrismaClient()
  await prisma.supportWorkerHeartbeat.upsert({
    create: { name: WORKER_NAME, startedAt: now },
    update: { lastError: null, startedAt: now },
    where: { name: WORKER_NAME },
  })
  try {
    const mailbox = await syncSupportMailbox({ limit: 5_000 })
    const loginRestorations = await processSupportLoginRestorations({ limit: 20 })
    // A mailbox sync can surface more cases than one queue batch. Drain a
    // bounded backlog before checking health so the watchdog does not report a
    // false outage merely because case 21 had to wait for another cycle.
    const cases: Awaited<ReturnType<typeof processSupportCaseQueue>> = []
    for (let batch = 0; batch < MAX_CASE_BATCHES_PER_CYCLE; batch += 1) {
      const batchCases = await processSupportCaseQueue({ limit: CASE_BATCH_SIZE, now })
      cases.push(...batchCases)
      if (batchCases.length === 0) break
    }
    const recoveredQuestions = await recoverVerifiedEscalatedQuestions({ limit: 20 })
    // Recovery can create an outbox row after this cycle's start time. Use a
    // fresh delivery cutoff so that verified answers leave in this same cycle.
    const responses = await deliverSupportEmailOutbox({ limit: 30, now: new Date() })
    const alerts = await deliverSupportAlerts({ limit: 30, now })
    const completedAt = new Date()
    await prisma.supportWorkerHeartbeat.update({
      data: { completedAt, lastError: null },
      where: { name: WORKER_NAME },
    })
    await resolveOperationalEventByFingerprint("support:cycle-failed")
    const watchdog = await runSupportWatchdog(completedAt)
    return { alerts, cases, loginRestorations, mailbox, recoveredQuestions, responses, watchdog }
  } catch (error) {
    const message = error instanceof Error ? error.message.slice(0, 500) : "Support engine cycle failed."
    await prisma.supportWorkerHeartbeat.update({ data: { lastError: message }, where: { name: WORKER_NAME } })
    await ensureWatchdogAlert({ fingerprint: "support:cycle-failed", message: "PhotoView support processing failed and needs attention.", severity: "CRITICAL" })
    throw error
  }
}
