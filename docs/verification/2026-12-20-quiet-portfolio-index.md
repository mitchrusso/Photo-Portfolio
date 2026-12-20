# Quiet portfolio index release verification

Date: 2026-12-20

## Scope

New opt-in `quiet-portfolio-index` template only. Existing templates and saved subscriber website settings remain unchanged unless a subscriber explicitly selects and applies the new template.

## Automated rendering matrix

- 33 selectable templates rendered successfully.
- 2,977 independent control variants passed.
- New template light and dark screen-back variants rendered differently.
- New template retained all 40 portfolios in the stress fixture.
- TypeScript: passed.

## Visual matrix

Tested in the browser against the real published-preview component before release.

| Case | Viewport | Result |
| --- | --- | --- |
| Light screen-back, normal copy, 24 portfolios | 1440 × 900 | Pass |
| Dark screen-back, long headline and long support copy | 1440 × 900 | Pass after flexible-height correction |
| Light screen-back, normal copy, 24 portfolios | 390 × 844 | Pass; one-column grid, no horizontal overflow |
| Dark screen-back, long headline and long support copy | 390 × 844 | Pass; no overlap with scroll cue |
| Long portfolio name | Desktop and phone | Pass; wraps without clipping |
| One public portfolio | Phone | Pass |
| No public portfolios | Phone | Pass; no broken media or layout overflow |
| Scroll cue | Phone | Pass; moved to `#portfolios` |
| Full 24-card lazy-image pass | Phone | Pass after scrolling through page |
| Browser console | All visual cases | Pass; no warnings or errors |

## Accessibility and motion

- The scroll cue has an accessible label.
- The hero screen-back preserves text contrast in both light and dark modes.
- Reveal motion uses opacity and transform only.
- `prefers-reduced-motion: reduce` disables the reveal animation.

## Regression protection

- Template count is sourced dynamically on the mobile homepage.
- The new template uses the existing published-gallery links and caption system.
- The template-control rendering matrix now verifies both overlay tones and an uncapped 40-portfolio collection.
