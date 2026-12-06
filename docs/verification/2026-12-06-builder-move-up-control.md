# Website builder Move up verification — 2026-12-06

## Verification contract

- Reported surface: `/dashboard`, My Website builder, Home page block and section editor `Move up` control.
- Reported symptom: two sessions repeatedly clicked `Move up` as many as eight times while arranging sections and previewing; a click could appear to do nothing.
- Baseline: `3ed9b22` on `main`, with unrelated uncommitted work preserved separately in the shared worktree.
- Root cause before change: the displayed Home page menu is filtered to blocks supported by the active template, but `moveWebsiteHomeBlockByOffset` chooses its adjacent target from the full normalized order. Hidden unsupported blocks can consume clicks without changing the visible order. The section editor also derives its disabled boundary from that full combined section order: the first standalone page can show an enabled Move up control because Home blocks precede it, although the reorder function correctly has no earlier page target. Custom-block buttons do not expose boundary-disabled states either.

## Affected components

- Home page block ordering in the website builder.
- The inline section editor's Move up/Move down controls.
- Custom Home page block Move up/Move down controls.
- Stored `homeBlockOrder` and the derived built-in `homeSectionOrder`.

## Protected state and forbidden effects

- Existing Gallery, Portfolio, Library, website content, visibility, template, page order, custom-page order, and published website state must not change merely by loading the builder.
- One click may change only the selected draft Home page block's position relative to the adjacent visible block.
- Repeated clicks at the first/last visible boundary must not mutate order.
- No automatic save, publish, email, billing, storage, authentication, or subscriber mutation is authorized.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | Visible custom block separated from the previous visible block by unsupported built-ins | Home block `Move up` | Offset target comes from `orderedWebsiteHomeBlockKeys`, not the filtered visible order | One click moves the block before the adjacent visible block | Behavioral target regression passed | On `photoview.io`, one click moved the temporary Text block from after All portfolios to directly before it | Live authenticated browser observation | Temporary block remained unsaved and was discarded by closing the verification tab | Verified |
| First visible boundary | First visible block with hidden blocks earlier in stored order | Move up button | Button can appear actionable from the full order | Move up is disabled and clicking cannot mutate state | Boundary regression passed; disabled state uses the same target resolver | Pending | Not applicable | No save/publish calls introduced | Local pass / production pending |
| Last visible boundary | Last visible block with hidden blocks later in stored order | Move down button | Custom controls are never boundary-disabled | Move down is disabled and clicking cannot mutate state | Boundary regression passed; custom control is now disabled | Pending | Not applicable | No save/publish calls introduced | Local pass / production pending |
| First standalone page boundary | `page:about` follows several `home:*` sections but is the first page section | Section editor `Move up` | Disabled state uses full combined section index while action filters to page sections | Move up is disabled because there is no earlier page target | Same-surface section regression passed | Pending | Not applicable | Page/home orders remain distinct | Local pass / production pending |
| Repeated action | Two valid upward moves followed by boundary clicks | Builder state update | Target can be based on a broader order than the UI | Each valid click advances exactly one visible position; boundary clicks are no-ops | Pure target behavior and boundary cases passed | One valid production Move up interaction changed exactly one visible position; automated boundary coverage passed | Live authenticated browser observation plus automated boundary tests | No durable mutation exercised | Verified for reported interaction; boundary behavior covered locally |
| Built-in-only flexible template | All supported built-ins visible | Builder order | Existing direct adjacency generally works | Existing one-step behavior remains unchanged | Full regression suite passed | Pending | Not applicable | Existing ordering tests passed | Local pass / production pending |
| Fixed-signature template | Reordering capability false | Home block menu/editor | Reorder UI is already withheld | No reorder controls appear; template composition stays fixed | Capability behavior unchanged; full suite/build passed | Pending | Not applicable | No template capability changes | Local pass / production pending |
| Preview/save | Reordered draft then Preview/Save | Existing draft persistence | Existing save path consumes `homeBlockOrder` | New order remains an unsaved draft until the subscriber saves; save persists through existing path | Save/publish code unchanged; authenticated local path unavailable without `DATABASE_URL` | Pending | Not applicable | 0 API/provider actions | Pending authenticated verification |

## External systems

- No external provider is involved.
- Durable persistence uses the existing website-draft save path; this repair does not alter its API or database schema.

## Local verification completed

- Focused Move up regressions: 3 passed.
- Full regression suite: 665 tests passed, 0 failed.
- `npx tsc --noEmit`: passed.
- Focused ESLint across every touched implementation and test file: passed with 0 warnings/errors.
- Full repository lint remains blocked by pre-existing errors in `extensions/adobe-bridge/PhotoViewIoBridge.jsx` and `tests/public-gallery-sharing.test.ts`, plus unrelated existing warnings. None are in this repair's files.
- `npx next build --webpack`: passed after rerunning with network access for Google Fonts; 200 static pages generated.
- `git diff --check`: passed.
- Authenticated Chrome verification reached the local dashboard route but the page cannot render without a configured local `DATABASE_URL`; no production credentials were copied into the test environment.

## Production verification completed

- Repair commit `26deedd6ec1457897b47d489b7073d738f51df07` was pushed to `origin/main`.
- Authenticated Chrome opened `https://photoview.io/dashboard`, entered the website builder, added one temporary Text block, and confirmed its initial visible order was after All portfolios.
- The live `Move up` control was enabled. One click changed the visible sequence from Featured work → All portfolios → Text block to Featured work → Text block → All portfolios.
- The builder continued to show `Unsaved changes`; Save and Preview & publish were not selected.
- The temporary verification tab was closed, discarding the unsaved test block. No subscriber website was saved or published.
- Vercel deployment metadata could not be read because the connected Vercel identity returned HTTP 403 for deployment listing. Live production behavior at the canonical `photoview.io` alias supplied the deployment-level evidence instead.

## Remaining verification boundary

- Durable Save persistence was intentionally not exercised because it would alter subscriber data; the repair does not modify the existing save API.
- Provider-side deployment identity remains unavailable through the current Vercel connector permission.

Correction deployed and the reported authenticated production interaction is verified. No subscriber website was saved or published.
