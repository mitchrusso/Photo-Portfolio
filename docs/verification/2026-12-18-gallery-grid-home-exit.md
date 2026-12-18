# Gallery grid Home exit verification — 2026-12-18

## Request and contract

- Support report: `cmwmnr1uq0000x5uecz28qonf`.
- Owner decision: approved for implementation on 2026-11-30.
- Subscriber clarification: after `Gallery grid` opens the all-portfolios page, the visitor needs an obvious way to return to the photographer's Home page without choosing another portfolio.
- Affected path: public portfolio viewer → Gallery grid → workspace portfolio index → Home.
- Protected behavior: unpublished websites must not receive a dead Home link; custom-domain websites return to `/`; PhotoView-hosted websites return to their published `/site/<address>`; gallery visibility, protection, photo data, and ordering remain unchanged.

## Evidence

- Before the change, Hans-Dieter's live `https://photoview.io/portfolio/emo4photography` page rendered the portfolio index but no Home control.
- The individual photo viewer already exposed distinct `Home`, `Gallery grid`, and `Thumbnails` controls, so the missing link was isolated to the workspace portfolio index.
- The workspace portfolio profile now exposes its canonical workspace slug and website address to the server-rendered route.
- The portfolio index verifies that the associated website is published before rendering Home.
- The shared public-site navigation helper preserves PhotoView-hosted and custom-domain destinations.
- No persistence writer or subscriber data mutation was added.

## Verification matrix

| Scenario | Expected result | Verification |
|---|---|---|
| Published PhotoView-hosted website | Gallery grid shows Home linking to the published website | Regression source contract plus production check |
| Published custom-domain website | Home returns to `/` on the active custom host | Existing `getPublicWebsiteHomeHref` contract preserved |
| Unpublished website | No Home control is rendered | Route gates the control on `getPublishedWebsite` |
| Gallery grid and photo viewer | Viewer keeps Gallery grid/Thumbnails; index adds only the missing Home exit | Existing controls and focused regression passed |
| Protected and hidden content | No visibility, access, ordering, or photo data changes | Read-only route change; persistence writers untouched |

## Release checks

- `git diff --check`: passed.
- Complete test suite: 776 server tests plus 15 TSX/component tests passed (791 total).
- TypeScript: passed.
- Targeted ESLint: passed.
- Production build: passed, including all 204 generated pages.

## Deployment and subscriber completion

- Feature commit: `16f9bc77ce063e3eba709816a96e709637e4a49b`.
- Clean production deployment after removal of the one-time delivery endpoint: `dpl_9WsNDEsVF4smRxMQvU84VgKigJv8`.
- Live verification: `https://photoview.io/portfolio/emo4photography` returned HTTP 200 with Home linked to `/site/emo4photography`; that published website destination returned HTTP 200; production health returned `ok`.
- Cleanup verification: the scoped delivery endpoint returned HTTP 404 after the clean deployment.
- Support outbox: `cmxt174vu0000jcuezvfvfjws`, delivery key `feedback-feature-implemented:cmwmnr1uq0000x5uecz28qonf`.
- Gmail Sent verification: message/thread `1a2895fa6c3e2274` with provider status `gmail_sent_verified:1a2895fa6c3e2274`.
- The report remains open in `RESPONSE_ACCEPTED` only for the normal no-bounce pass; no duplicate subscriber message is due.

