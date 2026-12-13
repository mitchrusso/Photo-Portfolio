# Feedback screenshot timeout verification matrix

## Support case

- Report: `cmxme71fe000508jmp2u4971d`
- Subscriber: Larry Odom (`lwodom@gmail.com`)
- Browser/path: Safari on macOS, authenticated dashboard feedback dialog
- Observed behavior: **Take screenshot** remained on **Taking screenshot…** and never completed.
- Attachment evidence: the submitted JPEG shows the Cinematic home website editor and a very wide logo rendered much smaller than the adjacent navigation.

## Jobs and boundaries

1. Screenshot bug: prevent optional image work or browser capture from leaving the feedback dialog permanently busy.
2. Logo question: explain the existing fixed header slot and recommend a compact near-square asset.
3. Logo sizing request: record it for product review; do not add a size control or custom CSS without approval.

## Pre-change evidence

- `inlineScreenshotImages()` awaited remote `fetch()`, blob conversion, and `HTMLImageElement.decode()` without a deadline.
- `captureScreenshot()` awaited animation frames and `html2canvas()` without an outer deadline.
- `capturing` clears only after those promises settle, so any stalled stage can leave the UI spinning indefinitely.
- The live website canvas uses a `40px × 40px` logo slot and preview/published rendering uses a `44px × 44px` slot. A `1400 × 439` wordmark therefore renders at roughly `44px × 14px` in the published slot.
- Larry's production website is `larry-odom-photography`, template `cinematic-home`, with `showSiteIdentity: true`, an empty site name, and logo media `cmxmdaj5q000108l5lv5j0oa3` in both draft and published settings.

## Protected state

- Larry's website draft and published settings, published timestamp, subdomain, logo media, and site name must remain unchanged.
- The support report, original attachment, acknowledgment delivery, and unrelated support records must remain intact.
- No new logo-sizing product behavior is authorized by this repair.

## Verification plan

- Add a deterministic behavioral test proving a never-settling promise is converted to a clear timeout error and a fast promise still resolves normally.
- Use the timeout guard around image fetch/blob/read/decode, animation-frame waits, the dynamic capture import, and `html2canvas()`.
- Confirm all cleanup remains in `finally` blocks and the subscriber sees an actionable error rather than an infinite spinner.
- Run the focused test, full test suite, TypeScript, lint, production build, and `git diff --check`.
- Commit and push through the established workflow, deploy, verify the production asset contains the guarded capture path, and re-read Larry's protected website state.
- Only after production verification, queue the final support reply with a deterministic report delivery key and confirm provider acceptance or Gmail Sent.

## Local verification result

- Focused behavioral regression: passed (2 tests).
- Full `npm test`: passed.
- `npx tsc --noEmit`: passed.
- `npm run lint`: passed with the unchanged repository baseline of four warnings in unrelated files.
- Strict `--max-warnings=0`: blocked only by those same pre-existing warnings; this change introduces no lint warning.
- Production webpack build: passed, including TypeScript, page-data collection, and all 201 static pages. Turbopack could not bind its local worker socket in the restricted execution environment, so the equivalent supported webpack builder was used.
- `git diff --check`: passed.
