# JPEG XL mobile upload server fallback verification

## Incident and baseline

- Production report: `cmxj70d28000008jppvoy4ugw`
- Reporter/workspace: Hans-Dieter Pujock / `emo4photography`
- Reported path: authenticated PhotoView dashboard on iPhone, portfolio photo upload
- Attached evidence SHA-256: `b375180ba0bc0493e612610b43e8c8b0f65df2abc8d87d9d9e1f7db8d6e4ef9e`
- User-visible failure: `The JPEG XL file could not be decoded. Confirm that it is a valid .jxl image and try again.`
- Exact original used for reproduction: `20261011_Z523298-Bearbeitet.jxl` (4803 x 3602, about 5.9 MB)
- Baseline commit: `eac2d6f`
- Disproven boundary: the earlier desktop-browser decoder check did not cover iPhone memory pressure. The browser implementation allocates a roughly 69 MB decoded RGBA image plus source and output canvases before it can upload the original.

## Protected state

- Hans's existing portfolio photos, ordering, cover selection, titles, downloads, and storage accounting
- Hans's prior support reports and sent-message history
- Subscriber billing, entitlements, and workspace ownership
- Unrelated support outbox rows and operational events
- Existing Photoshop/PSB preview behavior

## Verification matrix

| Surface | Evidence required | Status |
| --- | --- | --- |
| Exact customer file | Server decoder accepts the attached JPEG XL and produces a valid WebP display source | Pass locally: 6,181,683-byte JXL -> 1,984,870-byte 2400 x 1800 WebP in 2.9 seconds |
| Mobile upload flow | JPEG XL original transfers before finalization without client-side decoding or canvas allocation | Pass: executable client upload regression verifies three-request original-only sequence |
| API finalization | Missing JPEG XL preview triggers server decoding; Photoshop still requires its browser preview | Pass by targeted tests and source-path inspection |
| Invalid file | Bad JPEG XL signature or decoder failure returns a specific safe rejection and cleans the original | Pass by signature, incomplete-decode, scoped-cleanup, and route error-path checks |
| Retry/duplicate | Duplicate finalization remains rejected and does not create a second photo | Pass by preserved pre-decode idempotency guard and full regression suite |
| Storage lifecycle | Original is preserved; generated display/thumbnail variants are stored; temporary data is not retained | Pass by lifecycle inspection; JPEG XL now requires both variants before persistence |
| Regression suite | Targeted tests, full tests, TypeScript, lint, build, and `git diff --check` pass | Pass on the integrated publish candidate: 711 + 7 tests, TypeScript, changed-file lint, webpack production build, trace inspection, and diff check. Repository-wide lint remains blocked by four pre-existing unrelated warnings. |
| Production deployment | READY deployment serves the intended commit at `photoview.io` | Pending |
| Production workflow | Authenticated production upload succeeds through the same mobile-compatible route without changing Hans's existing records | Pending |
| Support continuity | Report remains open until production verification passes and the final reply is provider-accepted | Pending |

## Rollback trigger

Rollback if server decoding cannot reliably process the exact file within the production function limits, if any non-JPEG-XL upload path changes, or if storage cleanup/accounting regresses.
