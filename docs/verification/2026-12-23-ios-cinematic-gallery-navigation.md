# iOS cinematic gallery navigation verification — 2026-12-23

## Requested outcome

The PhotoView Galleries iOS app must present photographs rather than application chrome:

- galleries contain ordered portfolios;
- portfolios appear as a non-overlapping vertical or horizontal image list;
- labels and photo information are optional and off by default;
- opening a portfolio immediately presents its first photograph full-screen;
- full-screen photographs support swipe and visible previous/next controls;
- the first top-left back action returns to the portfolio and the next returns to the gallery;
- existing PhotoView access rules and subscriber content remain unchanged.

## Protected state

- The mobile API remains read-only.
- Existing flat `galleries` output remains in the response for older app builds.
- Only groups containing mobile-visible portfolios are returned.
- Published, private-link, and password-protected portfolio eligibility is unchanged.
- No portfolio, gallery, photograph, or subscriber record is mutated.

## Implementation evidence

- The mobile API now includes ordered portfolio groups alongside its backward-compatible flat portfolio list.
- The iOS model maps those groups and falls back to a single group when decoding an older cached response.
- The gallery screen uses separate vertical or horizontal stacks; it no longer uses the overlapping grid presentation.
- Gallery and portfolio names are hidden by default and can be enabled from Presentation settings.
- Titles and captions are hidden by default and can be enabled independently.
- Portfolio selection opens the first image automatically.
- The full-screen viewer uses aspect-fit rendering, swipe paging, visible left/right arrows, pinch/double-tap zoom, and a dedicated top-left return control.

## Verification performed

- TypeScript compile: passed.
- Focused mobile API and authentication tests: 10/10 passed.
- Native iPhone device build with signing disabled: passed.
- Native simulator unit tests: 5/5 passed.
- Vertical image-only simulator review: passed; no overlap and no default text.
- Horizontal labeled simulator review: passed; cards remain separated and scrollable.
- Regression assertions cover the Gallery → Portfolio → full-screen structure, automatic first-image presentation, visible arrows, legacy payload fallback, and label defaults.

## Release state

- App version: 1.0 (build 2).
- Production API deployment `dpl_4uTNtv2GGoZx7AHJfTSY9PV1nykp` reached READY and is aliased to `photoview.io`.
- The signed App Store archive passed local validation and App Store Connect package/private-API analysis.
- PhotoView Galleries 1.0 (build 2) uploaded successfully and entered TestFlight processing on 2026-12-23.
- Real-device acceptance remains pending until Apple finishes processing and the tester installs build 2.
