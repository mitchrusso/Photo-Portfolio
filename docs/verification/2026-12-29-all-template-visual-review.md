# Template image background visual review

## Outcome and scope
Reopened after the user correctly challenged the earlier all-template verification claim. Previous 3,088 render checks were automated checks, not 34 visual inspections.

Visually inspected local rendered overview screenshots for all 34 selectable templates in paired desktop (1280px) and mobile (390px) frames. Fixture used landscape, portrait, square diagnostic SVG, and panoramic images; no subscriber settings or content were changed. Screenshots were inspected in browser tool output. This covers the rendered overview, not every scroll position, photo transition, browser, or possible customer configuration.

## Findings and fixes
- Shared standard hero: overlay was tinting the unoccupied area around contained images. Tint now applies to media pixels only, including video. Light and dark strength settings preserved. Added text contrast support where white copy can extend into page margins.
- Shared standard filmstrip: removed gray backing and padding.
- Coral Panorama: removed gray contact-sheet and two-image viewer backing.
- Editorial Rail: removed contrasting white stage on cream page and gray thumbnail backing.
- Dark Filmstrip: removed thumbnail backing and padding; retained active selection borders.
- Studio Split: removed separate black stage backing and fixed mobile stage collapse by giving it explicit viewport height.
- Swiss Sequence, Object Stage, Specimen Wall: prior natural-aspect fix visually rechecked with mixed image shapes.

Gallery Room's illustrated room and explicitly selected framing options are intentional presentation controls and were retained. Page colors and normal spacing remain; image files were not converted or cropped.

## Visual coverage checklist
All overview pairs inspected:
blank-canvas, client-proofs, kinetic-headline, atelier-split, triptych-stage,
commercial-casebook, studio-split, swiss-sequence, object-stage, specimen-wall,
quiet-sequence, scroll-stack, acclaim-portfolio, cinematic-home, editorial-rail,
masonry-journal, dark-filmstrip, coral-panorama, editorial-story,
cinematic-chapters, museum-index, quiet-portfolio-index, split-hero, gallery-wall,
gallery-room, clean-grid, editorial-magazine, story-journal, travel-atlas,
panorama-scroll, museum-wall, portrait-card, gear-notebook, bold-color.

After changes, visually rechecked groups containing Studio Split/Swiss/Object,
Masonry/Dark Filmstrip/Coral, Blank/Client Proofs/Kinetic,
Editorial Story/Cinematic Chapters/Museum Index, and Acclaim/Cinematic Home/Editorial Rail.
Chrome disconnected; remaining affected-layout checks completed in the in-app browser.

## Reusable isolated fixture
`scripts/fixtures/template-visual-review.tsx` can temporarily be copied to
`src/app/embed/template-visual-review/page.tsx` for local review. Remove the route
before release. Uses existing embed framing policy; no security headers changed.

## Automated verification
- 9 focused natural-image and tint tests passed.
- 3,088 independent rendering-control variants across 34 templates passed.
- Focused ESLint: no errors; one pre-existing internal-navigation warning.
- Type check and publication result recorded after completion below.

## Limits
Not a complete interaction or cross-browser audit. No claim that every possible
layout setting has been visually tested. No subscriber draft published or changed.

TypeScript passed after removing generated route declarations for the deleted
local-only review route. Those declarations were the only initial type errors.
