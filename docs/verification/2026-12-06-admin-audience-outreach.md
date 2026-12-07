# Admin audience outreach foundation verification — 2026-12-06

## Verification contract

- Requested surface: PhotoView SuperAdmin at `/admin`.
- Requested outcome: upload a photographer list, prepare an introductory autoresponder sequence, honor unsubscribes, and measure eventual free-trial conversion.
- Known audience source: a purchased third-party list.
- Baseline: `3ed9b22` on `main`; the worktree also contains a separate uncommitted Articles-navigation correction and unrelated user-owned files.

## Provider and legal boundary

- PhotoView's current Resend Acceptable Use Policy expressly prohibits unsolicited cold outreach and purchased lists and requires explicit opt-in for bulk mail.
- UK ICO guidance requires consent for electronic-mail marketing to individuals except narrow existing-customer circumstances, requires prompt opt-out processing, and requires screening against a do-not-contact list.
- This phase must not send, queue, activate, or silently sync purchased-list recipients to Resend, TinyEmail, Gmail, or another provider.
- Purchased-list imports are quarantined. A future activation flow may include only recipients with documented, provider-compatible permission and must undergo a separate verification gate.

## Affected components

- SuperAdmin navigation and a new Audience Outreach workspace.
- CSV parsing, normalization, validation, duplicate detection, and recipient classification.
- Durable audience-list and recipient records.
- Existing global `EmailSuppression` records and existing user/trial identities used for screening.
- Draft sequence authoring and physical-address/reply-to metadata.

## Protected state and forbidden effects

- No email may be sent, queued, scheduled, synchronized, or provider-accepted in this phase.
- Existing subscribers, trials, support cases, partnership CRM records, TinyEmail audiences, Resend state, Gmail state, billing, storage, Galleries, Portfolios, websites, and global suppressions must not change.
- An existing suppressed address must remain suppressed across every import and duplicate row.
- Re-imports must not create duplicate recipients in the same list.
- Invalid, missing, or over-limit CSV data must not partially persist.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | Purchased photographer CSV | Admin audience import | No audience-import surface exists | List and normalized recipients persist in quarantine; nothing sends | Classifier test passed; admin route compiled; durable transaction not exercised because migration is not deployed | Pending | 0 provider calls; activation control does not exist | Existing application data untouched | Local pass / deployment pending |
| Explicit opt-in file | Rows include email, permission date, permission source | Classification | No classifier exists | Only documented opt-in rows may be marked eligible for a future activation review | Behavioral test passed | Pending | 0 provider calls | Existing application data untouched | Local pass / deployment pending |
| Suppressed recipient | Email hash exists in `EmailSuppression` | Import screening | Suppression applies only at current email-send paths | Recipient is marked suppressed before any future eligibility | Behavioral test passed; suppression takes precedence | Pending | 0 provider calls | Existing suppression data is read-only during import | Local pass / deployment pending |
| Existing PhotoView identity | Email belongs to a user or trial lead | Import screening | No audience screening exists | Recipient is held as an existing relationship, not cold-introduced | Behavioral test passed | Pending | 0 provider calls | Users and trial leads are read-only during import | Local pass / deployment pending |
| Duplicate rows/re-import | Same normalized email appears repeatedly | Parser/database uniqueness | No audience model exists | One recipient per list, deterministic counts | Parser deduplication test passed; schema unique constraint generated | Pending | 0 provider calls | Existing application data untouched | Local pass / deployment pending |
| Malformed/oversized file | Missing email header, invalid CSV, too many rows | Import action | No upload surface exists | Whole import is rejected with no partial durable write | Parser/header rejection test passed; parsing completes before transaction | Pending | None | No partial database write path before validation | Local pass / deployment pending |
| Sequence draft | Admin edits introduction and follow-ups | Sequence editor | No marketing sequence workspace exists | Draft persists; no activation or sending control exists | Sequence-boundary test passed; admin route compiled; durable save not exercised | Pending | 0 provider calls; save button is explicitly draft-only | Existing provider and campaign state untouched | Local pass / deployment pending |
| Unsubscribe | Recipient already opted out or later opts out | Global suppression | Existing signed unsubscribe endpoint persists hashes | Suppression takes precedence over all future eligibility | Behavioral suppression test passed; existing unsubscribe endpoint unchanged | Pending | Existing provider opt-out remains unchanged | No suppression records mutated | Local pass / deployment pending |

## External systems

- PostgreSQL/Prisma for durable admin-only list and sequence-draft records.
- Existing Resend, TinyEmail, and Gmail integrations are explicitly excluded from writes in this phase.
- Existing signed unsubscribe endpoint and global `EmailSuppression` table remain authoritative.

## Local verification completed

- `tests/marketing-audience.test.ts`: 5 behavioral tests passed.
- Full regression suite: 674 tests passed, 0 failed.
- `npx tsc --noEmit`: passed.
- Focused ESLint on the new admin route, navigation, parser/classifier, and tests: passed with 0 errors. The repository-wide lint command still reports two unrelated pre-existing errors in `extensions/adobe-bridge/PhotoViewIoBridge.jsx` and `tests/public-gallery-sharing.test.ts`.
- `npx prisma validate`: passed. A migration-status check could not connect because no datasource URL is available to this local verification process.
- `npx next build --webpack`: passed; `/admin/outreach` is included in the route manifest.
- `git diff --check`: passed.
- External/provider actions: 0 sends, 0 queues, 0 schedules, 0 audience syncs, and 0 activation attempts.

## Remaining verification boundary

- The Prisma migration has not been verified against a database from this local process.
- Authenticated browser inspection is pending because this local workspace does not have a safe authenticated SuperAdmin/database session.
- No production deployment or post-deployment protected-state reconciliation has occurred.
- Any future delivery activation requires documented opt-in or written provider approval and a separate change-verification gate.

Correction implemented; database migration, production deployment, authenticated production verification, and any provider-approved activation remain pending.
