# Cover photo single-image editing verification

Support case: `cmxc5fcyd002c08jtfu77vepv`

## Verification contract

- Exact user scenario: open a portfolio in Single Image mode, navigate to the cover image, and edit its display caption/personal metadata without temporarily choosing a different cover.
- Required success: the stored, visible cover photo resolves as the active editable photo at viewer index `-1`; caption changes target the cover photo ID; public viewer sequencing still includes the cover exactly once.
- Protected state: non-cover navigation, hidden-photo exclusion, legacy synthetic covers, video handling, cover replacement/deletion, public gallery cover deduplication, and existing portfolio ordering.
- Failure conditions: the cover remains visible but has no caption field; the cover appears twice publicly; a synthetic/hidden cover edits the wrong photo; cover navigation enables an invalid reorder action.

## Pre-change evidence

- Production report: Wayne Guenther described the cover being excluded from Single Image editing and having to temporarily replace it.
- Production data (read-only): all seven of Wayne's portfolios store `coverPhotoId` as a normal, visible `Photo`; several cover captions are blank, matching the reported need to edit them.
- Code path: `activePhoto` was read only from `renderablePhotos[activePhotoIndex]`. `uniqueGalleryPhotos` intentionally excludes the cover, and the cover uses index `-1`, so `activePhoto` was always undefined while the cover was displayed.
- Reproduction: the new behavioral regression fails before implementation because no cover-aware active-photo resolver exists.

## Results

- Focused behavioral regression: failed before the resolver existed; passed after implementation.
- Full automated suite: 633 core tests and 7 UI/story tests passed.
- TypeScript: passed with `npx tsc --noEmit`.
- Targeted lint: changed implementation and regression files passed with zero warnings.
- Repository-wide lint baseline: still fails on the pre-existing Adobe Bridge JSX parser error and the pre-existing anonymous component in `tests/public-gallery-sharing.test.ts`; no changed file contributes an error or warning.
- Production build: Webpack build compiled, type-checked, generated all 200 static pages, and completed successfully. Turbopack cannot bind its local helper port in this execution environment, so the equivalent supported Webpack builder was used.
- Diff hygiene: `git diff --check` passed.
- Git: implementation commit `7714ba9` pushed to `main`.
- Deployment: Vercel production deployment `dpl_GxBJ6zfBZxhkutqEBdhYW1eLECAi` reached Ready and `https://photoview.io` resolved to it. The support health endpoint returned HTTP 200 with `ok=true` and `operational=true`; the protected dashboard returned the expected unauthenticated HTTP 307 to `/login`.
- Authenticated exact-path verification: blocked. The isolated support browser is authenticated only to `support@photoview.io` Gmail, has no PhotoView session, and production has no subscriber workspace for `support@photoview.io`. Creating a production subscriber account only for this check would mutate customer data. Per the verification gate, the support case remains open and no final fixed notice is sent until an existing authorized subscriber/test session can confirm that the cover displays the caption control and saves against its cover photo ID.
