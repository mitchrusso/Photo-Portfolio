# Admin account-switch verification — 2026-12-07

## Reported failure

- Route: `/admin?tab=coupons`
- Browser state: a remembered PhotoView session for a non-admin identity
- Observed result: PhotoView redirected to `/account`, showed no subscriber workspace, and offered no way to enter the administrator email.
- Separate registration change: the first-name-and-email trial form does not participate in authenticated admin routing and was not changed by this repair.

## Protected state

- No user, workspace, subscription, billing, coupon, MFA, email-provider, or credential records were changed.
- Existing subscriber login and dashboard return paths remain supported.
- External and malformed return URLs continue to resolve to `/dashboard` or `/login` rather than leaving PhotoView.

## Direct and adversarial evidence

- Pre-change regression: `tests/admin-account-switch.test.ts` failed because the account-switch routing helpers did not exist.
- Post-change focused tests: 6 passed across admin account switching and login return paths.
- Full suite: 685 core tests and 7 UI/conversion tests passed.
- TypeScript: passed.
- Focused ESLint: passed with no errors; the pre-existing internal-navigation warning remains on the hard reload used after Auth.js logout.
- Production webpack build: passed and generated all application routes.
- Adversarial cases covered: external URL, protocol-relative URL, backslash path confusion, direct `/admin`, admin query string, admin subpage, remembered wrong identity, and expired/no session.

## Production evidence

- Commits: `ddd9a7a` and `4522627` on `main`.
- `https://photoview.io/admin?tab=coupons` returned HTTP 307 to `/login?next=%2Fadmin%3Ftab%3Dcoupons&reason=admin-required` after deployment.
- The deployed login page rendered “Sign in with the PhotoView administrator email,” “Subscriber email,” and “Send secure login link.”

## Remaining verification

- An authenticated production click of “Switch account and enter email” using the owner’s remembered non-admin browser session was not performed because it would mutate the owner’s live session. The deployed behavior is covered by the regression suite, TypeScript, build, and the unauthenticated production route, but this final session-specific interaction remains pending.
