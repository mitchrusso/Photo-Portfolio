# BabyLoveGrowth publishing recovery verification — 2026-12-11

## Request and pre-change evidence

- User-visible symptom: BabyLoveGrowth reports that articles sent during the previous five days do not appear on `photoview.io`.
- Production delivery evidence: the reconciliation cron returned HTTP 200 on December 5–11, 2026.
- Durable-state evidence: six consecutive articles dated December 6–11 were stored and synchronized but remained `isPublished = false`; the December 5 article remained published.
- Root cause: the editorial gate introduced on December 5 evaluated raw provider HTML, while the public article page evaluates and displays transformed HTML. Every held article failed only the three conditions corrected at render time: self-contained opening, image dimensions, and modern image delivery.
- Protected state: article bodies, slugs, publication dates, source identifiers, subscriber data, websites, billing, authentication, email, and unrelated worktree changes must remain unchanged.
- External systems: BabyLoveGrowth API/webhook, Vercel cron/runtime, Neon production database, PhotoView public article routes, and the image proxy.

## Verification matrix

| Scenario | Exact input/state | Expected result | Local evidence | Production evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|
| Reported path | New BabyLoveGrowth article with a vague opening and JPEG images without dimensions | Evaluate the sanitized, clarified, dimensioned, proxied HTML and publish when all editorial checks pass | Behavioral regression passes with a provider-shaped article containing an image-only first paragraph | Pending | Article content and source metadata unchanged | Local pass |
| Held articles | Six active source articles created December 6–11 and held by the mismatched gate | Recover only active, non-duplicate articles created after the gate was introduced | Read-only production dry run found exactly six candidates and all six pass the corrected review | Pending | Exact candidate IDs and before-state hash `fdd36f684d2a6c02929531e033a7256f1bf0081e0f3e3d716a7fdccec3df7ca4` recorded | Local pass |
| Source-unpublished article | Provider marks an article unpublished | Remain unpublished | Recovery uses only source IDs returned as currently published by BabyLoveGrowth | Pending | No override of provider publication state | Local pass |
| Duplicate article | Static slug, title, or content conflict | Remain unpublished and excluded from recovery | Recovery repeats the static slug, normalized-title, and content-hash conflict checks | Pending | No duplicate public route | Local pass |
| Provider retry | Daily reconciliation repeats with unchanged articles | Idempotent result; no duplicate rows or publication churn | Recovery update requires `isPublished = false`; subsequent runs update zero recovered rows | Pending | Record counts and source IDs stable | Local pass |
| Public rendering | Recovered article route and `/articles` | Return 200 and display the article with proxied images | Render preparation adds the WebP proxy, dimensions, and self-contained opening before review | Pending | Existing public articles remain available | Local pass |
| Production alias/cache | `photoview.io` after deployment | Production alias serves the corrected commit and refreshed article listing | Production build passed | Pending | No preview-only completion claim | Local pass |

## Local verification

- Focused BabyLoveGrowth and article-audit tests: 23/23 passed.
- Full suite on the current `origin/main` baseline: 719/719 passed (712 Node tests plus 7 TSX tests).
- TypeScript: `npx tsc --noEmit` passed after the production build regenerated Next route types.
- Changed-file lint: passed with zero warnings.
- Repository-wide lint has zero errors and remains blocked only by four unrelated pre-existing warnings.
- Production build: `npx next build --webpack` passed and generated all 201 static pages.
- Diff whitespace: `git diff --check` passed.

## Completion gate

- Exact deployed path: correction and production recovery pending deployment.
- Adjacent shared paths and failure modes: local checks passed; production retry and public routes pending.
- External systems and protected state reconciled: pending.

Classification before implementation: reproduced; correction pending.
