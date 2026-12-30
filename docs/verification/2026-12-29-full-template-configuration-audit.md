# PhotoView template configuration audit

## Outcome and publication state

Local template/rendering audit performed against all 34 selectable templates. Corrections implemented; authenticated builder save/reload and production verification remain pending. Nothing was committed, pushed, deployed, or changed in subscriber accounts during this task.

Baseline commit: `1de55ccfcc465d7f9927cb5855a61660517ffd90` on `agent/client-proofing-release`. Working tree: `/tmp/photoview-client-proofing-release`. Browser target: `localhost:3122`, isolated synthetic content. The test route is unavailable in production.

## Coverage and acceptance

The goal is to exercise each applicable website configuration option while detecting unintended overflow, overlapping controls, distorted images, and misaligned layout. Intentional asymmetric layouts and explicitly selected frames are preserved.

- **34 templates × 627 configurations × three widths = 63,954 measurements.**
- **144 additional Gallery Room combinations × three widths = 432 measurements.**
- **64,386 distinct template/configuration/width measurements reconciled, no missing cases and no remaining detected flags.**
- Widths: 390, 768, and 1440 CSS pixels. Additional baseline narrow-screen check for every template used a 320px inspection frame with 318px inner width.
- All 93 non-template top-level website setting fields represented. Finite selections, both toggle states, boundary values, normal/empty/long text, long unbroken names, landscape/portrait/square/panoramic images, missing/valid video, gallery selections/order, visibility, page order, custom blocks/pages, article/trip/gear fields, fonts, colors, frames, shapes, and template-specific options.
- 144 Gallery Room cases exhaustively combine three rooms, three sizes, four frame styles, and four image orientations. Phones default to Artwork view; room geometry assertions operate where Room is displayed.
- All 34 desktop and mobile baseline first viewports were visually inspected. This is **not** a screenshot review of every configuration or every scroll position.
- 238 unique mobile navigation checks passed across seven destinations per template. Desktop navigation was also exercised; a Kinetic Home URL check was separately retried through the visible control and passed.
- Actual media fallback tested: valid local silent video played; missing video fell back to a loaded image.

The browser suite uses the actual `WebsiteDraftPreview` published rendering path and generated settings. It does not click every builder form control or perform authenticated save/publication transactions. Continuous inputs such as text and colors have representative and boundary coverage, not every possible value. This is not the Cartesian product of all website settings.

## Confirmed defects and changes

| Area | Observed failure | Correction |
| --- | --- | --- |
| Atelier navigation | Buttons collided/overflowed at phone width | Wrapping flexible button widths with minimum usable space |
| Shared typography and CompactNav | Long unbroken site names widened Triptych Stage, Commercial Casebook, Swiss Sequence, and Object Stage | Constrain identity width and wrap long strings |
| Studio Split, Dark Filmstrip, shared StoryHero | Headline size followed viewport rather than its narrower column | Size relative to the actual content container; let long Studio content grow |
| Editorial Story | Split layout retained overlay-positioned header/controls | Put split controls into normal layout flow |
| Cinematic Chapters and Museum Index | Absolute menu positioning could cover page links | Reserve space for menu controls; allow header wrapping |
| Editorial Rail | Page navigation missing on phones | Expose mobile page navigation |
| Swiss Sequence, Specimen Wall, Scroll Stack | Header/date/navigation layouts did not accommodate narrow screens | Stack or wrap the affected header layouts |
| Acclaim Portfolio | Hardcoded recognition claims implied unverified awards/publication | Remove fabricated recognition strip |
| Gallery Room proportions | Percent-based geometry incorrectly treated a 3:2 scene as square, adding empty bands | Calculate artwork dimensions in the room's actual coordinate proportions |
| Gallery Room wall placement | Large artwork overlapped the Warm Modern window and Quiet Bedroom doorway | Restrict artwork to available wall areas |
| Gallery Room frames | Frame shadow painted behind artwork instead of visibly above it | Add non-interactive frame overlay above image |
| Gallery Room missing metadata | Cover-only collection lacked image dimensions and used wrong fallback proportions | Learn actual dimensions on image load, scoped to that image source |

Kinetic layout measurements also skip unchanged state updates. An earlier update-depth console warning was observed during harness development; its precise cause was not conclusively established. The completed affected-family and final room runs captured no console errors. This is not a claim that the earlier warning's root cause was independently proven.

## Evidence and independent checks

`template-qa-evidence/final-summary.json` contains exact per-template counts. `final-results.json.gz` includes each measured case and the source evidence file. `scripts/template-qa/summarize.ts` rejects missing cases, unexpected case identities, and unresolved flags.

The primary sweep retained four pre-correction overflow findings. They are superseded by the complete affected-header-family retest, not erased. Acclaim and Gallery Room also received dedicated post-change retests. Four custom-block scenarios originally shared an evidence identifier; those were given unique identifiers and independently rerun across all templates before reconciliation.

- Node test suite: **881 passed, zero failed**.
- Seven rendering test files: **29 passed, zero failed**.
- Independent rendering-control verifier: **3,088 variants across 34 templates passed**.
- Settings schema/sanitizer/JSON round trips: **21,318 passed**. These verify save-format compatibility, not actual database persistence or authenticated API transactions.
- TypeScript: passed.
- Focused ESLint: passed.
- Diff whitespace check: passed.
- Production build using Webpack: passed compilation, TypeScript, and all 228 static pages. The default Turbopack build could not resolve dependencies through this isolated checkout's external `node_modules` symlink; that environment-specific build path remains unverified. No application configuration was changed to hide it.

Two room regressions failed before the geometry/placement correction and passed afterward. Further regressions cover doorway clearance, frame paint order, unknown dimensions, and switching from a measured image to a different image without retaining the prior proportions.

## Limits and remaining verification

- No live customer-account, authenticated builder save/reload, or deployment verification performed. Local rendering and serialized-settings checks must not be represented as those results.
- Browser engine coverage is the available local Chromium-based browser, not Safari/Firefox or physical devices.
- Automated checks detect page/text overflow, sibling navigation overlap, broken/distorted images, Scroll Stack image centering, and Gallery Room geometry. They do not prove every aesthetic relationship or absence of all arbitrary overlaps.
- No real contact forms, email messages, charges, uploads, or publication actions were submitted.

## Repeatable runs

1. Start the local app and open `/embed/template-qa` in the browser; run and download the evidence.
2. Use `?only=supplemental` for native defaults and additional edge cases; `?from=24&to=25&only=room-final` for all Gallery Room cases and combinations.
3. Use `?template=swiss-sequence&case=siteName-3` for individual reproductions. `/embed/template-qa/inspect` provides narrow-frame inspection.
4. Run `node --conditions react-server --import tsx scripts/template-qa/check-storage.ts` for settings schema checks.
5. Run `node --import tsx scripts/template-qa/summarize.ts` to reconcile the stored browser evidence.

## Prevention lessons

A percentage width/height ratio is not a pixel ratio when the containing image is not square. The former unit test asserted the wrong invariant; regressions now calculate rendered dimensions at multiple viewport widths. Also inspect artwork against room features: an overflow-free rectangle can still cover a window or doorway. Frames must be tested for actual paint order, not merely a style string's presence. Use distinct scenario identifiers and reconcile expected cases before reporting a sweep complete.
