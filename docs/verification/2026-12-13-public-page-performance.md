# Public article and demo performance verification — 2026-12-13

## Verification contract

- Requested outcome: reduce the public `/articles` and demo-gallery image payloads identified by the SEO audit without changing subscriber originals, subscriber portfolio delivery, account data, billing, or private media behavior.
- Entry points: `/articles`, `/demo/peru`, and the shared demo-only path through `PublicGalleryView`.
- Readers and transforms: article image selection, the approved marketing-image proxy, demo display-image selection, responsive browser image selection, and the demo next-photo preloader.
- Cache surfaces: immutable image-proxy responses, browser image cache, Next.js route output, and production CDN caching after a future deployment.
- Protected state: database rows, Vercel Blob/R2 originals, subscriber display/thumbnail variants, delivery metering, privacy controls, downloads, watermarks, billing, authentication, and all non-demo portfolio routes.
- External systems: approved BabyLoveGrowth media hosts and the exact PhotoView public marketing-portfolio blob host. The change must not turn the proxy into a general URL fetcher.

## Pre-change evidence

- The locally rendered production `/articles` page emitted 13 full-size remote portfolio hero images totaling 5,809,862 bytes (5.54 MiB), plus a 95,996-byte local examples image.
- The Peru demo cover was 1,061,540 bytes before the page preloaded another full display image.
- Peru already had 22 dedicated thumbnail variants totaling 711,504 bytes; these assets are retained rather than regenerated.
- The production article route loaded two CSS files totaling 213,397 uncompressed bytes. The larger file is the shared Tailwind application stylesheet, so it will be measured separately from the image remediation and will not be broadly refactored without route-level regression coverage.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | First visit to `/articles` | Article cards and marketing image proxy | 5.54 MiB in 13 remote card images | Responsive WebP card variants, first card eager, remaining cards lazy | 0.44 MiB total for the same 13 card sources (92.0% reduction); 13 responsive `srcset` images; 14 below-fold lazy images; no mobile overflow | Not deployed | Exact PhotoView Blob sources returned 200 WebP through the bounded same-origin proxy | No source object writes; read-only HTTP verification | Pass locally |
| Heavy demo | `/demo/peru` cover and next-photo preload | `PublicGalleryView` in `demoMode` | 1.06 MiB cover plus original-size preload | Responsive demo display variants and optimized preload | 318,082-byte 1280px WebP (70.0% below the 1,061,540-byte source); 720/1280/1920 candidates; next-photo navigation and loading feedback checked at mobile width | Not deployed | PhotoView Blob source returned 200 WebP with `X-PhotoView-Image-Width: 1280` | Demo data and blob originals unchanged; read-only HTTP/browser verification | Pass locally |
| Alternate demo | `/demo/italy-bandw` | Shared demo path | Same unoptimized display reader | Same responsive behavior without per-gallery code | Rendered the shared 720/1280/1920 responsive candidates without per-gallery code | Not deployed | Existing PhotoView Blob source used through the approved proxy | No migrated-gallery mutation | Pass locally |
| Subscriber gallery | Any non-demo `PublicGalleryView` | Metered/private delivery path | Shares component but not `demoMode` | Existing metered URLs and behavior remain unchanged | Regression test proves non-demo images still use `/api/media/{galleryId}/...` and never `/api/marketing/image` | Not deployed | Not applicable | Delivery, metering, and privacy path unchanged | Pass locally |
| Invalid proxy request | Unapproved host or unsupported width | `/api/marketing/image` | Host allowlist existed; width was fixed | Reject unsupported host/width and prevent cache-key abuse | `example.com` and width `777` both returned HTTP 400; only enumerated widths are accepted | Not deployed | No provider request is made for the rejected host | No writes; exact-host allowlist remains narrow | Pass locally |
| Slow/upstream failure | Timeout or failed upstream image | `/api/marketing/image` | 10-second bounded fetch | Preserve bounded failure response | Approved-host missing object returned the bounded HTTP 502 response | Not deployed | Provider 404 translated to the existing safe `Marketing image could not be loaded` response | No retries or writes | Pass locally |
| Production alias/cache | Canonical PhotoView URLs | Vercel/CDN | Not part of local implementation | Verify only after commit/deploy authorization | Pending | Not deployed | Pending | No deployment performed | Open |

## Verification evidence

- Focused performance and mobile-gallery regressions: 13/13 passed after the final implementation, including cached-image loading and non-demo metered delivery.
- Full application regression suite: 730 Node tests plus 7 TSX tests passed after the final mobile-width correction and the protected subscriber-delivery regression was added.
- TypeScript: `npx tsc --noEmit` passed.
- Changed-file ESLint: passed.
- Production build: `npx next build --webpack` passed after the final correction.
- Chrome visual QA: desktop article index, mobile article index, and mobile Peru demo rendered without console errors; the mobile article pass reported zero overflowing elements after correction.
- The shared production stylesheet remains 213,397 bytes uncompressed locally. It is intentionally not bundled into this narrow image-delivery correction because splitting the global Tailwind output is a separate application-wide architecture change requiring route-by-route coverage.

## Completion classification

Correction implemented; production deployment and production cache/alias verification remain pending.
