# Registration shortening verification — 2026-12-06

## Requested outcome

Reduce `/register` to exactly First name and Email. Use PhotoView's existing passwordless authentication: the submit action emails a secure, one-time setup link, and the remaining identity, plan, billing, coupon, and agreement fields appear only after that link opens the authenticated dashboard.

## Pre-change reproduction

- `/register` rendered the complete three-stage signup flow, including mailbox-code verification, use-case selection, plan and billing choices, coupon entry, and legal agreements.
- An intermediate version shortened the public form to Email and Password, but PhotoView already uses secure email links rather than subscriber passwords.
- Source evidence: the pre-change `src/app/register/page.tsx`, `src/app/api/trial/register/route.ts`, and the prior local Chrome review.

## Protected state

- Existing users, workspaces, subscriptions, Galleries, Portfolios, websites, and uploaded media.
- Existing magic-link login, administrator MFA, blocked identities, and support access.
- Stripe Checkout remains the only path that starts a standard paid trial.
- Invitations, coupons, referrals, campaign attribution, registration alerts, and abandoned-checkout tracking.
- Subscriber License, Terms, Privacy, and acceptable-use acceptance remain required before activation.
- A provisional identity must not receive a workspace, portfolio, storage, subscription, or billing entitlement.

## Verification matrix

| Scenario | Expected result | Local evidence | Production evidence | Status |
| --- | --- | --- | --- | --- |
| Reported path | `/register` shows exactly First name and Email. | React rendering regression and Chrome accessibility tree show two inputs. | Not deployed in this turn. | Local pass |
| Submit handoff | A pending setup identity is saved and a one-time magic link is requested. | Route regression, typecheck, build, and code inspection pass. | Real provider send intentionally not performed. | Local pass; provider pending |
| Repeat action | A pending identity is updated and receives a fresh link rather than a duplicate account. | Pending-record branch and regression inspection pass. | Not deployed. | Local pass |
| Concurrent action | A unique-email race re-reads and reuses only a pending identity; a completed account returns 409. | P2002 branch and completed-account regression pass. | Not deployed. | Local pass |
| Existing subscriber | Signup cannot overwrite or duplicate a completed account. | 409 branch and regression pass. | Not deployed. | Local pass |
| Magic-link confirmation | The one-time link authenticates the same email and opens `/dashboard`. | Existing magic-login tests remain green; setup session is email-bound. | Real provider/cookie flow not exercised in production. | Regression pass |
| Dashboard setup | First name is retained; last name, plan, billing, coupon, and agreements remain. | Typecheck, lint, tests, and build pass. | Not deployed. | Local pass |
| Trial activation | An authenticated setup session can complete registration without a second email code. | Session email/status check and regression pass. | Not deployed. | Local pass |
| Standard paid trial | No workspace or trial starts before signed Stripe Checkout fulfillment. | Existing webhook/pending-checkout regression remains green. | No checkout performed. | Regression pass |
| Invitation/coupon | Existing recipient binding, code validation, and activation remain intact. | Existing one-time-code and coupon regressions remain green. | No invitation redeemed. | Regression pass |
| Protected state | Existing subscriber content and billing remain untouched. | No data migration was run and no form was submitted; schema change only adds nullable setup JSON. | No production write. | Pass |

## Results

- `/register` now renders only First name and Email.
- Submit stores or refreshes a `PENDING` registration setup record and requests PhotoView's existing 15-minute, single-use magic-login link.
- No account password is collected or stored.
- The magic link proves mailbox ownership; the authenticated dashboard no longer asks for a redundant six-digit registration code.
- Dashboard setup retains the captured first name and collects last name, plan, billing cadence, coupon or invitation code, marketing choice, and all required agreements.
- Provisional sessions receive a synthetic setup-only workspace identifier and no subscriber entitlement.
- Completed accounts are never overwritten; sequential retries reuse only pending records, and a unique-email race is handled explicitly.
- Paid trials still wait for signed Stripe Checkout fulfillment before provisioning subscriber access.

## Verification evidence

- Focused account, email-verification, abandoned-checkout, and UI regressions: passed.
- `npm test`: 629 Node tests and 7 TSX tests passed.
- `npx tsc --noEmit`: passed.
- ESLint on all changed TypeScript/TSX files with `--max-warnings=0`: passed.
- `git diff --check`: passed.
- `AUTH_URL=https://photoview.io NEXTAUTH_URL=https://photoview.io NEXT_PUBLIC_APP_URL=https://photoview.io npx next build --webpack`: passed; 200 static pages generated and the account, registration, login, and dashboard routes were present.
- Chrome review at `http://127.0.0.1:3000/register`: visibly confirmed First name and Email as the only inputs, with “Email my secure setup link.”
- No database migration, email send, Stripe Checkout, commit, push, deployment, or production mutation was performed in this turn.

## Completion classification

Correction implemented; production deployment, real email-provider delivery, magic-link click-through, and authenticated dashboard completion remain pending.
