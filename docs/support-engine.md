# PhotoView Support Engine

PhotoView support is centralized on `support@photoview.io`. The engine ingests both the in-product feedback form and every message in the support Gmail inbox, whether the message is read or unread.

## Case lifecycle

1. Intake is persisted with a unique intake key before any notification is attempted.
2. Attachments, the inbound message, and the owner alert are recorded in the same database transaction. A verified answer, when available, is queued in that transaction.
3. Only substantive verified answers or necessary clarification requests are sent through the authenticated support Gmail connection. Intake never sends generic holding acknowledgements.
4. Bugs enter the repair workflow. They are not marked fixed until the repair is verified and the subscriber response has passed delivery verification.
5. Feature requests remain in product review and are never implemented automatically.
6. Ambiguous or sensitive requests are escalated without guessing or promising an outcome.

Worker claims use expiring leases. Failed work retries with bounded backoff, and an expired lease is recoverable by another worker. Intake and delivery keys make every operation safe to retry.

## Subscriber responses

The system may answer automatically only when a current PhotoView help recipe is an exact, high-confidence match. Account access, ownership, billing, payments, refunds, cancellations, deletion, security, privacy, and domain-ownership questions always require review.

Before ranking a reply against help recipes, strip quoted thread history using both English and localized mail-client boundaries. In particular, German Apple Mail replies may use `Am … schrieb …:`, `Von:`, or `-----Ursprüngliche Nachricht-----`. A quoted support footer must never contribute to recipe selection. Parser regressions should include the exact localized boundary and assert both the extracted newest text and that quoted history cannot push an unrelated recipe over the automatic-answer threshold.

Gmail does not provide a positive recipient-delivery receipt. The engine therefore verifies that Gmail accepted the message into Sent, watches the support inbox for delivery-status notifications for 30 minutes, and marks delivery verified only if no bounce is detected during that window. A later bounce reopens and escalates the case.

## Owner alerts

Every actionable case creates two independent alert deliveries:

- Email to `support@photoview.io` through the authenticated Gmail connection.
- SMS through Twilio.

Each channel has its own status, retries, provider identifier, and terminal failure state. Success on one channel never suppresses the other.

Required production configuration:

- Existing support Gmail OAuth connection for `support@photoview.io`.
- `SUPPORT_OWNER_SMS_TO`, or the existing `SUPERADMIN_MFA_PHONE_E164` owner destination.
- Twilio account credentials or API-key credentials, plus either `TWILIO_SUPPORT_MESSAGING_SERVICE_SID` or `TWILIO_SUPPORT_ALERT_FROM`.
- `SUPPORT_WATCHDOG_SECRET` (or the existing email cron secret) for authenticated internal watchdog calls.

## Monitoring

Vercel runs `/api/support/watchdog` every five minutes. Every 15 minutes, `/api/support/watchdog/dispatch` explicitly starts the independent GitHub Actions watchdog, while GitHub's native schedule remains a fallback. The GitHub run authenticates with OIDC and records its own production heartbeat. Both perform mailbox ingestion, case processing, response delivery, owner-alert delivery, and health checks.

The public health response reports the internal and external heartbeat timestamps separately. The internal watchdog raises a critical incident when no verified GitHub run completes within 45 minutes, so a delayed external scheduler can no longer remain invisible behind a healthy application worker.

`/api/support/health` exposes aggregate health only. It never returns subscriber names, email addresses, message bodies, attachment details, or provider credentials.

The watchdog raises durable operational events for stale workers, overdue cases, expired leases, responses awaiting verification, failed owner-alert channels, and long-running escalations. Recovered incidents are resolved automatically.

## Deployment checklist

1. Apply the Prisma migration.
2. Configure the production SMS and watchdog variables.
3. Confirm the support Gmail OAuth connection is healthy.
4. Deploy the application and the external watchdog workflow.
5. Submit one test question and one test bug.
6. Verify the case, absence of a holding acknowledgement, owner alerts, final response delivery state, and public aggregate health endpoint.

## Owner response policy (December 29, 2026)

Generic “we are checking / will answer later” messages are disabled at intake. Delivery also supersedes legacy unsent acknowledgements and their plain-text recovery attempts. Existing sent history is preserved. An acknowledgement never resolves a case. Unanswered cases retain owner alerts and escalation state.

Narrow unsolicited founder-community/referral and directory invitations are ignored with a durable Gmail receipt. Mixed support requests and existing conversations bypass these new marketing rules. Only authenticated PhotoView contact envelopes with a matching Reply-To are unwrapped to identify the actual sender.
