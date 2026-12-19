# Homepage cumulative layout shift verification

- Request date: 2026-12-19
- Reported route: `https://photoview.io/`
- Reported symptom: poor cumulative layout shift in real-user Core Web Vitals field data.
- Baseline production source: `e64ba24` on `origin/main`.
- User-visible outcome: preserve the homepage layout while reducing avoidable shifts during initial load and deferred-section reveal.
- Protected state: subscriber accounts, galleries, portfolios, photographs, websites, billing, authentication, support records, analytics history, and all unrelated repository changes.
- External systems: Vercel production deployment and CDN, Google-hosted font build pipeline through `next/font`, third-party Builderify script, browser layout engine, and VAS/CrUX field-data aggregation.

## Code-path review

1. `src/app/layout.tsx` owns fonts and the globally injected Builderify script.
2. `src/app/page.tsx` owns homepage media and section structure.
3. `src/app/globals.css` defers below-the-fold marketing sections using `content-visibility: auto` and one generic `contain-intrinsic-size` estimate.
4. `next/image` provides explicit image dimensions or fills an aspect-ratio container for homepage images.
5. VAS/CrUX field data is an external rolling aggregate and cannot change immediately after a deployment.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | Fresh desktop navigation to `/` | Homepage | Production Lighthouse CLS `0.000142`; one 48px fixed Builderify widget shift | No unexpected visible shift during initial load | Local Lighthouse CLS `0.000142`; the same fixed widget only | Production Lighthouse CLS `0.000142`; the same fixed widget only | VAS/CrUX rolling field data pending | Read-only measurement | Deployed and lab-verified |
| Media sizing | Every homepage image/video/embed | Homepage components | Lighthouse reports zero unsized images | Media reserves stable space | Zero unsized images after change | Zero unsized images | Lighthouse audit | Source-only | Deployed and verified |
| Font loading | Inter primary font and JetBrains Mono | Root layout | Both use `next/font`; Inter uses `display: optional` | No late webfont reflow | Lighthouse font-display insight passes | Production font-display insight passes | Browser trace | Source-only | Deployed and verified |
| Deferred sections | Sections entering the viewport from top to bottom | Former `content-visibility` rule | Production started with generic 760px estimates; real section heights ranged from 322px to 3,976px and the document changed from 22,217px to 21,879px during one measured scroll after earlier deferred resolution changed it from 18,901px | Natural section dimensions remain stable throughout scrolling | Removed the global placeholder rule; local document height stayed exactly 21,214px at all 13 scroll checkpoints and every section retained the same top and height | Production document height stayed exactly 21,879px at all 13 scroll checkpoints; all 17 sections retained identical top and height values | Browser trace | No database or subscriber state touched | Deployed and verified |
| Dynamic content | Consent UI, validation strip, Builderify | Global/page components | The only initial-load lab shift is Builderify's fixed 48px help control, CLS `0.000142` | No content inserted above existing content without reserved space | Fixed widget remains out of document flow; no page-flow shift found | Production shows the same fixed widget-only lab shift | Lighthouse trace | Read-only | Deployed and verified |
| Animation | Homepage transitions and hover states | CSS/components | Lighthouse reported five below-fold color/shadow transitions, not layout-property animations | No layout-affecting animation | Lighthouse now reports zero non-composited animations in the measured load | Production Lighthouse reports zero non-composited animations | Lighthouse trace | Source-only | Deployed and verified |
| Production alias/cache | `photoview.io` and `www.photoview.io` | Vercel | Baseline source `e64ba24` | Correct commit on READY production alias | Commit `ac5de08` pushed to `origin/main` | Deployment `dpl_7CH4ENijtQq6hdruxU27naCj5wpg` is READY and explicitly lists `photoview.io` and `www.photoview.io` aliases | Vercel inspection | No production data mutation | Deployed and verified |

## Applicability notes before editing

- Explicit media sizing is already broadly implemented and should not be churned without evidence.
- `next/font` already emits optimized font faces; `display: optional` is stricter against reflow than the suggested `swap`.
- The generic intrinsic height used for all deferred homepage sections is the leading code-level suspect because actual section heights vary substantially.
- Field data is a rolling population metric. Immediate verification must use lab traces and production DOM/layout evidence; the VAS/CrUX result must be rechecked after its reporting window updates.

## Evidence and completion

- Production baseline Lighthouse: performance `0.74`, CLS `0.000142`, zero unsized images, passing font-display insight.
- Production scroll trace: generic intrinsic sizing substituted 760px for sections whose measured heights ranged from 322px to 3,976px, changing the document height as content was revealed.
- Change: removed only the homepage-wide `content-visibility` / `contain-intrinsic-size` rule. Media, fonts, third-party widget behavior, copy, layout, and all subscriber data paths are unchanged.
- Local production build Lighthouse: performance `0.85`, CLS `0.000142`, zero unsized images, passing font-display insight, zero non-composited animations.
- Local full-scroll trace: document height stayed exactly 21,214px across 13 checkpoints; all measured section dimensions remained constant.
- Regression guard: `tests/technical-seo.test.ts` now fails if the unstable generic placeholder is restored.
- Automated checks: 791 tests passed; TypeScript passed; production build passed. ESLint has four pre-existing warnings in unrelated files and no errors.
- Production deployment `dpl_7CH4ENijtQq6hdruxU27naCj5wpg` is READY and serves `photoview.io` and `www.photoview.io` from commit `ac5de08`.
- Post-deploy Lighthouse: performance improved from `0.74` to `0.87`; CLS remains an excellent `0.000142`; zero unsized images; font-display insight passes; zero non-composited animations.
- Post-deploy full-scroll trace: document height stayed exactly 21,879px at all 13 checkpoints; all 17 homepage sections retained identical top and height values.
- Correction is deployed and behaviorally verified. VAS/CrUX field-data verification remains pending because the external real-user metric is a rolling historical aggregate.
