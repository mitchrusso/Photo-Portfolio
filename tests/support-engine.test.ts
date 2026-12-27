import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

import { rankAiHelpRecipes } from "../src/lib/ai-help-recipes.ts"
import { getSupportBrand } from "../src/lib/support-brands.ts"
import { classifySupportDeliveryNotice } from "../src/lib/support-delivery-notice.ts"
import { ignoreSupportMailboxMessage } from "../src/lib/support-mail-filter.ts"
import {
  isExplicitLoginEmailRestorationConsent,
  loginEmailRestorationConsentRequired,
} from "../src/lib/support-login-restoration-rules.ts"
import { isMagicLoginReplySubject } from "../src/lib/support-case-state.ts"

function read(path: string) {
  return readFileSync(join(process.cwd(), path), "utf8")
}

test("support intake persists cases, attachments, acknowledgments, and email owner alerts atomically", () => {
  const source = read("src/lib/support-engine.ts")
  const schema = read("prisma/schema.prisma")
  assert.match(source, /prisma\.\$transaction/)
  assert.match(source, /supportCaseAttachment\.createMany/)
  assert.match(source, /supportEmailOutbox\.create/)
  assert.match(source, /supportAlert\.create/)
  assert.match(source, /channel: "EMAIL"/)
  assert.doesNotMatch(source, /channel: "SMS"/)
  assert.match(schema, /intakeKey\s+String\?\s+@unique/)
  assert.match(schema, /model SupportCaseAttachment/)
  assert.match(schema, /model SupportAlertDelivery/)
})

test("all PhotoView support intake and completion mail routes through the support mailbox", () => {
  const brand = getSupportBrand()
  const alerts = read("src/lib/support-alerts.ts")
  const monitoring = read("src/lib/operational-monitoring.ts")
  const outbox = read("src/lib/support-email-outbox.ts")
  const feedback = read("src/components/feedback/subscriber-feedback.tsx")
  assert.equal(brand.supportEmail, "support@photoview.io")
  assert.equal("ownerCompletionEmail" in brand, false)
  assert.match(alerts, /to: brand\.supportEmail/)
  assert.match(monitoring, /sendSupportGmail/)
  assert.match(monitoring, /to: brand\.supportEmail/)
  assert.doesNotMatch(monitoring, /ADMIN_ALERT_EMAILS|ADMIN_EMAILS|api\.resend\.com\/emails/)
  assert.match(outbox, /toEmail: brand\.supportEmail/)
  assert.match(feedback, /bug report was sent to support@photoview\.io/)
  assert.match(feedback, /feature request was sent to support@photoview\.io/)
  assert.doesNotMatch(`${alerts}\n${outbox}\n${feedback}`, /sent to Mitch|mitch@photoview\.io/)
})

test("support mailbox ignores its own messages that reach the intake fallback", () => {
  const filter = read("src/lib/support-mail-filter.ts")
  assert.match(filter, /selfGeneratedOperationalAlert/)
  assert.match(filter, /support@photoview\.io/)
})

test("support mailbox never treats an automated owner completion copy as a human owner reply", () => {
  const engine = read("src/lib/support-engine.ts")
  assert.match(engine, /source: "support_resolution_owner_copy"/)
  assert.match(engine, /providerStatus: \{ endsWith: `:\$\{candidate\.id\}` \}/)
  assert.match(engine, /IGNORED_OWNER_COMPLETION_COPY/)
})

test("support mailbox ignores reaction-only email notifications", () => {
  assert.equal(ignoreSupportMailboxMessage({
    body: "[like] joe barta-iv.com reacted to your message:\nFrom: PhotoView Support <support@photoview.io>",
    fromEmail: "joe@barta-iv.com",
    subject: "RE: Your PhotoView.io QR code has been fixed",
  }), true)
  assert.equal(ignoreSupportMailboxMessage({
    body: "The QR code is still blank after refreshing.",
    fromEmail: "joe@barta-iv.com",
    subject: "RE: Your PhotoView.io QR code has been fixed",
  }), false)
})

test("temporary Gmail delivery notices do not become terminal support bounces", () => {
  assert.equal(classifySupportDeliveryNotice({
    body: "There was a temporary problem delivering your message. Gmail will retry for 47 more hours.",
    fromEmail: "mailer-daemon@googlemail.com",
    subject: "Delivery incomplete",
  }), "DELIVERY_DELAYED")
  assert.equal(classifySupportDeliveryNotice({
    body: "The address couldn't be found. Delivery failed permanently.",
    fromEmail: "mailer-daemon@googlemail.com",
    subject: "Delivery Status Notification (Failure)",
  }), "TERMINAL_BOUNCE")
})

test("closed reports suppress plain-text recovery and cannot be reopened by a send", () => {
  const engine = read("src/lib/support-engine.ts")
  const outbox = read("src/lib/support-email-outbox.ts")
  const migration = read("prisma/migrations/20261119194000_preserve_closed_owner_reply/migration.sql")
  assert.match(engine, /threadCase\.status === "CLOSED"/)
  assert.match(engine, /IGNORED_CLOSED_CASE_DELIVERY_NOTICE/)
  assert.match(engine, /targetReportStatus && report\.status !== "CLOSED" && report\.lifecycleState !== "RESOLVED"/)
  assert.match(outbox, /state: "suppressed_closed_report"/)
  assert.match(outbox, /status: \{ not: "CLOSED" \}/)
  assert.match(migration, /"status" = 'CLOSED'/)
  assert.match(migration, /"lifecycleState" = 'RESPONSE_QUEUED'/)
  assert.match(migration, /"lifecycleState" = 'RESOLVED'/)
})

test("the known reaction-only phantom case is closed without deleting its audit trail", () => {
  const migration = read("prisma/migrations/20261110021500_close_reaction_only_support_case/migration.sql")
  assert.match(migration, /cmw79vr210000azue0lqczyfb/)
  assert.match(migration, /reaction-only email notification/)
  assert.match(migration, /"lifecycleState" = 'RESOLVED'/)
  assert.match(migration, /"status" = 'SUPPRESSED'/)
  assert.match(migration, /support:escalations-open/)
  assert.match(migration, /NOT EXISTS/)
  assert.doesNotMatch(migration, /DELETE FROM/)
})

test("the known support-self phantom case is closed without deleting its audit trail", () => {
  const migration = read("prisma/migrations/20261110014500_close_phantom_support_self_case/migration.sql")
  assert.match(migration, /cmw9w34gc000g08jppcy5z4me/)
  assert.match(migration, /"status" = 'CLOSED'/)
  assert.match(migration, /"lifecycleState" = 'RESOLVED'/)
  assert.match(migration, /"status" = 'SUPPRESSED'/)
  assert.match(migration, /"status" IN \('PENDING', 'RETRY', 'PROCESSING', 'FAILED'\)/)
  assert.match(migration, /support:cases-overdue/)
  assert.match(migration, /support:escalations-open/)
  assert.match(migration, /NOT EXISTS/)
  assert.doesNotMatch(migration, /DELETE FROM/)
})

test("duplicate intake and delivery retries are idempotent and leases recover", () => {
  const cases = read("src/lib/support-engine.ts")
  const outbox = read("src/lib/support-email-outbox.ts")
  const alerts = read("src/lib/support-alerts.ts")
  assert.match(cases, /findUnique\(\{ where: \{ intakeKey \} \}\)/)
  assert.match(cases, /leaseExpiresAt: \{ lte: now \}/)
  assert.match(outbox, /deliveryKey/)
  assert.match(outbox, /processingStartedAt: \{ lte: leaseCutoff \}/)
  assert.match(alerts, /@@|updateMany/)
  assert.match(alerts, /candidate\.channel === "EMAIL"/)
  assert.match(alerts, /candidate\.channel === "SMS"/)
  assert.match(alerts, /SUPERADMIN_MFA_PHONE_E164/)
  assert.match(alerts, /TWILIO_API_KEY_SID/)
  assert.match(alerts, /const auth = accountCredential \?\? apiCredential/)
})

test("support SMS pauses duplicate alerts while A2P registration is pending", () => {
  const source = read("src/lib/support-alerts.ts")
  assert.match(source, /errorCode === 30034/)
  assert.match(source, /A2P_PROVIDER_STATUS/)
  assert.match(source, /status: canary \? "RETRY" : "PAUSED"/)
  assert.match(source, /resolveOperationalEventByFingerprint\(A2P_EVENT_FINGERPRINT\)/)
})

test("routine owner alerts suppress SMS while critical watchdogs retain one text channel", () => {
  const engine = read("src/lib/support-engine.ts")
  const alerts = read("src/lib/support-alerts.ts")
  const watchdog = read("src/lib/support-watchdog.ts")
  assert.doesNotMatch(engine, /channel: "SMS"/)
  assert.match(watchdog, /issue\.severity === "CRITICAL"/)
  assert.match(watchdog, /WATCHDOG_CRITICAL/)
  assert.match(alerts, /suppressed_by_owner_policy/)
  assert.match(alerts, /status: "SUPPRESSED"/)
})

test("verified answers are narrow and feature suggestions remain review-gated", () => {
  const source = read("src/lib/support-engine.ts")
  const admin = read("src/app/admin/feedback/page.tsx")
  assert.match(source, /first\.score < 100/)
  assert.match(source, /risky = \/\\b\(account\|billing/)
  assert.match(source, /AWAITING_PRODUCT_REVIEW/)
  assert.match(source, /Suggestions are reviewed before any product change is approved/)
  assert.match(admin, /Only feature requests can be approved/)
})

test("unrecognized feature-approval replies fail closed instead of reaching subscribers", () => {
  const source = read("src/lib/support-engine.ts")
  assert.match(source, /if \(report\.type === "improvement"\)/)
  assert.match(source, /IGNORED_INVALID_FEATURE_DECISION/)
  assert.match(source, /if \(!featureDecision\)[\s\S]*?return "invalid_feature_decision"/)
  assert.match(source, /return "invalid_feature_decision"[\s\S]*?const latestCustomer/)
})

test("verified follow-up questions can be answered inside an existing support thread", () => {
  const source = read("src/lib/support-engine.ts")
  const [answer] = rankAiHelpRecipes(
    "Is there a maximum number of images per portfolio? Can I keep adding photographs to an existing portfolio?",
  )
  assert.ok(answer)
  assert.equal(answer.recipe.id, "portfolio-growth-limits")
  assert.ok(answer.score >= 100)
  assert.match(answer.recipe.steps.join(" "), /sets no separate image-count limit/)
  assert.match(answer.recipe.steps.join(" "), /Starter 5 GB/)
  assert.match(source, /verifiedSupportAnswer\(newestSupportReplyText\(message\.body\)\)/)
  assert.match(source, /risky \|\| !isDirectSupportQuestion\(question\)/)
  assert.match(source, /support_verified_followup_answer/)
  assert.match(source, /support-followup-answer:\$\{message\.messageId\}/)
  assert.match(source, /targetReportStatus: "ANSWERED"/)
})

test("testimonial bell questions outrank quoted release-notification wording", () => {
  const message = [
    "Yes, I'd be happy to provide a short testimonial. Where is the bell?",
    "On the builder page, there is a bell but it shows new features.",
  ].join(" ")
  const [answer, second] = rankAiHelpRecipes(message)

  assert.ok(answer)
  assert.equal(answer.recipe.id, "testimonial-bell")
  assert.ok(answer.score >= 100)
  assert.ok(answer.score - (second?.score ?? 0) >= 15)
  assert.match(answer.recipe.steps.join(" "), /Leave the My Website builder/)
  assert.match(answer.recipe.steps.join(" "), /red bell-and-hammer button labeled Ring the Bell/)
})

test("conceptual PhotoView questions route to the introduction video", () => {
  const [answer] = rankAiHelpRecipes(
    "PhotoView works very differently from Flickr and SmugMug. I am confused about libraries, portfolios, and galleries.",
  )
  assert.ok(answer)
  assert.equal(answer.recipe.id, "photoview-structure")
  assert.ok(answer.score >= 100)
  assert.match(answer.recipe.steps.join(" "), /https:\/\/youtu\.be\/4snxazGsOy0/)
  assert.match(answer.recipe.steps.join(" "), /Library as the central collection/)
  assert.match(answer.recipe.steps.join(" "), /Galleries to group related Portfolios/)
})

test("bulk Library assignment follow-ups route to the multi-photo move control", () => {
  const [answer, second] = rankAiHelpRecipes(
    "OK, now I need to know how I assign images from my library to their respective galleries and portfolios. It looks like I can only assign one at a time. I have several hundred to assign.",
  )
  assert.ok(answer)
  assert.equal(answer.recipe.id, "move-photos")
  assert.ok(answer.score >= 100)
  assert.ok(answer.score - (second?.score ?? 0) >= 15)
  assert.match(answer.recipe.steps.join(" "), /Move selected photos to portfolio/)
  assert.match(answer.recipe.steps.join(" "), /galleries organize portfolios/)

  const [typoAnswer, typoSecond] = rankAiHelpRecipes(
    "The link says I can do it, but not how. How do I assign multiple photos from the library to a pottfolio?",
  )
  assert.ok(typoAnswer)
  assert.equal(typoAnswer.recipe.id, "move-photos")
  assert.ok(typoAnswer.score - (typoSecond?.score ?? 0) >= 15)
})

test("public portfolio caption questions route to the verified display-text control", () => {
  const [answer] = rankAiHelpRecipes(
    "The caption is not displayed underneath the photograph when visitors view the portfolio. Is there a setting that enables captions in the public photo viewer?",
  )
  assert.ok(answer)
  assert.equal(answer.recipe.id, "photo-labels")
  assert.ok(answer.score >= 100)
  assert.deepEqual(answer.recipe.steps, [
    "Open Settings > Portfolio.",
    "Select the portfolio you want to change.",
    "Find Photo display text.",
    "Select any combination of Title, Caption, and File name, or clear all three.",
  ])
})

test("Lightroom title display questions route to the title-aware photo-label instructions", () => {
  const [answer] = rankAiHelpRecipes(
    "Can I display the Lightroom title under each individual photo in the portfolio viewer?",
  )
  assert.ok(answer)
  assert.equal(answer.recipe.id, "photo-labels")
  assert.match(answer.recipe.steps.join(" "), /Select any combination of Title, Caption, and File name/)
  assert.match(answer.recipe.steps.join(" "), /clear all three/)
})

test("verified escalated questions are recovered and queued for delivery", () => {
  const source = read("src/lib/support-engine.ts")
  const watchdog = read("src/lib/support-watchdog.ts")
  assert.match(source, /export async function recoverVerifiedEscalatedQuestions/)
  assert.match(source, /type: \{ in: \["feedback", "question"\] \}/)
  assert.match(source, /newestSupportReplyText\(latest\?\.body \?\? report\.message\)/)
  assert.match(source, /support-escalated-answer:/)
  assert.match(source, /support_verified_escalation_recovery/)
  assert.match(source, /targetReportStatus: "ANSWERED"/)
  assert.match(watchdog, /recoverVerifiedEscalatedQuestions/)
  assert.match(watchdog, /recoveredQuestions/)
  assert.match(watchdog, /deliverSupportEmailOutbox\(\{ limit: 30, now: new Date\(\) \}\)/)
})

test("the watchdog drains bounded case batches before declaring the queue overdue", () => {
  const watchdog = read("src/lib/support-watchdog.ts")
  assert.match(watchdog, /MAX_CASE_BATCHES_PER_CYCLE = 4/)
  assert.match(watchdog, /CASE_BATCH_SIZE = 25/)
  assert.match(watchdog, /batch < MAX_CASE_BATCHES_PER_CYCLE/)
  assert.match(watchdog, /processSupportCaseQueue\(\{ limit: CASE_BATCH_SIZE, now \}\)/)
  assert.match(watchdog, /cases\.push\(\.\.\.batchCases\)/)
  assert.match(watchdog, /batchCases\.length === 0/)
})

test("verified support matching ignores quoted email history", () => {
  const source = read("src/lib/support-engine.ts")
  const state = read("src/lib/support-case-state.ts")
  assert.match(state, /export function newestSupportReplyText/)
  assert.match(source, /verifiedSupportAnswer\(newestSupportReplyText\(message\)\)/)
  assert.match(source, /verifiedSupportAnswer\(newestSupportReplyText\(message\.body\)\)/)
  assert.match(source, /\["feedback", "question"\]\.includes\(replyType\)/)
})

test("bug completion waits for verified response delivery", () => {
  const completion = read("src/app/api/feedback/repair-complete/route.ts")
  const outbox = read("src/lib/support-email-outbox.ts")
  const workflow = read("src/lib/feedback-workflow.ts")
  const repairRunner = read(".github/workflows/autonomous-bug-repair.yml")
  assert.match(workflow, /lifecycleState: "REPAIR_VERIFIED"/)
  assert.match(workflow, /report\.leaseId !== leaseId/)
  assert.match(completion, /leaseId: z\.string\(\)\.uuid\(\)\.optional\(\)/)
  assert.match(completion, /z\.enum\(\["clarification", "failed", "fixed", "retry"\]\)/)
  assert.match(completion, /state: "stale_lease_ignored"/)
  assert.match(completion, /"feature_requeued" : "repair_requeued"/)
  assert.match(completion, /"IMPLEMENTATION_QUEUED" : "PENDING_REPAIR"/)
  assert.match(completion, /await dispatchAutomatedBugRepair\(report\)/)
  assert.match(repairRunner, /needs\.claim\.outputs\.lease_id/)
  assert.match(outbox, /verifySupportGmailSentMessage/)
  assert.match(outbox, /status: "DELIVERED"/)
  assert.match(outbox, /targetReportStatus === "FIXED" \? "OWNER_COPY_PENDING"/)
  assert.match(outbox, /\["ANSWERED", "DECLINED", "IMPLEMENTED"\]\.includes\(targetReportStatus\) \? "RESOLVED"/)
  assert.doesNotMatch(outbox, /status: candidate\.targetReportStatus/)
  assert.match(workflow, /previousFixedNotice && latestInbound/)
  assert.match(workflow, /feedback-bug-fixed:\$\{report\.id\}:\$\{latestInbound\.providerMessageId\}/)
})

test("mailbox ingestion captures unread or read inbox messages and preserves replies", () => {
  const gmail = read("src/lib/support-gmail.ts")
  const engine = read("src/lib/support-engine.ts")
  const outbox = read("src/lib/support-email-outbox.ts")
  const state = read("src/lib/support-case-state.ts")
  assert.match(gmail, /in:inbox after:/)
  assert.doesNotMatch(gmail, /is:unread/)
  assert.match(gmail, /listSupportOwnerReplyMessageIds/)
  assert.match(gmail, /in:sent after:/)
  assert.match(gmail, /from:\$\{google\.email\} subject:/)
  assert.match(gmail, /nextPageToken/)
  assert.match(gmail, /messages\.length < limit/)
  assert.match(gmail, /threadId: input\.threadId/)
  assert.match(engine, /gmail:\$\{message\.messageId\}/)
  assert.match(engine, /gmailRfcMessageId: message\.rfcMessageId/)
  assert.match(engine, /appendMailboxReply/)
  assert.match(engine, /appendOwnerReply/)
  assert.match(engine, /support_owner_reply/)
  assert.match(engine, /owner-reply:\$\{message\.messageId\}/)
  assert.match(engine, /message\.fromEmail !== getSupportBrand\(\)\.supportEmail/)
  assert.match(engine, /IGNORED_OWNER_ALERT_COPY/)
  assert.match(engine, /SUPPORT_SELF_ROUTING_START/)
  assert.match(engine, /const pendingMessages:/)
  assert.match(engine, /for \(const candidate of messages\.values\(\)\)/)
  assert.match(engine, /pendingMessages\.sort\(\(left, right\) => left\.receivedAt\.getTime\(\) - right\.receivedAt\.getTime\(\)\)/)
  assert.doesNotMatch(engine, /for \(const candidate of \[\.\.\.messages\.values\(\)\]\.reverse\(\)\)/)
  assert.match(engine, /2026-11-09T18:45:00\.000Z/)
  assert.match(state, /status: "PENDING_REPAIR"/)
  assert.match(state, /lifecycleState: "QUEUED"/)
  assert.match(engine, /providerMessageId/)
  assert.match(engine, /recordsClosureWithoutReopening/)
  assert.match(engine, /isBenignClosingReply\(message\.body\)/)
  assert.match(engine, /kind: reopenedBug \? "BUG_REPAIR" : "SUBSCRIBER_REPLY"/)
  assert.match(engine, /a new repair cycle is queued/)
  assert.match(engine, /PLAIN_TEXT_RECOVERY_SOURCE = "support_delivery_recovery_plain_text"/)
  assert.match(engine, /plain-text-recovery/)
  assert.match(engine, /bounced\.source !== PLAIN_TEXT_RECOVERY_SOURCE/)
  assert.match(engine, /where: \{ deliveryKey \}/)
  assert.match(outbox, /inReplyTo: replyContext\?\.rfcMessageId/)
  assert.match(outbox, /report\.gmailThreadId/)
  assert.match(outbox, /supportGmailMessageId\(latestOutgoing\.deliveryKey\)/)
  assert.match(outbox, /threadId: candidate\.gmailThreadId/)
})

test("support Gmail health reports a rejected Google authorization as disconnected", () => {
  const status = read("src/app/api/admin/support-gmail/status/route.ts")
  assert.match(status, /authorizationRejected/)
  assert.match(status, /Google rejected the support mailbox authorization/)
  assert.match(status, /needsReconnect: authorizationRejected/)
  assert.match(status, /connected: Boolean\(connection && hasRequiredGmailScopes\(connection\.scopes\) && !authorizationRejected\)/)
})

test("mailbox ingestion has an explicit rollout boundary and suppresses historical backfill", () => {
  const engine = read("src/lib/support-engine.ts")
  const migration = read("prisma/migrations/20261031124500_contain_support_backfill/migration.sql")
  assert.match(engine, /SUPPORT_MAILBOX_BACKFILL_START/)
  assert.match(engine, /SUPPORT_MAILBOX_BACKFILL_START\?\.trim\(\)/)
  assert.match(engine, /2026-10-31T16:35:32\.000Z/)
  assert.match(migration, /support_case_acknowledgment/)
  assert.match(migration, /support_verified_answer/)
  assert.match(migration, /"status" = 'SUPPRESSED'/)
  assert.match(migration, /"source" = 'GMAIL'/)
  assert.match(migration, /"source" = 'IN_APP'/)
  assert.match(migration, /"status" IN \('FIXED', 'ANSWERED', 'CLOSED'\) THEN 'RESOLVED'/)
})

test("watchdogs are internal and independently scheduled with privacy-safe health", () => {
  const alerts = read("src/lib/support-alerts.ts")
  const health = read("src/lib/support-health.ts")
  const watchdog = read("src/lib/support-watchdog.ts")
  const route = read("src/app/api/support/health/route.ts")
  const workflow = read(".github/workflows/support-engine-watchdog.yml")
  const vercel = read("vercel.json")
  assert.match(watchdog, /support:worker-stale/)
  assert.match(watchdog, /support:responses-overdue/)
  assert.match(watchdog, /support:alerts-failed/)
  assert.match(watchdog, /support:repairs-stalled/)
  assert.match(watchdog, /lifecycleState: "REPAIR_IN_PROGRESS"/)
  assert.match(health, /unresolvedEscalations === 0/)
  assert.match(watchdog, /inline-customer-content-v2/)
  assert.match(watchdog, /support_resolution_owner_copy/)
  assert.match(watchdog, /createdAt: \{ gte: SUPPORT_BACKFILL_START/)
  assert.match(route, /health\.operational \? 200 : 503/)
  assert.match(workflow, /audience=photoview-support-watchdog/)
  assert.match(workflow, /api\/support\/health/)
  assert.match(vercel, /\/api\/support\/watchdog/)
  assert.doesNotMatch(route, /reporterEmail|message|workspaceId/)
  assert.match(alerts, /support-watchdog:support:escalations-open/)
  assert.match(alerts, /lifecycleState: "ESCALATED"/)
  assert.match(alerts, /supportOwnerWatchdogMessage/)
})

test("login email restoration requires an exact case marker and explicit unquoted consent", () => {
  const source = read("src/lib/support-login-restoration.ts")
  const watchdog = read("src/lib/support-watchdog.ts")
  const workflow = read(".github/workflows/support-engine-watchdog.yml")

  assert.equal(
    loginEmailRestorationConsentRequired(" User@Example.com "),
    "LOGIN_EMAIL_RESTORATION_CONSENT_REQUIRED|user@example.com",
  )
  assert.equal(isExplicitLoginEmailRestorationConsent("Yes, please restore login emails."), true)
  assert.equal(isExplicitLoginEmailRestorationConsent("Please restore email delivery.\n\n> old message"), true)
  assert.equal(isExplicitLoginEmailRestorationConsent("No, do not restore emails."), false)
  assert.equal(isExplicitLoginEmailRestorationConsent("Thanks for checking."), false)
  assert.equal(isExplicitLoginEmailRestorationConsent("> Yes, please restore login emails."), false)
  assert.match(source, /api\.resend\.com\/suppressions/)
  assert.match(source, /emailSuppression\.deleteMany/)
  assert.match(source, /deliveryStatus === "DELIVERED"/)
  assert.match(source, /targetReportStatus: "ANSWERED"/)
  assert.match(watchdog, /processSupportLoginRestorations/)
  assert.match(workflow, /workflow_dispatch:/)
})

test("replies to delivered magic-login emails retain support-case continuity", () => {
  const source = read("src/lib/support-engine.ts")

  assert.equal(isMagicLoginReplySubject("RE: Your PhotoView.io login link [E93D00]"), true)
  assert.equal(isMagicLoginReplySubject("Re: Your PhotoView.io login link [54DBBC]"), true)
  assert.equal(isMagicLoginReplySubject("Re: An unrelated login question"), false)
  assert.match(source, /providerMessageId: message\.threadId/)
  assert.match(source, /recipientHash: emailRecipientHash\(message\.fromEmail\)/)
  assert.match(source, /source: \{ startsWith: "support_auth_" \}/)
  assert.match(source, /appendMailboxReply\(message, relatedLoginCaseId\)/)
  assert.match(source, /result === "recorded_closure"/)
})
