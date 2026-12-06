# Returning-device session verification — 2026-12-06

## Verification contract

- Reported path: a returning subscriber opens `/login` on a device used for an earlier successful magic-link login.
- Reported outcome: repeat builders should skip the email-link round trip rather than falling out of a twelve-hour session.
- Requested approach: a longer-lived session or remembered device.
- Baseline: `4f07226` on `main`, matching `origin/main` before this change.

## Affected components

- Auth.js JWT and session lifetime in `src/auth.ts`.
- Protected-route validation in `src/proxy.ts`.
- Current subscriber/access revalidation in the Auth.js JWT callback.
- `/login` signed-in redirect and secure-link confirmation copy.
- Explicit dashboard logout.
- Safe dashboard return-path preservation through magic-link request, confirmation, and completed authentication.
- A prominent `Return to your builder` action on `/login` for a recognized private device.

## Protected state

- Subscriber identity, workspace, Gallery, Portfolio, Library, website, billing, storage, and upload state must not change.
- Magic links remain single-use and expire after 15 minutes.
- Blocked, removed, canceled, or reassigned identities must not retain access merely because the device has a session cookie.
- SuperAdmin MFA remains separately required and bound to the primary login session identifier.
- Logout must continue to remove the authenticated session.

## Pre-change evidence

- Auth.js used a JWT session with `maxAge: 12 * 60 * 60` (twelve hours).
- `/login` already redirects an authenticated subscriber to `/dashboard`, so the short cookie lifetime—not an extra login-page step—caused the repeat email-link flow.
- The JWT callback already re-reads current subscriber access on authenticated requests and returns `null` for a missing or mismatched account.

## Scenario matrix

| Scenario | Exact state | Expected result | Pre-change | Post-change local | Production | Status |
| --- | --- | --- | --- | --- | --- | --- |
| Reported path | Returning builder on the same private device after more than 12 hours | Existing session reaches `/dashboard` without email | Session expired | Auth.js session and JWT policy both use 30 days; `/login` retains its signed-in redirect | Commit `4ad9af6` deployed; authenticated cookie reuse not exercised | Deployed, auth proof pending |
| Lifetime boundary | Session created less than 30 days ago | Auth.js accepts the JWT subject to current-access validation | Limited to 12 hours | Policy test confirms 2,592,000-second lifetime | Exact commit passed both Vercel GitHub deployment checks | Deployed, auth proof pending |
| Expired device | Session older than 30 days | `/login` requires a fresh secure link | Expired after 12 hours | Auth.js receives the same 30-day maximum for JWT and session cookie | Exact commit deployed; no production clock-warp/session mutation performed | Deployed, auth proof pending |
| Explicit logout | Subscriber selects Log out | Session is removed and `/login` requires a link | Existing behavior | Regression confirms `signOut({ redirect: false })` remains in the dashboard logout path | Existing logout code shipped unchanged in `4ad9af6` | Pass by regression |
| Revoked account | Removed, blocked, or mismatched identity with an unexpired cookie | JWT callback returns `null`; access is denied | Existing revalidation | Regression confirms every returning JWT still calls `findLoginAccessByEmail` and rejects missing/mismatched identity | Existing access revalidation shipped unchanged in `4ad9af6` | Pass by regression |
| Shared device | Subscriber reads login guidance | UI advises logout on a shared computer | No session-duration guidance | Production build browser shows 30-day/private-device guidance on `/login` and `/login/confirm` | `https://photoview.io/login` and `/login/confirm` visibly serve the new guidance | Production pass |
| Mid-build return | Subscriber enters `/login?next=/dashboard?panel=website` | Recognized sessions return to the requested builder panel; a new magic-link round trip preserves the same safe destination | Signed-in redirect always discarded destination and used `/dashboard` | Local browser shows the `Return to your builder` action; safe-path regressions preserve dashboard destinations and reject external URLs | Recognized production Chrome session redirected directly to the Website builder; signed-out production view shows the return action | Production pass |
| Admin access | SuperAdmin has a longer primary session | MFA remains separately login-bound and required | Existing MFA | Four focused MFA regressions passed | Existing MFA enforcement shipped unchanged in `4ad9af6` | Pass by regression |

## External systems

- Auth.js signs and reads the first-party HTTP-only session cookie.
- The subscriber database remains the authority for current access on authenticated requests.
- No email is sent when a valid returning-device session is reused.

## Automated verification

- Focused authentication/session tests: 15 passed, 0 failed.
- Complete repository suite: 647 passed, 0 failed (640 Node tests plus 7 TSX tests).
- TypeScript: passed with `npx tsc --noEmit`.
- Focused ESLint for every changed implementation and test file: passed.
- Production build: passed with Next.js 16.3.8 and all 200 static pages generated.
- Browser inspection of the production build confirmed the new guidance on `/login` and `/login/confirm`.
- Follow-up verification: 2 return-path regressions passed; the complete repository suite now passes 674 tests, with TypeScript, repository lint, production build, and diff checks also passing.
- Repository-wide ESLint remains blocked by two unrelated pre-existing findings: the Adobe Bridge ExtendScript parser error and an anonymous test component in `tests/public-gallery-sharing.test.ts`.

## Remaining verification boundary

- Local authenticated cookie issuance was not exercised because the local production runtime has no `AUTH_SECRET` test credential. No production subscriber, email link, database record, or session cookie was created or modified for this check.
- An already-expired session cannot be revived; the subscriber completes one more secure-link login and the newly issued session receives the longer lifetime.

## Deployment evidence

- Source commit: `4ad9af6` (`Extend returning-device login sessions`) on `main` and `origin/main`.
- GitHub commit status: `Vercel – photo-portfolio` succeeded for this exact commit.
- Secondary connected Vercel project status: `Vercel – photoview-ron-private-link-fix` also succeeded for this exact commit.
- Production alias observation: `https://photoview.io/login` and `https://photoview.io/login/confirm` both displayed the new 30-day guidance.
- Forbidden effects: 0 emails sent, 0 subscriber records changed, 0 sessions created or revoked, 0 billing/storage/content changes.

## Completion classification

Correction deployed from the verified source commit. Authenticated production cookie issuance and reuse verification remain pending.

Follow-up builder-return correction deployed from `befd61b` and passed production UI verification. The protected browser check performed navigation only and sent no email.
