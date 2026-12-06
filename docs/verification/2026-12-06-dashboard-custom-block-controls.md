# Dashboard custom-block control verification — 2026-12-06

## Reported failure

- Route: `/dashboard`, website builder.
- The custom text block title `1.Post-Production Software` was rage-clicked in 3 sessions, with as many as 17 rapid clicks.
- The `Text block` add control was rage-clicked in 3 sessions, with as many as 13 rapid clicks.
- A visitor repeatedly clicked `Open these controls` without completing setup.

## Protected state

- Existing galleries, portfolios, photographs, website drafts, and published websites must remain unchanged.
- No save, publish, billing, storage, migration, or production-data write is part of this correction.
- Existing non-custom website section controls must retain their current editor behavior.

## Root cause

Custom-block edit hints switched the left sidebar and then made one DOM lookup after a fixed 100 ms delay. When React had not mounted the custom block controls by that instant, the lookup failed silently and the click did nothing. Adding a Text block created the block but did not open or focus its editor, so the result could appear unresponsive and repeated clicks could create multiple blocks.

## Correction

- Replaced the one-shot timer with a bounded, state-driven reveal request that retries while the sidebar renders.
- The exact requested custom block now opens, scrolls into view, highlights, and focuses its requested Heading or Supporting text field.
- Adding or reusing a Text block now immediately opens and focuses that block's Heading control.
- Custom-block add controls are disabled while the reveal handoff is pending, and an in-memory guard blocks rapid duplicate actions.
- New custom blocks receive collision-resistant IDs.

## Verification matrix

| Path | Evidence | Result |
| --- | --- | --- |
| Exact custom-block marker | Behavioral test opens only the requested block and focuses Heading | Pass |
| Supporting-text marker | Behavioral test focuses the requested body textarea | Pass |
| Delayed sidebar render | First lookup misses; later lookup succeeds | Pass |
| Existing edit-hint wiring | Regression suite verifies canvas markers, pending handoff, and CTA wiring | Pass |
| Full application regression | `npm test` | Pass: 632 Node tests and 7 TSX tests |
| Type safety | `npx tsc --noEmit` | Pass |
| Changed-file lint | ESLint on the five implementation/test files | Pass |
| Production compilation | `AUTH_URL=https://photoview.io NEXTAUTH_URL=https://photoview.io NEXT_PUBLIC_APP_URL=https://photoview.io npx next build --webpack` | Pass: 200 pages generated |
| Authenticated local browser | `/api/auth/dev-login` redirected to a credentials callback configuration error | Blocked by existing local authentication configuration; not treated as a product pass |
| Production browser | Not exercised because this correction has not been deployed | Pending |

## Safety conclusion

The correction changes only the client-side control-reveal interaction. It does not persist or publish subscriber content unless the subscriber later uses the existing Save or Publish actions. Automated regression and production-build evidence passed; deployment and authenticated production verification remain pending.
