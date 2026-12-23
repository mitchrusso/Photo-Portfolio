# iOS login handoff verification — 2026-12-23

## Reported failure

- Surface: PhotoView Galleries installed from TestFlight on an iPhone.
- Exact path: enter an eligible subscriber email, open the secure email link, confirm the device connection.
- Failure: the browser displayed “This link is no longer available” instead of returning to the installed app.

## Production evidence before repair

- PhotoView production request logs recorded successful login requests at 16:09:19 and 16:10:29.
- The same one-time authorization path was then submitted more than once for each request: 16:09:39 and 16:09:42, followed by 16:10:48 and 16:10:56.
- Each first POST returned the app authorization result; each repeated POST reached a token that had already been consumed and therefore displayed the unavailable-link state.
- The prior success response was an immediate custom-scheme redirect. If iOS Mail's browser did not complete that redirect, there was no durable browser page from which to retry opening the app.

## Protected state

- No subscriber galleries, photos, videos, websites, privacy settings, billing, or browser sessions are changed by this repair.
- Login requests and exchange codes remain expiring, single-use credentials.
- Unknown-email behavior and account-enumeration protection remain unchanged.
- The app still receives only the short-lived exchange code and matching device state; credentials are not exposed to third-party pages or logs.

## Repair

- Added a client-side submission lock and visible progress state to prevent rapid duplicate confirmation taps.
- Replaced the fragile immediate custom-scheme redirect with a no-cache, no-index, click-to-open handoff page.
- The successful handoff page preserves the already-created exchange code, so the subscriber can tap “Open PhotoView Galleries” again without re-consuming the email token.
- Added restrictive browser security headers and HTML escaping for the custom-scheme callback.
- Kept stale, invalid, and consumed email links on the existing unavailable-link path.

## Scenario matrix

| Scenario | Expected result | Local evidence | Production evidence | Status |
| --- | --- | --- | --- | --- |
| Normal eligible-account login | One confirmation creates the exchange and presents “Open PhotoView Galleries” | Focused auth tests, TypeScript, lint, and production build pass | Deployment is Ready; exact eligible-account exchange awaits real-device confirmation | Deployed, device check pending |
| Rapid repeat tap | The confirmation control locks immediately and cannot submit twice in the same page | Component regression checks verify the synchronous ref lock and disabled state | Deployment is Ready | Deployed |
| iOS does not open the app on the first attempt | The successful browser page remains available and its app-opening button can be tapped again | Handoff response test verifies a durable HTTP 200 page containing the callback | Pending real-device check | Local pass |
| Authorization email reused after success | The email token remains single use and the original link cannot mint another exchange | Existing atomic-consumption regression checks pass | Deployment is Ready | Deployed |
| Malicious callback characters | Browser markup remains inert and the callback cannot inject HTML or script | Explicit attribute-escaping/XSS test passes | N/A | Pass |
| Existing subscriber content and billing | No mutation outside mobile login/session records | Code-path review; full repository suite passes | Deployment is Ready | Deployed |

## Verification results

- Focused mobile authentication tests: 9/9 passed.
- Full repository test suite: 815/815 core tests and 16/16 component tests passed.
- TypeScript: passed with no errors.
- Changed-file lint: passed with no warnings.
- Repository lint: no new errors; four pre-existing unrelated warnings remain.
- Production-equivalent Next.js webpack build: passed; 220 static pages generated.
- Turbopack build could not run in the restricted local environment because its helper process could not bind a local port; the webpack production build verified compilation, type checking, and route generation.
- Code commit: `8dad21e` (`Fix iOS secure login handoff`) pushed to `origin/main`.
- Production deployment: `dpl_7SrMVUkbDXyPd5ovAWANKPWHJWgm`, status `Ready`, aliased to `https://photoview.io`.
- Live authorization route: returned HTTP 200 with `no-store`, the expected security headers, and deployment ID `dpl_7SrMVUkbDXyPd5ovAWANKPWHJWgm`.

## Completion classification

The repair is deployed and the live authorization surface is verified. The exact TestFlight email-to-app handoff on a real iPhone remains pending and must pass before this incident is classified as complete.
