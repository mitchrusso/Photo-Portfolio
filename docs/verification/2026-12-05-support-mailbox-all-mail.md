# Support mailbox full-mailbox ingestion verification — 2026-12-05

## Incident

- Incident: George Streeter email-only support question missed by durable intake.
- Customer/account: `streeterg@comcast.net`; workspace `cmvmuor82002208jq0lun02t7`.
- Recovered report: `8b0b10a9-4a4b-4efa-ba34-32375ac3c59f`.
- User-visible failure: George asked how to curate a portfolio differently across two websites, but no `SubscriberFeedbackReport`, `SupportCaseMessage`, or `SupportEmailOutbox` record existed until Mitch supplied the missed email.
- Pre-change evidence: `listSupportInboxMessageIds` searched `in:inbox`, while the monitor's isolated Gmail browser had no authenticated `support@photoview.io` tab. Read Inbox messages were included, but archived, Spam, and Trash messages were outside the durable worker's query.
- Protected state: existing Gmail Sent history, handled support receipts, report statuses, portfolio visibility, website drafts/publications, billing, recipients, credentials, and unrelated mailbox messages must not change.
- External systems: production PostgreSQL, Google OAuth/Gmail API, support worker schedules, support outbox, Gmail Sent verification, Vercel production deployment.

## Verification matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | Customer-authored mail after cursor, no Sent origin | Gmail search query | `in:inbox` excluded non-Inbox mail | Full mailbox search returns the message for durable classification | Query-builder regression and 612-test suite pass | Pending deployment | George's recovered answer is Gmail Sent-verified as `1a24761ce4029fdb` | No portfolio or website state changed | Local pass |
| Read/archived/Spam/Trash | Any label state after timestamp | `buildSupportMailboxSearchQuery` | Inbox-only label constraint | Query uses `in:anywhere` and no unread constraint | Exact query regression passes | Pending deployment | Gmail API syntax is the production provider contract | Downstream classifier still records automated/marketing dispositions | Local pass |
| Repeat/concurrent worker | Same Gmail message seen by overlapping cycles | Intake unique keys/receipts | Existing idempotency path | Existing message IDs remain deduplicated | Full suite retains intake/delivery concurrency coverage | Pending deployment | No duplicate George reply; deterministic delivery key used | Existing receipts and Sent history retained | Local pass |
| Slow/retry/out-of-order | Paginated Gmail results; older message discovered after newer message | Pagination and chronological intake sorting | Existing pagination and sort tests | All pages remain bounded and processed chronologically | Existing pagination/sort regressions pass | Pending deployment | Not applicable before deployment | No queue or lease logic changed | Local pass |
| Alternate shared path | Owner Sent replies and inbound thread replies | Sent query and reply preservation | Separate Sent query already exists | Sent support mail remains excluded from inbound query and owner replies remain preserved | Existing Sent/reply assertions pass | Pending deployment | George reply Sent verification proves sender path remains operational | No recipient or sender change | Local pass |
| Legacy/queued records | Already handled Inbox messages and receipts | `SupportMailboxReceipt` / report lookup | Durable IDs already prevent duplicates | Historical handled mail remains skipped | Existing deduplication checks pass | Pending deployment | Not applicable before deployment | No migration or backfill boundary change | Local pass |
| External dependency | Google authorization unavailable or rejected | OAuth health and Gmail fetch | Browser session was unavailable; production OAuth remained able to send | Worker reports a real Gmail failure instead of silently passing | Existing authorization-health regression passes | Pending deployment | Pending production scan | Credentials are not changed or logged | Local pass |
| Production alias/cache | Production worker on `photoview.io` | Vercel deployment and aliases | Current production code uses Inbox-only query | Production alias serves committed full-mailbox query | Production build passes | Pending deployment | Pending live worker evidence | Database snapshots to be compared after scan | Local pass |

## Root cause and missed boundary

The browser-only monitor failure was visible, but the durable support engine was assumed to provide equivalent coverage. It did not: its Gmail API query was limited to `in:inbox`. The omitted dimension was Gmail label state. A customer message that was archived, classified as Spam, or moved to Trash before the worker scanned it could not enter production support intake.

## Change

- Added `buildSupportMailboxSearchQuery` as an executable, testable query builder.
- Changed durable inbound discovery to `in:anywhere after:<cursor> -from:support@photoview.io`.
- Retained the rollout boundary, pagination, message-ID idempotency, chronological processing, automated-message filtering, marketing classification, and separate Sent-message handling.

## Verification results

- Focused behavioral regression: 29 support-engine tests passed, including the executable full-mailbox query assertion.
- Full test suite: 612 main tests plus two story-caption tests passed.
- TypeScript: `npx tsc --noEmit` passed.
- ESLint: changed files passed with zero warnings. Repository-wide ESLint remains red on unrelated pre-existing issues in `extensions/adobe-bridge/PhotoViewIoBridge.jsx`, `tests/public-gallery-sharing.test.ts`, and five unrelated warnings.
- Production build: Next.js 16.3.8 production build passed, including the production configuration and migration prechecks.
- Commit/push/deployment: pending.
- Authenticated production scan and protected-state reconciliation: pending.

## Completion classification

In progress. No completion claim is permitted until the local checks, isolated commit, production deployment, live worker scan, and protected-state reconciliation are complete.
