# Scroll Stack alignment review — 2026-12-29

## Outcome and scope
Fix the uneven photo surround in Scroll Stack and review portfolio presentation across the template catalog. No subscriber settings, photographs, drafts, or published website configuration were changed.

## Changes
- Full-image Scroll Stack cards use the photograph's natural proportions instead of a fixed 16:9 or 4:3 container. No side bars or hover enlargement in this mode.
- Natural-height cards scroll normally, avoiding sticky overlap that can hide tall portrait photographs. Cropped mode retains its stacking effect and centers the cover independently of the hero alignment.
- Constrain long headings in shared story layouts, Dark Filmstrip, and standard previews so narrow columns wrap rather than clip.
- Default card captions inherit the page text color instead of forcing white on light backgrounds.

## Checks
- 19 focused rendering/navigation tests passed.
- 3,088 independent rendering-control variants across all 34 templates passed. These are rendered-markup checks, not 3,088 browser screenshots.
- All 34 templates reviewed in desktop/mobile overview groups using local landscape, portrait, square, and panorama fixtures. Overview inspection does not cover every scroll position or possible user configuration.
- Final Scroll Stack browser measurements at desktop/mobile: image and media container have zero horizontal/vertical offset. Landscape, portrait, and square retain their natural proportions. Cards are non-sticky in full-image mode.
- Final overflow measurements: Dark Filmstrip desktop heading 210px client/scroll width; Cinematic Chapters mobile 253px; Bold Color mobile 315px. No horizontal text overflow in those tested cases.
- Opened all ten gallery URLs linked from Mitch's current preview: Egypt, Maine and MA, Sloss Furnaces, Tupper Lake, Alabama Hills & Trona Pinnacles, Brazil, Myanmar, Moab Night Sky, Lofoten Norway, Greenland. Inspected loaded cover photographs; centered contain display. This is cover/page verification, not every image in every subscriber account.
- ESLint: zero errors, one existing internal-navigation warning in website-draft-preview.tsx.
- Temporary visual-review app route removed after inspection; no test route intended for release.

## Publication
Approved for commit and push by Mitch. Production galleries were read-only checks of existing behavior. Deployment status must be verified separately after the push.

TypeScript validation passed. Before publishing, origin/main contained one newer storage-cleanup fix (523fba50); it touches no files in this layout change and is preserved.
