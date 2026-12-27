# PhotoView Archive control-plane verification — 2026-12-26

## Verification contract

- Requested outcome: continue building the complete archival storage and retrieval system inside PhotoView.
- In-scope entry points: subscriber Settings > Archive, Archive asset/source/export/integrity/recovery APIs, scheduled storage worker, Prisma archive records, Premier waiver entitlement, and development preview.
- Protected state: no production migration, production provider object, production subscriber record, Stripe checkout, email, deployment, or public site may change in this local implementation turn.
- Isolated provider scope: disposable Neon branch `br-dry-cell-atle1gdt`, private R2 bucket `photoview-archive-pilot-2026-12-26`, and a bucket-scoped R2 credential that was denied access to the production media bucket.
- External systems still gated: production PostgreSQL/R2, Stripe, email, signed macOS/Windows agents, and iOS.

| Scenario | Expected result | Local evidence | External/production | Status |
|---|---|---|---|---|
| Existing Phase-1 upload | Browser upload still uses signed direct transfer and SHA-256 provider verification | TypeScript and focused tests pass | Paired-device API transferred a synthetic DNG to isolated R2; completion verified provider size, content type, and SHA-256 | Isolated provider pass |
| Source attribution | Browser and paired-device uploads have durable source/device attribution | `ArchiveSource`, pairing credential API, device bearer authentication, dashboard source breakdown | Signed desktop/iOS client not distributed | Server pass; client pending |
| Replacement/version chain | Replacements are immutable successors; prior copy enters recoverable deletion | `versionNumber` and `supersedesAssetId` created at initiation | Current-version lifecycle exercised; destructive replacement remains intentionally outside the disposable single-file run | Local pass; replacement provider run pending |
| Search/filter/sort | Subscriber can locate inventory by name, path, type, source, date, name, or size | Dashboard and API compile; focused source assertions pass | Authenticated browser run needs migrated test DB | Local pass; authenticated UI pending |
| Inventory export | CSV is spreadsheet-injection guarded; JSON/CSV include checksum, source, version, size, and retention state | Export route type/lint checks pass | Authenticated download pending | Local pass; UI pending |
| Multi-file recovery | Selected available files produce a keep-both recovery job and manifest | Recovery route validates ownership, availability, count, destination, and conflicts | One-file recovery job was created in the isolated branch, claimed by its paired device, downloaded, checksum-verified, and completed; packaged client remains pending | Isolated provider pass; signed client pending |
| Paired-device recovery | A paired desktop sees only assigned jobs, receives only authorized files, verifies bytes after download, restores non-destructively, and reports progress | Device-scoped job/download APIs and cross-platform reference agent compile and pass focused checks | Device bearer token listed only its source, claimed only its assigned job, received a verified signed URL, and reported exact completed files/bytes | Isolated provider pass; package pending |
| Integrity verification | Manual batches and 90-day scheduled checks re-read provider size/checksum and open critical incidents on mismatch | Integrity worker/API and hourly cleanup integration compile; focused assertions pass | Upload completion and download release both re-read real isolated R2 SHA-256 metadata; scheduled production worker remains pending | Isolated provider pass; scheduled production pending |
| Auditability | Upload verification, exports, source changes, recovery preparation, deletion, and restore-link issuance create Archive audit events | Durable models and write paths compile | Isolated Neon records were created during the lifecycle and removed afterward; production remained untouched | Isolated DB pass |
| Premier waiver | Premier receives an actual durable waiver, not only marketing copy | Onboarding and Archive entitlement paths set `WAIVED`; pricing regression checks copy | Existing live Premier records not mutated | Local pass; production migration pending |
| Cross-workspace/device security | Session routes stay same-origin; device tokens are random, hash-only at rest, revocable, and workspace-bound | Token and focused tests pass; assets still filter workspace | Paired-device authorization passed; pilot R2 credential received 403 against `photoviewpro-media`; broader live replay/revocation remains pending | Isolated boundary pass |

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
- Raw R2 provider lifecycle: synthetic 131,109-byte DNG upload, HEAD metadata, SHA-256, download, recovery copy, and cleanup all passed.
- Application API lifecycle: paired-device initiation, signed 98,336-byte DNG upload, provider verification, listing, recovery manifest, signed download, checksum comparison, completion reporting, and storage accounting all passed.
- The provider run exposed and corrected checksum-header hoisting in direct-upload signing. `x-amz-checksum-sha256` now remains a signed header so R2 validates and persists the checksum metadata that Archive requires.
- Cleanup evidence: zero matching Archive assets, zero disposable sources, zero matching storage usage/deletion jobs or operational incidents, workspace storage restored to its exact baseline, and the private pilot bucket empty.
- The first pilot token was revoked after accidental diagnostic exposure. Its replacement is scoped only to the private pilot bucket; no secret values are stored in this repository or verification record.
- Full-project lint reached four pre-existing warnings in unrelated files (`subscription-reconcile`, `logout-button`, `attributed-trial-link`, and `website-draft-preview`) and therefore is not counted as a clean full-lint pass.
- Migrations and provider transfers were performed only against the disposable Neon branch and private pilot bucket. No production migration/object, Stripe action, email, deployment, or production account mutation was performed.

## Completion classification

Archive web control plane and paired-device provider protocol implemented and verified against isolated Neon/R2 resources. Authenticated subscriber UI in a deployed non-production preview, signed macOS/Windows packaging, iOS intake, production migration/rollout, and deployed production verification remain pending.
