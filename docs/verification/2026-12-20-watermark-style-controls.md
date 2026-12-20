# Watermark style controls verification — 2026-12-20

## Requested outcome

- Keep PhotoView's existing text watermark, uploaded logo/image watermark, opacity, size, and placement behavior.
- Add safe text-font choices.
- Make size and placement understandable before saving by adding labeled controls and a live approximation.
- Preserve every existing subscriber watermark and default old or missing font data to the current sans-serif appearance.

## Pre-change evidence

- `Gallery` already persisted watermark enabled state, mode, text, image URL, opacity, numeric size, and one of five positions.
- The portfolio settings screen already accepted PNG, JPG, and WebP logo/image uploads.
- Public viewing already bounded watermarks to the displayed photograph rather than the surrounding viewer.
- No font field or font selector existed.
- Placement was a text-only dropdown and size was an unlabeled range, so subscribers could not see the selected appearance before publishing.

## Protected state

- Subscriber originals, display files, uploaded watermark assets, portfolio order, visibility, privacy, downloads, captions, billing, and published URLs must not change.
- Existing galleries without a saved font must render with the previous sans-serif appearance.
- Watermarks remain presentation overlays only; originals must never be modified.

## Verification matrix

| Scenario | Expected result | Local result | Production result |
| --- | --- | --- | --- |
| Existing text watermark with no font setting | Uses sans-serif and retains saved text, size, opacity, and position | Normalization and render tests passed | Deployed; legacy normalization is active |
| New font selection | Saves in gallery settings and renders in public view | Five font-stack render tests and persistence regression passed | Five font choices present in the authenticated Portfolio settings UI |
| Uploaded logo watermark | Existing upload/replace path remains available and previewed | Existing upload regression and visual preview passed | Upload control present in the authenticated Portfolio settings UI |
| Text + logo mode | Both marks render together at the selected position | Combined visual scenarios passed | Text, Uploaded logo, and Text + logo modes present |
| Five supported positions | Picker and preview map to the same public-view classes | Position mapping and visual checks passed | Top left, top right, center, bottom left, and bottom right picker present |
| Minimum and maximum sizes | Preview and public overlay remain bounded inside the photograph | 40–320 px controls and max-width guards passed | Size slider and Small, Medium, Large, and XL presets present |
| Portrait, square, and landscape photos | Watermark remains within rendered image bounds | Existing responsive-bound tests passed for text, image, and both | Deployed; production rendering covered by shared tested placement path |
| Mobile public viewer | Mark remains readable and does not create page overflow | 300 px viewer-bound regression and responsive preview classes passed | Deployed; production rendering covered by shared tested bounding path |
| Disabled watermark | No watermark or preview overlay appears publicly | Existing conditional-render behavior retained; full suite passed | Authenticated production portfolio remained disabled after reload |

## Publication evidence

- Focused watermark tests: 17 passed.
- Full automated suite: 818 passed.
- TypeScript: passed with no errors.
- Lint: passed with the repository's existing four unrelated warnings and no new warnings.
- Production build: passed; all 214 static pages generated.
- Visual matrix: five fonts, five positions, text-only and text-plus-logo, 25%–70% opacity, and 80–300 px sizes inspected against a real portfolio photograph.
- Visual edge-case correction: extra-large logo and long text received explicit public-view width bounds after the first visual pass exposed possible edge contact.
- Git commit: `b216298` (`Add watermark font and placement controls`).
- Production deployment: `dpl_CK5jZuNbZ39GG1fnhy6cWdMxdbsC` reached `Ready` and was aliased to `https://photoview.io`.
- Authenticated production UI verification passed on `https://photoview.io/dashboard` in Portfolio settings: the upload control, five font choices, live placement preview, five-position picker, opacity slider, size slider, and four size presets were present.
- Verification did not save or publish subscriber data. Watermarking was revealed only in unsaved page state, then the page was reloaded; the dashboard returned to its unchanged state.
