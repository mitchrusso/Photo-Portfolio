# Builder tour marker and Text block verification — 2026-12-06

## Verification contract

- Reported surface: `/dashboard`, My Website builder, highlighted custom section `1.Post-Production Software`, its `Open these controls` action, and the `Text block` add control.
- Reported symptom: three sessions repeatedly clicked each target, as many as 17 times on the marker and 13 times on Text block; an earlier visitor repeatedly chose `Open these controls` without completing setup.
- Baseline: `3ed9b22` on `main`, with unrelated uncommitted work preserved separately in the shared worktree.
- Root cause before change: adding a custom block sets a pending reveal while leaving any currently open section inspector open. The reveal effect explicitly refuses to run while that inspector is open, leaving the action lock engaged and the Text block control apparently dead. While that lock is engaged, `showWebsiteControl` silently discards custom-section `Open these controls` clicks. The current 1.5-second DOM retry window also provides no user-visible progress while controls render.

## Affected components

- Custom Text block creation/reuse.
- Custom Portfolio grid and email-signup creation, which share the reveal mechanism.
- Live Canvas custom-section edit hints and `Open these controls`.
- Custom-block details expansion, scrolling, highlighting, and exact field focus.

## Protected state and forbidden effects

- A repeated click during one in-flight action must not create duplicate blocks.
- Existing custom-block copy, visibility, order, portfolio selection, and email form code must not change.
- Loading or clicking a hint must not save or publish the website.
- Fixed templates that do not support custom blocks must not gain unsupported controls.
- No Gallery, Portfolio, Library, billing, email, or subscriber state may change.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported Text block path | Existing section inspector open, then select `Text block` | Add custom block + reveal effect | Add handler leaves inspector open; reveal effect returns while it is open | Inspector closes, one block is added, its controls open and headline receives focus | Navigation/reveal orchestration regression passed; exact DOM reveal tests passed | On `photoview.io`, one click created exactly one temporary block, changed the count from 0/12 to 1/12, opened Heading and Supporting text controls, and focused the Heading field | Live authenticated browser observation | Builder remained unsaved; temporary block discarded | Verified |
| Reported marker path | Custom section `Post-Production Software`, select `Open these controls` | Canvas hint + custom control reveal | In-flight lock causes silent return | Latest requested custom block opens even if another reveal was pending | Silent guard removed; repeated exact-target reveal passed | On a live custom Text block, selecting its canvas marker exposed `Open these controls`; one click dismissed the hint and left the exact Heading, Supporting text, and Move up controls visible | Live authenticated browser observation of the same custom-block marker path | No Save or publish action invoked | Verified |
| Repeat clicks | Rapid repeated Text block clicks before render | Action lock | Ref guard exists, but no progress copy | Exactly one block is created and button reports `Opening controls…` | Ref duplicate guard retained; progress copy regression passed | Pending | Not applicable | No duplicate durable record path added | Local pass / authenticated UI pending |
| Slow render | Custom block DOM appears after more than 1.5 seconds | Reveal retry | Retry gives up after 30 × 50 ms | Reveal remains eligible for five seconds, then releases lock cleanly | Retry window increased to 100 × 50 ms; delayed-DOM behavior test passed | Pending | Not applicable | Action lock releases through existing finish path | Local pass / authenticated UI pending |
| Exact custom target | Several custom blocks exist | `revealWebsiteCustomBlockControl` | Existing helper searches by `data-website-custom-block` | Requested block alone opens and exact headline/body field focuses | Headline, body, delayed render, and repeated-request tests passed | Pending | Not applicable | Non-target block remains closed in fixture | Local pass / production pending |
| Fixed template | Template capability excludes custom blocks | Home block menu | Add controls are withheld | Controls remain absent | Capability code unchanged; full suite/build passed | Pending | Not applicable | No template behavior changed | Local pass / production pending |

## External systems

- No external provider or durable API is involved.
- Changes remain in local unsaved website-builder state until the subscriber explicitly saves and publishes through existing flows.

## Local verification completed

- Focused custom-control and orchestration checks: 5 applicable tests passed within the 8-test combined focused run.
- Full regression suite: 665 tests passed, 0 failed.
- `npx tsc --noEmit`: passed.
- Focused ESLint across every touched implementation and test file: passed with 0 warnings/errors.
- Full repository lint remains blocked by pre-existing errors in `extensions/adobe-bridge/PhotoViewIoBridge.jsx` and `tests/public-gallery-sharing.test.ts`, plus unrelated existing warnings. None are in this repair's files.
- `npx next build --webpack`: passed after rerunning with network access for Google Fonts; 200 static pages generated.
- `git diff --check`: passed.
- Authenticated Chrome verification reached the local dashboard route but the page cannot render without a configured local `DATABASE_URL`; no production credentials were copied into the test environment.

## Production verification completed

- Repair commit `26deedd6ec1457897b47d489b7073d738f51df07` was pushed to `origin/main`.
- Authenticated Chrome opened the production website builder at `https://photoview.io/dashboard`.
- Selecting `Text block` once changed the custom-block count from 0/12 to 1/12 and immediately exposed the new block's Heading, Supporting text, Move up, Move down, and Remove controls.
- Selecting the new block in the Live Canvas displayed the edit hint with `Left menu · Home page blocks → Text block → Section controls` and an `Open these controls` button.
- Selecting `Open these controls` dismissed the hint and visibly opened the exact block controls; the Heading and Supporting text fields remained visible and the valid Move up action was enabled.
- The builder reported `Unsaved changes`; Save and Preview & publish were not selected. Closing the temporary tab discarded the test block, so no subscriber content changed.
- Vercel deployment metadata could not be read because the connected identity returned HTTP 403 for deployment listing. The repaired interaction was nevertheless observed directly on the canonical production site.

## Remaining verification boundary

- Provider-side deployment identity remains unavailable through the current Vercel connector permission.
- Durable Save persistence was intentionally not exercised because this interaction repair does not change persistence and saving would alter subscriber data.

Correction deployed and the reported authenticated production interactions are verified. No subscriber website was saved or published.
