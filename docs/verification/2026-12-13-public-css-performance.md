# Public CSS performance verification — 2026-12-13

## Verification contract

- Requested outcome: reduce CSS delivered to public marketing, article, pricing, and demo routes without changing their design or removing styles needed by subscriber dashboards, website templates, galleries, admin tools, authentication, billing, or embedded portfolios.
- Reported surface: `/`, `/articles`, `/pricing`, and `/demo/[galleryId]`; the shared stylesheet also reaches `/dashboard` and all other App Router pages through the root layout.
- Readers and transforms: `src/app/globals.css`, Tailwind v4 source detection, PostCSS, Next.js CSS extraction, App Router client-reference manifests, browser caching, and the production CDN after a future deployment.
- Protected state: all user content and account data; template class names; public and private gallery behavior; dashboard/admin controls; authentication, billing, analytics, consent, and external provider integrations.
- External systems: none for local generation. Vercel compression, CDN caching, and the canonical production alias require post-deployment verification.

## Pre-change evidence

- Every sampled public and subscriber route references the same `f1dd5c1fe78fd373.css` Tailwind bundle through the root layout.
- That shared bundle is 209,186 bytes uncompressed and 31,366 bytes with gzip level 9; the two smaller shared CSS assets are 13,660 and 4,211 bytes uncompressed.
- The current Tailwind source detector scans the repository automatically. Runtime source contains about 6,834 class-bearing expressions, while tests contain another 40 class-bearing expressions that are not browser runtime code.
- Excluding test sources was measured before acceptance. It saved only 46 uncompressed bytes and 9 gzip bytes, so that change was rejected as noise rather than retained as complexity.
- A true public/private CSS split would require moving route trees or introducing separately scoped Tailwind entry points. That is an application-wide architecture change. Because the actual shared transfer is about 30 KB compressed, that broader route-tree refactor is not proportionate to the present evidence.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | First visit to `/`, `/articles`, or `/pricing` | Root CSS bundle | 209,186-byte shared Tailwind asset | Smaller generated asset with identical visible public layout | 203,722 bytes raw and 30,355 gzip: 2.61% raw and 3.22% gzip reduction; Chrome visual pass clean | Not deployed | Not applicable | No content or behavior changes | Local pass |
| Heavy public path | Mobile `/articles` | Article grid and responsive navigation | Shared CSS plus earlier image remediation | No overflow, missing utilities, or unstyled content | Chrome responsive pass at a mobile viewport; no horizontal overflow and article styles retained | Not deployed | Not applicable | Article links and images unchanged | Local pass |
| Demo path | Mobile `/demo/peru` and `/demo/italy-bandw` | Public gallery viewer | Shared CSS drives viewer, actions, arrows, and lightbox | Viewer remains responsive and navigable | `/demo/peru` visually verified with loaded images, 55px action targets, arrows, and no overflow; both demo routes returned HTTP 200 | Not deployed | Not applicable | No media or gallery data writes | Local pass |
| Subscriber path | `/dashboard` and non-demo gallery rendering | Subscriber UI and metered gallery component | Same global stylesheet | No missing utilities or delivery-path changes | Full Node and TSX regression suites pass; required shared tokens are protected by a focused CSS boundary test. Authenticated dashboard visual proof was not available in this local build. | Not deployed | Not applicable | Subscriber data, metering, and permissions unchanged | Automated pass; authenticated visual pending |
| Alternate shared path | Pricing, registration, login, admin, and website preview | Root layout consumers | Same global stylesheet | Existing style coverage retained | Pricing, registration, login, and preview returned HTTP 200; pricing, registration, and unauthenticated preview were visually checked with no overflow or missing base styles | Not deployed | Not applicable | Auth, billing, and admin behavior unchanged | Local pass |
| Cache/repeat visit | Repeated public navigation | Browser/CDN CSS cache | Content-hashed shared asset | Stable hashed asset and immutable framework caching | Browser refresh changed the shared asset reference from `f1dd5c1fe78fd373.css` to `799f862c1ffae15f.css` and retained styling | Not deployed | Not applicable locally | No state mutation | Local pass |
| Production alias/cache | Canonical PhotoView routes | Vercel/CDN | Not part of local implementation | Verify compressed transfer and canonical alias after deployment | Pending | Not deployed | Pending | No deployment performed | Open |

## Accepted implementation

- Removed the unused `tw-animate-css` import. Source inspection and a focused regression test confirm that PhotoView uses only Tailwind's built-in `animate-spin` and `animate-pulse` utilities.
- Removed the unused custom dark variant and inactive `.dark` theme token block. No runtime source uses a Tailwind `dark:` utility.
- Removed inactive generic scaffold tokens for cards, popovers, primary/secondary states, charts, and sidebars. The PhotoView-specific tokens that are used at runtime remain.
- Preserved the base colors, typography, radii, focus rules, and used shadow/tracking tokens. Focused tests assert that representative selectors such as `rounded-md`, `shadow-sm`, `font-serif`, and `tracking-wide` remain in the generated asset.

## Verification evidence

- Focused CSS boundary test: 2 passed, 0 failed.
- Full Node regression suite: 732 passed, 0 failed.
- TSX regression suite: 7 passed, 0 failed.
- `npx tsc --noEmit`: passed.
- ESLint for the focused CSS boundary test: passed.
- `npx next build --webpack`: passed.
- Local production HTTP checks: `/`, `/articles`, `/pricing`, `/register`, `/login`, `/website-preview`, `/demo/peru`, and `/demo/italy-bandw` all returned 200.
- Chrome desktop checks: homepage, articles, pricing, registration, and unauthenticated preview retained typography, colors, responsive layout, and the new content-hashed stylesheet.
- Chrome mobile checks: articles, pricing, registration, and `/demo/peru` had no horizontal overflow. Demo media loaded and gallery actions/arrows remained visible.
- Browser console: no errors or warnings on the mobile demo verification surface.

## Completion classification

Correction implemented; production deployment and production cache/alias verification remain pending.
