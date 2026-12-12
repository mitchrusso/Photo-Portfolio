# Hans Intro paragraph-break verification — 2026-12-12

- Incident: `cmxknovyx000208jmnth505eh`
- User-visible symptom: line breaks entered in **My Website → Home page blocks → Intro text** collapse on the published site, unlike the About me biography.
- Affected account: Hans-Dieter Pujock (`hansdieterpujock@icloud.com`). No customer content or settings were modified during implementation or local verification.
- Baseline: production `main` included `7f1f95a`; the standard published Intro, Scroll Stack Intro, and Editorial Story Intro renderers omitted whitespace preservation while the About renderer already used it.
- Root cause: the shared editor correctly retained newline characters, but three public render paths used normal CSS whitespace collapsing.
- Protected state: website drafts, publications, portfolios, media, subscriptions, support delivery history, and all unrelated database rows must remain unchanged.

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | `Erster Absatz.\n\nZweiter Absatz.` | Standard Home Intro | Renderer lacked `whitespace-pre-wrap` | Two visible paragraphs | Behavioral render test passes | Pending | N/A | No data writes | Local pass |
| Alternate shared path | Same multiline text | Scroll Stack Intro | Renderer lacked `whitespace-pre-wrap` | Two visible paragraphs | Behavioral render test passes | Pending | N/A | No data writes | Local pass |
| Alternate shared path | Same multiline text | Editorial Story Intro | Renderer lacked `whitespace-pre-wrap` | Two visible paragraphs | Behavioral render test passes | Pending | N/A | No data writes | Local pass |
| Existing working path | Multiline About biography | Standard About page | Already used `whitespace-pre-wrap` | Behavior remains unchanged | Full suite passes | Pending | N/A | No data writes | Local pass |
| Repeat/refresh | Pure rendering of persisted text | All affected templates | No stateful action is involved | Repeat renders are identical | Deterministic server-render tests pass | Pending | N/A | No data writes | Local pass |
| Malformed/markup text | Plain React text node | All affected templates | React escaped text before and after | Markup remains escaped | Existing caption/plain-text coverage plus unchanged text-node rendering | Pending | N/A | No data writes | Justified by unchanged React escaping boundary |
| Production alias/cache | Published website through `photoview.io` | Vercel production | Pending | Production class and line-break rendering match local | Build passes | Pending | Pending deployment | Pending read-only verification | Open |

## Local evidence

- Focused behavioral test: 12/12 passed, including standard, Scroll Stack, and Editorial Story published Intro output.
- Full test suite: 716 core tests plus 7 TSX/UI tests passed.
- TypeScript: passed.
- ESLint on changed files: zero errors; one unrelated pre-existing `window.location.assign()` warning in `website-draft-preview.tsx`.
- Production Webpack build: passed, including 201 static pages. The first Turbopack attempt was blocked by its sandbox port helper; Webpack is the established production gate and completed successfully.
- `git diff --check`: passed.

## Remaining gate

Commit, push, deploy to the existing PhotoView Vercel project, confirm the production alias and source identity, verify the affected public Intro rendering through the normal production path or an authorized faithful test surface, re-check protected state, then send the final answer through the authenticated support outbox and verify Gmail Sent or provider delivery.

Current classification: **correction implemented; production deployment and authenticated/public-path verification remain pending**.
