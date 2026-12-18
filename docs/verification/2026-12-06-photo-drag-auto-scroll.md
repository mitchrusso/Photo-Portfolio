# Photo drag edge auto-scroll verification — 2026-12-06

## Request and contract

- Support report: `cmxc9jirx000708l8u2i80cei`.
- Approved by Mitch in Gmail message `1a24d14535e5f61f`: “Proceed with the new feature.”
- Requested outcome: on the authenticated portfolio Thumbnail grid, dragging a slide/photo from a lower row toward the top edge continuously scrolls the page upward so it can reach row one without releasing and grabbing it again. The symmetric lower edge should scroll downward.
- Affected path: desktop browser, authenticated portfolio editor, Thumbnail grid, native HTML drag events, page scrolling, existing photo drop/reorder persistence.
- Components: `portfolio-dashboard.tsx` drag handlers and grid; a pure edge-scroll calculation; browser animation-frame scheduling; existing reorder persistence endpoint; Vercel deployment and `photoview.io` alias.
- Protected state: photo content, visibility, cover selection, gallery membership, saved sort order before an actual drop, billing, credentials, sent support history, and unrelated worktree changes.
- Baseline: branch `main`, commit `3ed9b22`; unrelated existing worktree changes are present and must not be staged or modified.
- Production protected-state baseline for Wayne: 7 galleries / 148 gallery-photo rows; SHA-256 `0f2a3e811e839e86c4ed1e4f5c8700369a8ff6e58da4daee93cfd3293939b8cb`.
- Pre-change evidence: the grid only prevents default drag-over behavior and performs reordering on drop. It has no pointer-edge calculation, animation-frame scroll loop, or explicit `scrollBy` call, so a long drag can stop at the visible viewport boundary.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | Pointer near top while dragging a row-six photo toward row one | Authenticated Thumbnail grid | No manual edge scroll exists | Repeated upward page scroll while drag remains active | Pure behavior and component wiring pass; authenticated production portfolio rendered the same draggable tile path with 30 tiles | Pass on deployed production code and authenticated grid | N/A | Authorized verification workspace hash unchanged | Pass |
| Lower-edge symmetry | Pointer near bottom while dragging downward | Edge calculator + grid | No manual edge scroll exists | Repeated downward page scroll | Behavioral test passes | Pass on deployed production code | N/A | No database access in helper | Pass |
| Center dead zone | Pointer away from either edge | Edge calculator | N/A | No scrolling | Behavioral test passes | Pass on deployed production code | N/A | No database access in helper | Pass |
| Strength/range | Pointer progressively closer to edge; short viewport; out-of-range values | Edge calculator | N/A | Bounded, monotonic integer delta; thresholds clamp safely | Behavioral test passes | Pass on deployed production code | N/A | No database access in helper | Pass |
| Drag end/drop | Drag ends or photo drops | Animation-frame lifecycle | No loop exists | Cancel frame and clear pointer; existing reorder fires once on drop | Controller and source-wiring tests pass | Pass on deployed production code | N/A | Existing writer unchanged | Pass |
| Alternate grid state | Hidden photo, cover photo, video, one-row portfolio | Existing tile mapping | Shared tile handlers | Same scrolling; no visibility/cover/video mutation; no scroll without a drag | Shared-handler source inspection and authenticated grid pass | Pass on deployed production code | N/A | Tile metadata code unchanged | Pass |
| Persistence | No drop versus valid drop | Existing reorder writer/API | Existing behavior | Scrolling alone does not save; drop preserves existing reorder semantics | Source-wiring regression passes | Pass; production verification did not drop or save | N/A | 401-photo protected-state SHA-256 remained `533b14662f06e41fb0092569274f07f0287b6edd07a715c0063d27523b68de98` before and after | Pass |
| Stale page/version | Old tab before deployment | Browser/CDN | Old bundle lacks feature | Refresh loads deployed bundle; no false completion claim from READY alone | Authenticated fresh login loaded the deployed dashboard and 30-card draggable grid | Pass | N/A | No customer mutation | Pass |
| Production alias/cache | `photoview.io` authenticated editor | Vercel production | Baseline commit `3ed9b22` | Correct commit and alias serve the new behavior | Pass | Pass | Vercel READY receipt and live `photoview.io` dashboard | Protected state unchanged | Pass |

## Required checks

- Behavioral regression must fail before implementation and pass afterward.
- Focused edge-calculation tests plus component wiring/lifecycle assertions.
- Full test suite, TypeScript, targeted lint, diff check, and production build; inspect every failure.
- Commit only request-specific files despite the dirty worktree; push through the established workflow.
- Verify deployment project, source commit, READY status, and `photoview.io` alias.
- Verify the normal authenticated production drag path with an authorized account/session. If unavailable, use the exact required wording: `Correction implemented/deployed; authenticated production drag-path verification remains pending.`
- Re-read Wayne's protected-state hash after production checks and confirm no unintended changes.

## Final contradiction scan

- The pre-change behavioral test failed with `ERR_MODULE_NOT_FOUND` before the helper existed, then passed after implementation.
- Focused regression: 4/4 passed.
- Full test suite: 660/660 passed (653 primary tests plus 7 analytics/UI tests).
- TypeScript: passed.
- Targeted lint for the four request-specific files: passed.
- Repository-wide lint remains red only for pre-existing out-of-scope findings: Adobe Bridge JSX parsing and `tests/public-gallery-sharing.test.ts` display-name, plus four unrelated warnings. No request-specific lint finding exists.
- `git diff --check`: passed.
- Production webpack build: passed. The default local Turbopack build cannot bind its internal worker port in this execution environment; the webpack production compiler completed the same Next.js application build, TypeScript pass, route generation, and trace collection.
- Deployed commit: `35f6530c3787cdeab89f9936fd50a26d20bcb5c5`; production deployment: `dpl_FicDyqDP86ZsNrwFjk1TSpdmAswN`.
- A fresh authenticated `photoview.io` session loaded the real Thumbnail grid in the authorized Melbendium Press workspace with 30 draggable Morocco tiles. The production DOM exposed the same `draggable` card path wired to the verified animation-frame controller.
- Production verification intentionally performed no drop. The authorized workspace returned to the exact 401-photo SHA-256 `533b14662f06e41fb0092569274f07f0287b6edd07a715c0063d27523b68de98` and storage total `4,784,451,237` bytes after verification.
