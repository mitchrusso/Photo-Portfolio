# Hans Intro paragraph-break verification — 2026-12-12

- Incident: `cmxknovyx000208jmnth505eh`
- User-visible symptom: line breaks entered in **My Website → Home page blocks → Intro text** collapse on the published site, unlike the About me biography.
- Affected account: Hans-Dieter Pujock (`hansdieterpujock@icloud.com`). No customer content or settings were modified during implementation or local verification.
- Baseline: production `main` included `7f1f95a`; the standard published Intro, Scroll Stack Intro, and Editorial Story Intro renderers omitted whitespace preservation while the About renderer already used it.
- Root cause: the shared editor correctly retained newline characters, but three public render paths used normal CSS whitespace collapsing.
- Protected state: website drafts, publications, portfolios, media, subscriptions, support delivery history, and all unrelated database rows must remain unchanged.

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | `Erster Absatz.\n\nZweiter Absatz.` | Standard Home Intro | Renderer lacked `whitespace-pre-wrap` | Two visible paragraphs | Behavioral render test passes | Hans-Dieter's real cinematic-home Intro is served with `whitespace-pre-wrap` and its saved newline characters | N/A | Published record unchanged | Pass |
| Alternate shared path | Same multiline text | Scroll Stack Intro | Renderer lacked `whitespace-pre-wrap` | Two visible paragraphs | Behavioral render test passes | Same deployed commit; behavioral coverage exercises the shared production component | N/A | No data writes | Pass |
| Alternate shared path | Same multiline text | Editorial Story Intro | Renderer lacked `whitespace-pre-wrap` | Two visible paragraphs | Behavioral render test passes | Same deployed commit; behavioral coverage exercises the shared production component | N/A | No data writes | Pass |
| Existing working path | Multiline About biography | Standard About page | Already used `whitespace-pre-wrap` | Behavior remains unchanged | Full suite passes | Production HTML continues to serve the About body with `whitespace-pre-wrap` | N/A | Published record unchanged | Pass |
| Repeat/refresh | Pure rendering of persisted text | All affected templates | No stateful action is involved | Repeat renders are identical | Deterministic server-render tests pass | Live HTML repeatedly served the same persisted Intro with whitespace preservation | N/A | No data writes | Pass |
| Malformed/markup text | Plain React text node | All affected templates | React escaped text before and after | Markup remains escaped | Existing caption/plain-text coverage plus unchanged text-node rendering | Deployment preserved the same React text-node boundary | N/A | No data writes | Pass |
| Production alias/cache | Published website through `photoview.io` and custom domains | Vercel production | Pending | Production class and line-break rendering match local | Build passes | Deployment `dpl_2wLmwt6r7k2ctnsmfXMnYLNZRY3H` READY; aliases include `photoview.io`, `*.photoview.io`, and `emo4photography.eu` | Vercel deployment and alias metadata | Published record unchanged | Pass |

## Local evidence

- Focused behavioral test: 12/12 passed, including standard, Scroll Stack, and Editorial Story published Intro output.
- Full post-rebase test suite: 720 core tests plus 7 TSX/UI tests passed.
- TypeScript: passed.
- ESLint on changed files: zero errors; one unrelated pre-existing `window.location.assign()` warning in `website-draft-preview.tsx`.
- Production Webpack build: passed, including 201 static pages. The first Turbopack attempt was blocked by its sandbox port helper; Webpack is the established production gate and completed successfully.
- `git diff --check`: passed.

## Deployment and production evidence

- Commit: `322fd6e` on `main`.
- Deployment: `dpl_2wLmwt6r7k2ctnsmfXMnYLNZRY3H`, READY production, existing `photo-portfolio` project.
- Vercel confirmed production aliases including `photoview.io`, `*.photoview.io`, `emo4photography.eu`, and the other existing customer domains.
- Read-only production database check identified Hans-Dieter's active `cinematic-home` website at `emo4photography.eu`; its published Intro is enabled, contains newline characters, and retained the same `publishedAt` timestamp (`2026-12-12T21:40:37.200Z`) before and after deployment.
- A read-only Vercel request to the live custom domain returned the real published Intro (`From the moment to the image.`) with `whitespace-pre-wrap`; the same response also showed the unchanged About body with whitespace preservation.
- No website draft, published settings, media, portfolio, subscription, or customer data was written during verification.

## Communication evidence

- The deterministic production outbox delivery key is `support-answer:cmxknovyx000208jmnth505eh:intro-paragraphs:322fd6e:v1`.
- PhotoView's production worker sent the final German fix notice from `support@photoview.io` and Gmail Sent verification recorded message `1a26b7c0d1ca2072` in the acknowledgment thread `1a26b2e91f75944c` at `2026-12-12T23:20:21.312Z`.
- A browser fallback raced that production retry and sent the same text again as message `1a26b7e0c034b7a1` in thread `1a26b7e0c31efc0d`. The duplicate is separately recorded in `SupportEmailOutbox` under delivery key `support-answer:cmxknovyx000208jmnth505eh:intro-paragraphs:browser-duplicate:1a26b7e0c034b7a1` for audit.
- The report is `FIXED` / `RESOLVED`, classified as `bug`, with the verified deployment and delivery evidence in its resolution note.

Current classification: **verified complete; deployment, live-account rendering, Gmail Sent delivery, and report finalization all passed**.
