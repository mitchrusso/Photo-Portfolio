# Registration testimonial overflow verification — 2026-12-20

## Reported failure

- Route: `/register`
- Surface: desktop Chrome registration page after the third approved testimonial was placed above the account form.
- Failure: the testimonial and form column expanded beyond the viewport, produced horizontal scrolling, and clipped the right side.
- Prior recurrence context: the testimonial placement was deployed successfully, but the original verification did not include width containment with the live long testimonial.

## Affected path

1. The registration page creates the two-column desktop grid.
2. `TestimonialCarousel` renders the third approved review as an inline collapsed row.
3. The row contains a non-wrapping excerpt and fixed action controls.
4. CSS grid items used their automatic minimum content width, allowing the right column to grow beyond the viewport.

## Protected state

- No testimonial content, ordering, approval state, or headshots changed.
- No registration submissions, subscriber records, billing state, credentials, or messages changed.
- Homepage testimonial ordering and disclosure behavior remain unchanged.

## Repair

- Changed both registration grid tracks to `minmax(0, ...)`.
- Added explicit `min-width: 0` containment to the grid children, form, inline testimonial wrapper, row, and button.
- Made the reviewer identity flexible and truncated only its secondary label at narrow widths.
- Kept the complete review available through the existing disclosure button.
- Added page-level horizontal overflow containment as a final guard.

## Scenario matrix

| Scenario | Expected result | Evidence |
| --- | --- | --- |
| Desktop with a long collapsed review | No horizontal scroll; testimonial, fields, and submit button remain inside the card | Local visual browser check |
| Narrow mobile viewport | `scrollWidth` equals `clientWidth`; review action and chevron remain visible | Local 400 px viewport check (`400 == 400`) |
| Long review expanded | Text wraps inside the bordered panel | Shared disclosure panel retains normal wrapping and bounded parent |
| Homepage two-review section | Same first two reviews and compact disclosure behavior | Shared component tests and build |
| Registration third review | Third approved review remains directly above Step 1 | Placement regression test |

## Publication evidence

- Automated regression suite: 808 tests passed.
- TypeScript: passed with no errors.
- Lint: passed with the repository's existing four unrelated warnings and no new warnings.
- Production build: passed with Next.js webpack build; all 209 static pages generated.
- Local browser checks: desktop card remained contained; 400 px mobile viewport reported `scrollWidth === clientWidth` and kept the review action visible.
- Production deployment and live-width verification: pending.
