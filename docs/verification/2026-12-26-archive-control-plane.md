# PhotoView Archive control-plane verification — 2026-12-26

## Verification contract

- Requested outcome: continue building the complete archival storage and retrieval system inside PhotoView.
- In-scope entry points: subscriber Settings > Archive, Archive asset/source/export/integrity/recovery APIs, scheduled storage worker, Prisma archive records, Premier waiver entitlement, and development preview.
- Protected state: no production migration, provider object, subscriber record, Stripe checkout, email, deployment, or public site may change in this local implementation turn.
- External systems: PostgreSQL, Cloudflare R2, Stripe, email, macOS/Windows agents, and iOS remain production/provider gates.

| Scenario | Expected result | Local evidence | External/production | Status |
|---|---|---|---|---|
| Existing Phase-1 upload | Browser upload still uses signed direct transfer and SHA-256 provider verification | TypeScript and focused tests pass | Real R2 transfer not run | Local pass; provider pending |
| Source attribution | Browser and paired-device uploads have durable source/device attribution | `ArchiveSource`, pairing credential API, device bearer authentication, dashboard source breakdown | Signed desktop/iOS client not distributed | Server pass; client pending |
| Replacement/version chain | Replacements are immutable successors; prior copy enters recoverable deletion | `versionNumber` and `supersedesAssetId` created at initiation | Real replacement transfer not run | Local pass; provider pending |
| Search/filter/sort | Subscriber can locate inventory by name, path, type, source, date, name, or size | Dashboard and API compile; focused source assertions pass | Authenticated browser run needs migrated test DB | Local pass; authenticated UI pending |
| Inventory export | CSV is spreadsheet-injection guarded; JSON/CSV include checksum, source, version, size, and retention state | Export route type/lint checks pass | Authenticated download pending | Local pass; UI pending |
| Multi-file recovery | Selected available files produce a keep-both recovery job and manifest | Recovery route validates ownership, availability, count, destination, and conflicts | Signed packaged desktop distribution remains pending | Reference agent pass; signed client pending |
| Paired-device recovery | A paired desktop sees only assigned jobs, receives only authorized files, verifies bytes after download, restores non-destructively, and reports progress | Device-scoped job/download APIs and cross-platform reference agent compile and pass focused checks | Real R2 transfer and signed macOS/Windows packaging pending | Protocol pass; provider/package pending |
| Integrity verification | Manual batches and 90-day scheduled checks re-read provider size/checksum and open critical incidents on mismatch | Integrity worker/API and hourly cleanup integration compile; focused assertions pass | Real R2 metadata checks pending | Local pass; provider pending |
| Auditability | Upload verification, exports, source changes, recovery preparation, deletion, and restore-link issuance create Archive audit events | Durable models and write paths compile | Database records not created locally/production | Local pass; DB pending |
| Premier waiver | Premier receives an actual durable waiver, not only marketing copy | Onboarding and Archive entitlement paths set `WAIVED`; pricing regression checks copy | Existing live Premier records not mutated | Local pass; production migration pending |
| Cross-workspace/device security | Session routes stay same-origin; device tokens are random, hash-only at rest, revocable, and workspace-bound | Token and focused tests pass; assets still filter workspace | Live replay/revocation test pending | Local pass; external pending |

## Evidence

- Prisma schema formatted and validated.
- Prisma client regenerated.
- TypeScript `npx tsc --noEmit`: passed.
- Focused Archive suite: 17/17 passed.
- Complete primary test suite: 806/806 passed.
- Companion template test suite: 15/15 passed.
- Production-style `next build --webpack`: passed without applying the database migration or deploying.
- Targeted ESLint for every changed Archive/control-plane file: passed with zero warnings.
- `git diff --check`: passed.
- Full-project lint reached four pre-existing warnings in unrelated files (`subscription-reconcile`, `logout-button`, `attributed-trial-link`, and `website-draft-preview`) and therefore is not counted as a clean full-lint pass.
- No migration, object transfer, Stripe action, email, deployment, or production account mutation was performed.

## Completion classification

Archive web control plane and paired-device reference protocol implemented locally; database migration, authenticated subscriber UI, real Cloudflare R2 upload/download/integrity verification, signed macOS/Windows packaging, iOS intake, and deployed production verification remain pending.
