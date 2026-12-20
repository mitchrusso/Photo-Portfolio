# Bob Novak — Info pane open-by-default verification

- Request/report: `cmxtv3fnn000007jptgnsqzoi`, approved 2026-12-20
- Requested outcome: a portfolio owner can make the public Info pane start open while every visitor retains the ability to hide and reopen it.
- Affected account: Bob Novak / workspace `bob-novak-photography`.
- Baseline: production and `origin/main` at `e64ba24b48239634562cb67a8b3a77358ecea454`; Bob has seven public portfolios, each with `infoPaneEnabled: true`, and no saved default-open preference.
- Pre-change proof: `PublicGalleryView` initializes `isInfoOpen` to `false`, so the Info pane always starts collapsed. The new behavioral regression fails because `infoPaneDefaultOpen` is absent from the gallery model and viewer initialization.
- Protected state: photographs, ordering, captions, per-photo locations, covers, privacy, website templates, domains, billing, credentials, prior support messages, and unrelated workspaces must not change.
- External systems: production PostgreSQL, Vercel deployment/alias, public PhotoView pages, and Gmail/support outbox for the final subscriber notice.

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | Info enabled + default open | Public portfolio viewer | Always starts collapsed | Starts open; visitor can hide/reopen | Behavioral regression passes | `photoview.io/g/bob-novak-photography/landscapes` starts with Hide info and Leeds Point, NJ visible; live hide/reopen interaction passes | HTTP 200 from Vercel | Unrelated viewer behavior passes | Pass |
| Existing default | Info enabled + no stored preference | Public portfolio viewer | Starts collapsed | Remains collapsed | Existing viewer tests pass | Deployed with backward-compatible false fallback | N/A | Legacy portfolios remain collapsed | Pass |
| Disabled pane | Info disabled + default-open true | Public portfolio viewer | No default exists | Pane and toggle remain absent | Behavioral regression passes | Deployed from verified build | N/A | Location/notes remain hidden | Pass |
| Owner persistence | Toggle default-open in Portfolio settings | Dashboard → gallery JSON settings → public reader | Setting does not exist | Boolean survives save/reload | Dashboard and persistence assertions pass | Commit `fcf6474` deployed | Vercel deployment `dpl_66uRAuVAh8zSVnd98hw8y8LG9MJH` READY | Existing settings preserved by JSON merge | Pass |
| Bob backfill | Seven existing public portfolios, Info enabled | Production gallery settings | No default-open preference | Only `infoPaneDefaultOpen: true` is added | Scoped mutation guard passes | All seven known slugs read back true | Production PostgreSQL transaction accepted | Protected before/after hash identical: `fe148420b5b0f1fa7c58af5117c3f21b7569929a7ad16b6dc2c6ceb720856212` | Pass |
| Production alias/cache | Bob's public portfolio URL | Vercel production alias | Deployed viewer starts collapsed | Production serves verified commit and starts open | Webpack production build passes | Exact PhotoView URL serves default-open state | Vercel HTTP 200; dynamic no-cache response | Existing public navigation, photos, captions, and location pass | Pass |
| Subscriber completion | Verified feature and Bob configuration | Authenticated PhotoView support outbox | Earlier answer said feature was unavailable | One completion reply, provider accepted and Gmail Sent verified | N/A | Completion notice sent; report status `IMPLEMENTED` | Outbox `cmxw7zh6l0000ieuefwzu10g7`; `gmail_sent_verified:1a294dcb6dd346cd` | Existing Gmail thread retained | Pass |

## Completion gate

1. Exact deployed path passes: production starts open, hides, and reopens with the location restored.
2. Adjacent/default/disabled paths pass: 804-test suite, focused behavioral test, TypeScript, lint (0 errors), and webpack production build pass after rebasing the concurrent release.
3. Provider delivery and protected-state reconciliation pass: Gmail Sent verification succeeded; Bob's protected-state hashes are identical. The scheduled outbox reconciliation may later advance Sent to no-bounce Delivered without another customer message.

Classification: implemented, production verified, and subscriber notified.
