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
| Reported Text block path | Existing section inspector open, then select `Text block` | Add custom block + reveal effect | Add handler leaves inspector open; reveal effect returns while it is open | Inspector closes, one block is added, its controls open and headline receives focus | Navigation/reveal orchestration regression passed; exact DOM reveal tests passed | Pending | Not applicable | No save/publish path invoked | Local pass / authenticated UI pending |
| Reported marker path | Custom section `Post-Production Software`, select `Open these controls` | Canvas hint + custom control reveal | In-flight lock causes silent return | Latest requested custom block opens even if another reveal was pending | Silent guard removed; repeated exact-target reveal passed | Pending | Not applicable | Existing block content unchanged in fixture | Local pass / authenticated UI pending |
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

## Remaining verification boundary

- Authenticated Text block/tour-marker interaction, deployment identity, production alias, and production verification remain pending.
- No commit, push, deployment, save, publish, or subscriber notification was performed.

Correction implemented; authenticated UI interaction, production deployment, and production verification remain pending.
