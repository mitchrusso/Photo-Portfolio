# Mobile demo gallery verification — 2026-12-06

## Verification contract

- Reported route: `https://photoview.io/demo/italy` and adjacent `/demo/[galleryId]` pages.
- Reported device/browser: mobile Safari; a pricing evaluator rage-clicked the Italy demo.
- Required outcome: demo gallery controls respond immediately, photograph navigation communicates loading, and mobile tap targets remain usable.
- Baseline repository commit: `2972b44` (`main`, matching `origin/main` before this change).

## Protected state

- No subscriber Gallery, Portfolio, Library, website draft, published website, favorite, billing, storage, or authentication state may be changed.
- Demo source photographs and metadata must remain unchanged.
- Desktop gallery navigation, protected gallery access, sharing, downloads, and published subscriber galleries must remain functional.

## Pre-change production evidence

At a 375×812 viewport on `/demo/italy`:

- Gallery action controls were 40px tall rather than the 44px mobile minimum.
- Six actions wrapped into three rows; the main photograph did not begin until `y=289`.
- The previous/next controls were 44×44 and did change the active photograph.
- The next photograph completed in roughly 338ms on the verification connection, but no loading state appeared while it changed.
- Italy display variants range from roughly 112KB to 1.63MB; a slow mobile connection can therefore leave an apparently unresponsive viewer.
- Thumbnail images were lazy-loaded, so the issue was not caused by loading all originals.

## Scenario matrix

| Scenario | Exact input/state | Expected result | Pre-change evidence | Post-change local | Deployed production | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Reported path | `/demo/italy`, 375×812 | 44px targets, compact actions, responsive next image | 40px actions, three wrapped rows, no loading feedback | Production build: six 44px actions in one 48px horizontal rail; viewer begins at `y=201` | Pending | Local pass |
| Repeat taps | Rapid previous/next taps | Latest requested photo remains authoritative and UI never appears inert | State changes, no progress indication | Behavioral test advanced twice before load and kept the newest source; browser advanced `_MG_7271.jpg` → `Italy-.jpg` on consecutive clicks | Pending | Local pass |
| Slow image | Delayed active display image | Visible `Loading photograph…` status until load completes | No status | Behavioral test asserted `loading` plus status while pending and `ready` after `onLoad`; cached production-build reload reconciled directly to `ready` | Pending | Local pass |
| Adjacent images | Next and previous Italy photographs | Adjacent demo images begin loading before navigation | No adjacent display prefetch | Behavioral test observed `/display/one.webp` preloaded from the cover | Pending | Local pass |
| Alternate demo | Another `/demo/[galleryId]` | Same mobile behavior without gallery-specific code | Shared component | `/demo/sloss-furnaces` also showed a 48px rail, six 44px actions, and a ready viewer | Pending | Local pass |
| Subscriber gallery | Public `/g/...` viewer | Existing viewer behavior retained; no demo-only prefetch traffic | Shared component | Prefetch is explicitly gated by `demoMode`; sharing and watermark regression tests passed | Pending | Local pass |
| Desktop | Width ≥768px | Existing wrapped desktop action layout retained | Existing behavior | 1280×800: 44px action rail, visible overflow, ready viewer, mobile hint hidden | Pending | Local pass |

## External systems

- Public Vercel Blob display and thumbnail assets are read-only dependencies.
- No database, storage write, email, payment, queue, or authentication provider participates in this correction.

## Completion classification

## Automated verification

- Focused gallery, sharing, and watermark tests: 13 passed, 0 failed.
- Full repository suite: 643 passed, 0 failed (636 Node tests plus 7 TSX tests).
- TypeScript: passed with `npx tsc --noEmit`.
- Focused ESLint for changed implementation/tests: passed.
- Production build: passed with Next.js 16.3.8 and all 200 static pages generated.
- Repository-wide ESLint remains blocked by two unrelated pre-existing findings: the Adobe Bridge ExtendScript parser error and an anonymous test component in `tests/public-gallery-sharing.test.ts`.

## Completion classification

Correction implemented and verified against a local production build. Production deployment identity and deployed mobile Safari verification remain pending.
