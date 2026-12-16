# Gallery Room and Signature Rail adversarial verification

- Request date: 2026-12-16
- Requested outcome: Try to break or misconfigure Gallery Room and Signature Rail across realistic PhotoView configurations, then repair every reproducible defect.
- Affected routes and surfaces: `/dashboard` My Website builder, Live Canvas, `/website-preview`, published subscriber websites, template marketing previews, AI help.
- Affected state: website settings JSON only. No database schema or migration is required.
- Protected state: subscriber photographs and video, portfolios, Galleries, website copy, saved page order, domains, publication state, billing, credentials, email, support cases, and all unrelated records.
- External systems: none for local verification. Room assets are locally hosted and do not require a runtime image provider.
- Baseline: current local `main` worktree with the approved Gallery Room and Signature Rail implementation plus unrelated pre-existing user changes that remain untouched.

## State flow

1. Builder defaults and saved JSON normalization: `portfolio-dashboard.tsx`.
2. Builder setting model and controls: `website-builder-model.ts`, `website-template-controls.tsx`.
3. Live Canvas: `website-live-canvas.tsx`.
4. Preview and published settings normalization: `website-draft-preview.tsx`.
5. Specialized rendering: `story-portfolio-experience.tsx`.
6. Template registries, capability map, marketing preview, help, and automated control verifier.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | 3 rooms × 3 sizes × 4 orientations × 4 frames | Gallery Room renderer | Initial targeted tests passed | Uncropped art, usable controls, valid room anchor | 36 rendered setting combinations and 4 orientation geometry cases pass | Not requested | N/A; local assets | Read-only fixtures | Local pass |
| Contradictory visibility | Hero/film strip on/off in all four combinations | Capability map and Gallery Room | Template verifier previously exposed two no-op controls; repaired before this expanded pass | Every exposed switch visibly changes output | All four states pass; hidden hero no longer leaves a bogus counter or room toggle | Not requested | N/A | Read-only fixtures | Local pass |
| Malformed saved JSON | Unknown, null, numeric, empty, and legacy values for all new settings | Both settings normalizers | Defaults existed | Deterministic safe defaults; no crash | Normalizer corpus and legacy fallbacks pass | Not requested | N/A | No persisted writes | Local pass |
| Empty and partial media | No portfolios, empty portfolio, missing dimensions, missing label | Gallery Room renderer | Empty state exposed a bare room with no explanation | Useful empty state; no divide-by-zero or broken navigation | Empty state now explains that a photograph is needed and hides irrelevant controls | Not requested | N/A | Read-only fixtures | Local pass |
| Extreme media | 10:1 panorama, 1:10 portrait, square, landscape, zero/negative/non-finite/extreme dimensions | Geometry helper | Non-finite ratios could produce invalid CSS geometry | Finite positive geometry within scaled room bounds and uncropped art | Fixed validation/fallback; 5,000 deterministic adversarial dimension pairs pass | Not requested | N/A | Read-only fixtures | Local pass |
| Large collections | 1, 2, 50 portfolios and 1, 2, 100 photos | Rail and artwork film strip | No expanded collection evidence | Scrollable navigation, stable selection, no array errors | 50-portfolio rail and 100-photo film strip render with scrollable navigation | Not requested | N/A | Read-only fixtures | Local pass |
| Repeated actions | 17 next actions, previous/next wrapping, room/art toggles, thumbnail and portfolio changes | Gallery Room local state | Keyboard arrows fell through to portfolio navigation | Indices wrap safely; no stale selection | Gallery Room now owns artwork arrow-key navigation; repeated action harness passes | Not requested | N/A | Read-only fixtures | Local pass |
| Alternate shared path | Canvas, Preview, published renderer, marketing card, help | Shared settings and renderer | Wiring tests passed | Identical saved settings reach each render path | Source/wiring assertions and 2,861 template-control variants pass | Not requested | N/A | No content mutation | Local pass |
| Template switching | Legacy site → Gallery Room → Editorial Rail → another template | Carry/recommended settings | Defaults and normalizers existed | Content preserved; new fields safe and template-specific | Existing carry rules remain unchanged; invalid new fields normalize without mutating shared content | Not requested | N/A | Source-level and behavioral fixture | Local pass |
| Mobile and accessibility | Compact mode, long site/portfolio names, keyboard/touch-sized controls | Specialized renderer | Mobile default and labels existed | Artwork-first mobile, wrapped identity, labeled 44px controls | Compact mode defaults to Artwork; identity wrapping, labels, and 44px navigation controls pass | Not requested | N/A | Read-only fixture | Local pass |
| Signature Rail variants | 2 rail sides × 3 widths × 2 themes | Editorial Rail renderer | Dark theme left the artwork stage white | Every combination remains usable and the photo stays contained | All 12 variants pass; dark theme now includes the artwork stage | Not requested | N/A | Read-only fixtures | Local pass |
| Build and regression | Full tests, 32-template control verifier, TypeScript, lint, production build | Whole application | Previous gate passed | No new failures or build errors | 763 core + 15 React tests pass; TypeScript passes; lint has 0 errors and 4 unrelated existing warnings; webpack production build passes; diff check passes | Not requested | N/A | Git diff reviewed; unrelated dirty files preserved | Local pass |

## Exclusions

- Concurrency, queues, provider retries, billing, email, and database durability do not share this feature path: settings are saved through the existing website JSON writer and this change adds no writer, queue, provider, or schema.
- Production deployment and authenticated production verification are not authorized by this request. Local verified scope will be reported separately from live status.

## Reproduced defects and corrections

1. Gallery Room keyboard arrows changed portfolios instead of artwork. The template now intercepts left/right arrows and wraps within the active artwork collection.
2. An empty Gallery Room showed an unexplained bare room scene. It now shows a useful empty-state message and suppresses no-op view/counter controls.
3. Invalid, zero, negative, infinite, and overflow-prone image dimensions could produce non-finite artwork geometry. Dimensions are validated and safely fall back to 4:3.
4. Pixel padding used for frames could consume most of a very narrow panorama. Frames now use non-consuming inset strokes.
5. Signature Rail dark mode retained a white main-image stage. The stage now follows the dark theme.
6. An artwork hover transform could not take effect because the positioning transform was inline. The misleading transform effect was replaced with a reliable brightness affordance.

## Evidence and completion

- Targeted behavior and geometry: `node --import tsx --test tests/gallery-room-rendering.test.tsx tests/website-gallery-room.test.ts` — 13/13 pass.
- Core regression: Node test runner over `tests/*.test.ts` — 763/763 pass.
- React regression: captions, conversion, analytics, and Gallery Room suites — 15/15 pass.
- Template matrix: `node --import tsx scripts/verify-website-template-controls.tsx` — 2,861 variants across 32 templates pass.
- Static/type gate: `npx tsc --noEmit` — pass.
- Lint gate: 0 errors; 4 pre-existing unrelated warnings.
- Build gate: `npx next build --webpack` — pass.
- Diff hygiene: `git diff --check` — pass.
- Production status: not deployed or authenticated in production because deployment was not requested. Classification: correction implemented and locally verified; production verification remains pending.
