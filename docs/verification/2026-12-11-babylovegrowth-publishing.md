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
| Reported path | New BabyLoveGrowth article with a vague opening and JPEG images without dimensions | Evaluate the sanitized, clarified, dimensioned, proxied HTML and publish when all editorial checks pass | Behavioral regression passes with a provider-shaped article containing an image-only first paragraph | Deployed commit `037ec35`; newest recovered article returns 200 and displays normally | Article content and source metadata unchanged | Verified |
| Held articles | Six active source articles created December 6–11 and held by the mismatched gate | Recover only active, non-duplicate articles created after the gate was introduced | Read-only production dry run found exactly six candidates and all six pass the corrected review | Controlled transaction recovered exactly six expected source IDs | Transaction asserted all six were still unpublished and eligible before updating | Verified |
| Source-unpublished article | Provider marks an article unpublished | Remain unpublished | Recovery uses only source IDs returned as currently published by BabyLoveGrowth | The older August 10 `dam-for-photographers` record remains unpublished and outside the recovery boundary | No override of provider publication state | Verified |
| Duplicate article | Static slug, title, or content conflict | Remain unpublished and excluded from recovery | Recovery repeats the static slug, normalized-title, and content-hash conflict checks | All six recovered routes are unique and return 200 | No duplicate public route or duplicate record created | Verified |
| Provider retry | Daily reconciliation repeats with unchanged articles | Idempotent result; no duplicate rows or publication churn | Recovery update requires `isPublished = false`; subsequent runs update zero recovered rows | Post-recovery readback found no eligible recent unpublished articles | Record counts and source IDs stable | Verified |
| Public rendering | Recovered article route and `/articles` | Return 200 and display the article with proxied images | Render preparation adds the WebP proxy, dimensions, and self-contained opening before review | `/articles` contains the newest title; all six recovered routes return 200; browser inspection found the newest article with seven images and no error state | Existing public articles remain available | Verified |
| Production alias/cache | `photoview.io` after deployment | Production alias serves the corrected commit and refreshed article listing | Production build passed | Vercel deployment `dpl_2HV9FyE3JKafCkoQpi6eddprXEYz` reached READY and the production alias serves the correction | Verified on `photoview.io`, not only the preview deployment | Verified |

## Local verification

- Focused BabyLoveGrowth and article-audit tests: 23/23 passed.
- Full suite on the current `origin/main` baseline: 719/719 passed (712 Node tests plus 7 TSX tests).
- TypeScript: `npx tsc --noEmit` passed after the production build regenerated Next route types.
- Changed-file lint: passed with zero warnings.
- Repository-wide lint has zero errors and remains blocked only by four unrelated pre-existing warnings.
- Production build: `npx next build --webpack` passed and generated all 201 static pages.
- Diff whitespace: `git diff --check` passed.

## Completion gate

- Exact deployed path: verified through the live article index and the newest recovered article route.
- Adjacent shared paths and failure modes: verified across all six recovered routes, duplicate guards, provider-unpublished behavior, and idempotent recovery boundaries.
- External systems and protected state reconciled: Vercel deployment is READY, the production alias serves the fix, and the protected-state projection hash was unchanged before and after recovery.

## Production recovery evidence

- Recovered source IDs: `1414800`, `1416607`, `1423892`, `1429419`, `1434079`, and `1438409`.
- Protected-state projection hash before and after the controlled transaction: `89e9c29289802078b1f1ae1d598f5189b8be0d1ee3e217933be6a7734ed067fe`.
- The transaction changed only `isPublished` and `lastSyncedAt` for the six expected records.
- The article index and all six article routes return HTTP 200 in production.
- The production image proxy returns `image/webp` with immutable caching.
- Browser verification confirmed that “Responsive Image Sizing: How to Fit Photos to Any Screen” appears on the live index and opens with seven article images and no error state.

Classification after implementation: verified complete.
