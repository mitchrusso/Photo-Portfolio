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
- Production webpack build: passed after rebasing over the concurrent homepage changes, including TypeScript, page-data collection, and all 203 static pages. Turbopack could not bind its local worker socket in the restricted execution environment, so the equivalent supported webpack builder was used.
- `git diff --check`: passed.

## Production and delivery result

- Commit `9d68172` was pushed to `origin/main` after a clean rebase over the concurrent homepage work.
- Vercel deployment `dpl_9r2nRVZroeHKYQ1eL6n8TsS9jyhq` reached `READY`; its production aliases include `photoview.io`, `www.photoview.io`, `*.photoview.io`, and the existing customer domains.
- Larry's protected draft/published website state was re-read after deployment and remained unchanged: logo media `cmxmdaj5q000108l5lv5j0oa3`, empty site name, `cinematic-home`, `showSiteIdentity=true`, and `publishedAt=2026-12-14T02:47:15.498Z`.
- Final outbox `cmxmgpi7z0000p0ue9e7rs44o`, delivery key `support-answer:cmxme71fe000508jmp2u4971d:logo-sizing-and-screenshot-timeout:9d68172:v1`, was sent by the OIDC-authenticated production support worker after a stale local credential failed before send.
- Gmail Sent verification recorded message `1a271b2b4fc796c1` in thread `1a271707a325002f` at `2026-12-13T23:17:46.657Z`.
- Report `cmxme71fe000508jmp2u4971d` was then guardedly finalized to `FIXED` / `RESOLVED`; no newer inbound message existed and no support outbox item remained active or awaiting confirmation.
