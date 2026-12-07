# Website preview Articles navigation verification — 2026-12-06

## Verification contract

- Reported path: a subscriber uses the Articles control in `/website-preview`, often alternating between Articles and Home before publishing.
- Reported outcome: eight sessions rage-clicked Articles, with as many as 73 rapid clicks, because the control appeared unresponsive or its result was unclear.
- Required outcome: selecting the Articles label opens the Articles page immediately; opening the optional list of article sub-pages is a separate, clearly labelled control.
- Baseline: `3ed9b22` on `main`, matching `origin/main` before this change.

## Affected components

- Subscriber website top navigation in `WebsiteDraftPreview`.
- Articles landing page and custom pages assigned beneath Articles.
- Draft preview and published subscriber websites, which share the navigation component.
- Hash/history state and scroll reset used by website page navigation.

## Protected state

- No website draft settings, page content, custom page assignments, Gallery, Portfolio, Library, subscriber, billing, or storage data may change.
- Opening Articles or its submenu must not call the publish endpoint.
- Existing published websites must keep their configured navigation labels and article/custom-page content.
- Home, footer navigation, and custom article sub-page navigation must continue to work.

## Pre-change evidence

- With one or more custom pages assigned beneath Articles, the top-navigation Articles label rendered as a native `<summary>` inside `<details>`.
- That label had no Articles-page navigation handler. Clicking it only opened or closed the submenu, while visually matching ordinary navigation links such as Home and About.
- Without assigned article sub-pages, Articles rendered as an ordinary link and opened the Articles page. The same label therefore had two different behaviors depending on hidden configuration.

## Scenario matrix

| Scenario | Exact state | Expected result | Pre-change | Post-change local | Production | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Reported path | Articles enabled with assigned article sub-pages | Articles label opens the Articles landing page | Label only toggled submenu | Direct Articles link activates the landing section and receives `aria-current="page"` | Pending | Local pass |
| Sub-page discovery | Articles has assigned custom pages | A separate labelled control opens the sub-page menu | Same Articles label performed only this action | Dedicated chevron control is labelled `Show Articles sub-pages` | Pending | Local pass |
| Rapid repeat | Articles label clicked repeatedly | Navigation remains on Articles without alternating menu state | Every click alternated the dropdown | 25 repeated selections remained on Articles and closed any open submenu | Pending | Local pass |
| Home round trip | Subscriber selects Articles, then Home, then Articles | Each page opens on the first selection | Articles could remain on Home while menu toggled | Behavioral regression confirms Articles → Home → Articles on the first selection | Pending | Local pass |
| Child article | Subscriber opens an assigned article sub-page | Selected custom page opens and submenu closes | Existing behavior | Existing ordered/hidden-page regression remains passing | Pending | Local pass |
| No sub-pages | Articles enabled without assigned custom pages | Articles remains a direct link | Existing behavior | Behavioral regression confirms direct Articles navigation with no dropdown | Pending | Local pass |
| Mobile target | Narrow viewport | Both navigation and menu controls have at least 44px tap height/width | Articles summary used text-sized target | Link and menu trigger use `min-h-11`; trigger also uses `min-w-11`; child choices use `min-h-11` | Pending | Local pass by rendered component inspection |
| Protected publish state | Any navigation action in preview | No publish request or draft mutation occurs | Navigation-only | Handlers update only local page state, hash, scroll, and the native dropdown | Pending | Local pass by regression/source inspection |

## External systems

- Browser hash/history and scroll position only.
- No database, storage, email, billing, authentication, queue, or third-party provider action is required.

## Automated verification

- Pre-change focused regression: 3 passed and 2 failed because no direct Articles link existed when sub-pages were assigned.
- Post-change focused regression: 7 passed, 0 failed.
- Complete repository suite: 674 passed, 0 failed (667 Node tests plus 7 TSX tests).
- TypeScript: passed with `npx tsc --noEmit`.
- Focused ESLint: 0 errors; one unrelated existing `window.location.assign()` warning remains at line 1914 of `WebsiteDraftPreview`. The repository-wide lint command also reports two unrelated pre-existing errors in the Adobe Bridge extension and public-gallery test.
- Production build: passed with Next.js 16.3.8 using the webpack builder; all 200 static pages generated. The default Turbopack build could not start its internal CSS worker because this execution environment blocks the worker from binding a port.
- Diff whitespace check: passed.

## Browser boundary

- The local `/website-preview` shell loaded, but its protected draft and Gallery APIs returned 401 because the local environment has neither `AUTH_SECRET` nor `DATABASE_URL` credentials. No production credential or subscriber session was copied into the local runtime.
- The exact interaction is covered by the component behavioral harness used for both draft-preview and published rendering code. Authenticated browser inspection of a saved draft remains pending.

## Remaining verification boundary

- Commit, push, deployment identity, authenticated production `/website-preview` inspection, and protected-state reconciliation remain pending at the time of this local verification record.

## Completion classification

Correction implemented; production deployment and authenticated production verification remain pending.
