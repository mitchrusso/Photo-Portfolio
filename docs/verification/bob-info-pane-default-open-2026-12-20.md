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
| Reported path | Info enabled + default open | Public portfolio viewer | Always starts collapsed | Starts open; visitor can hide/reopen | Behavioral regression passes | Pending | Pending | Unrelated viewer behavior passes | Local pass |
| Existing default | Info enabled + no stored preference | Public portfolio viewer | Starts collapsed | Remains collapsed | Existing viewer tests pass | Pending | N/A | Legacy portfolios remain collapsed | Local pass |
| Disabled pane | Info disabled + default-open true | Public portfolio viewer | No default exists | Pane and toggle remain absent | Behavioral regression passes | Pending | N/A | Location/notes remain hidden | Local pass |
| Owner persistence | Toggle default-open in Portfolio settings | Dashboard → gallery JSON settings → public reader | Setting does not exist | Boolean survives save/reload | Dashboard and persistence assertions pass | Pending | N/A | Existing settings preserved by JSON merge | Local pass |
| Bob backfill | Seven existing public portfolios, Info enabled | Production gallery settings | No default-open preference | Only `infoPaneDefaultOpen: true` is added | Pending | Pending | N/A | Pending | Open |
| Production alias/cache | Bob's public portfolio URL | Vercel production alias | Deployed viewer starts collapsed | Production serves verified commit and starts open | Pending | Pending | Pending | Pending | Open |
| Subscriber completion | Verified feature and Bob configuration | Authenticated PhotoView support outbox | Earlier answer said feature was unavailable | One completion reply, provider accepted and Gmail Sent verified | N/A | Pending | Pending | N/A | Open |

## Completion gate

1. Exact deployed path passes: local behavior passes; production pending.
2. Adjacent/default/disabled paths pass: 777-test suite, focused behavioral test, TypeScript, lint (0 errors), and webpack production build pass.
3. Provider delivery and protected-state reconciliation pass: pending.

Classification: implementation in progress.
