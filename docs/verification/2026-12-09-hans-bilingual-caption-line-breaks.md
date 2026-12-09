# Hans bilingual caption line-break verification

- Incident/report: `cmxf5s9xd003k07ktd58r4ow7`, follow-up Gmail message `1a25b61ee642abfe`
- Date: 2026-12-09
- Account/workspace: `hansdieterpujock@icloud.com`, `emo4photography`
- Exact symptom: the public Flora portfolio collapses the blank line between the German and English parts of a saved caption. HTML-like text is displayed as inert text and must remain non-executable.
- Real record: Flora photo `cmxg9grit000108jv9g31dfsh`; its caption contains two newline characters between the German and English paragraphs.
- Root cause: `PublicGalleryView` rendered the stored caption inside a normal paragraph without a whitespace-preservation class, so browser whitespace collapsing removed author-entered line breaks.
- Affected flow: Photo caption/import writer -> `Photo.caption` -> gallery serialization -> `getWebsitePhotoDisplayLabel` -> `PublicGalleryView` -> browser CSS.
- Adjacent flow: the same viewer is used inside website draft previews. Grid/card labels deliberately remain compact single-line summaries and are not the reported full-view caption surface.
- Protected state: all Hans portfolio photo titles, captions, file names, and sort orders. Before-change hash `dec7af30bcc88daf1ff72df1157ca511` across 125 photos.
- Forbidden effects: no photo/content edits, no privacy/status changes, no billing/auth changes, no duplicate support email.

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | German text + blank line + English text | Public Gallery viewer caption | Behavioral render test fails because `whitespace-pre-wrap` is absent | Blank line is visibly preserved | Behavioral render passes with `whitespace-pre-wrap` and two newlines | Pending | N/A | Pending | Local pass |
| Unsafe markup | Caption contains `<strong>study</strong>` | React caption rendering | Rendered as escaped text | Remains escaped, never executes | Render proves `&lt;strong&gt;` and no live `<strong>` element | Pending | N/A | Pending | Local pass |
| Alternate shared path | Website draft opens same Gallery viewer | Website draft preview -> `PublicGalleryView` | Existing draft-preview coverage passes | Same caption behavior, preview navigation unchanged | Full suite passes, including preview navigation and protected Gallery gate | Pending | N/A | Pending | Local pass |
| Alignment/size variants | left/center/right and small/medium/large | Caption class composition | Existing configured classes present | Whitespace preservation composes with all settings | Shared paragraph class retains configured alignment and size classes; regression suite passes | Pending | N/A | Pending | Local pass |
| Mobile/wrapping | Narrow viewport and long caption | Responsive paragraph | Normal wrap remains enabled | Newlines preserved without horizontal overflow | `whitespace-pre-wrap` preserves newlines and retains wrapping; no `whitespace-nowrap` added | Pending | N/A | Pending | Local pass |
| Production alias/cache | `https://photoview.io` | Vercel production alias | Current production collapses line breaks | Production markup includes preservation class and real Flora caption displays as two paragraphs | Pending | Pending | N/A | Pending | Open |

Local checks: focused regression passed; full suite passed (703 Node tests plus TSX suites); `npx tsc --noEmit` passed; changed-file ESLint passed; production Webpack build passed. The repository-wide lint command remains red because of unrelated pre-existing Adobe Bridge JSX parsing, one display-name error, and four warnings outside this change.

Completion classification: correction implemented locally; deployment, authenticated production verification, and protected-state reconciliation remain pending.
