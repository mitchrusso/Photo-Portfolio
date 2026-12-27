-- Lynnea's successful reply to the support-Gmail magic-login message arrived
-- on the magic-login thread instead of the original support thread. Preserve
-- the sent acknowledgment for audit, but merge the customer confirmation into
-- the original login case and close the accidental duplicate.
UPDATE "SupportCaseMessage"
SET "reportId" = 'cmy5ujgx5000c07l3kmrqtfck'
WHERE "providerMessageId" = '1a2b8fb5c9a68320'
  AND "reportId" = 'cmy68tvrr000007jtrb9uo6g6';

UPDATE "SubscriberFeedbackReport"
SET
  "escalatedAt" = NULL,
  "escalationReason" = NULL,
  "lifecycleState" = 'RESOLVED',
  "resolutionNote" = 'Merged into login support case cmy5ujgx5000c07l3kmrqtfck. The subscriber confirmed at 2026-12-27 19:30:06 UTC that the newest secure login link worked.',
  "resolvedAt" = COALESCE("resolvedAt", CURRENT_TIMESTAMP),
  "status" = 'CLOSED'
WHERE "id" = 'cmy68tvrr000007jtrb9uo6g6';

UPDATE "SubscriberFeedbackReport"
SET
  "escalatedAt" = NULL,
  "escalationReason" = NULL,
  "lifecycleState" = 'RESOLVED',
  "resolutionNote" = 'The permanent authenticated Gmail fallback remains active for this Comcast address. Lynnea confirmed at 2026-12-27 19:30:06 UTC that the newest secure login link worked.',
  "resolvedAt" = COALESCE("resolvedAt", CURRENT_TIMESTAMP),
  "status" = 'ANSWERED'
WHERE "id" = 'cmy5ujgx5000c07l3kmrqtfck';
