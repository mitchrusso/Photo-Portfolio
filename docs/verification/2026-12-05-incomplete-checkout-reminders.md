# Incomplete checkout reminder verification

Date: 2026-12-05

## Intended change

Run a finite reminder sequence for legacy subscriber records whose subscription is still `INCOMPLETE` and has no Stripe customer or subscription. The existing hourly email automation job will send at most one due reminder per run, stop after three reminders, and stop immediately when checkout completes or the subscription status changes.

## Pre-change evidence matrix

| Requirement | Verification method | Expected result | Status |
| --- | --- | --- | --- |
| First reminder reaches legitimate incomplete checkouts | Production database delivery records plus provider receipt | Six current send-eligible recipients receive reminder 1 | Passed: six provider-accepted `SENT` records |
| Blocked identity is excluded | Unit test and production delivery query | Blocked address receives no reminder and has no delivery record | Passed: one blocked record excluded |
| Existing customers and past-due accounts are excluded | Unit/integration assertions and production delivery query | Only `INCOMPLETE` records without Stripe identifiers are eligible | Passed |
| Hourly reruns do not duplicate mail | Unit test plus repeated production automation run | A reminder stage has one idempotent delivery key | Passed: second live invocation remained at six deliveries |
| Sequence is paced | Unit tests at boundary times | Reminder 1 after 1 hour, reminder 2 three days after reminder 1, reminder 3 seven days after reminder 2 | Passed |
| Completion stops reminders | Unit/integration assertion | Any non-`INCOMPLETE` status or Stripe-linked record receives no further reminder | Passed |
| Suppressed and invalid recipients are excluded | Existing suppression checks plus regression test/source review | No suppressed or invalid address is sent | Passed: one suppressed record excluded |
| Current TinyEmail abandoned-checkout flow remains intact | Regression suite and source review | New pending checkout leads continue using the existing TinyEmail workflow | Passed |
| Subscriber data and billing remain unchanged | Production before/after comparison | No subscription, billing, workspace, gallery, portfolio, or website fields are mutated | Passed |
| Production deployment is healthy | Build, production deployment, live endpoint/automation evidence | Deployed build succeeds and automation completes without an incident | Passed: deployment Ready; live cron completed; temporary preflight incident resolved |

## Rollback

Remove `INCOMPLETE` from the email automation subscription query and remove the incomplete-checkout branch. Existing delivery records are audit records only and do not alter subscriber or billing state.

## Post-change evidence

- Commit `459bb55` deployed to production in 41 seconds and reached `Ready` status.
- The complete application test suite passed: 611 Node tests plus 2 story-caption tests.
- TypeScript completed with no errors. Changed files produced no ESLint errors; the repository-wide lint command still reports unrelated pre-existing errors in the Adobe Bridge JSX file and a public gallery test.
- Production contained eight legacy `INCOMPLETE` records: one blocked, one email-suppressed, and six send-eligible. None had Stripe customer or subscription identifiers.
- The production cron was invoked at `2026-12-05T16:01:15.944Z`. All six eligible reminder records changed to `SENT` with provider status `sent`.
- A second production cron invocation at `2026-12-05T16:01:59.482Z` left the count at exactly six reminder-1 deliveries, with zero reminder-2 or reminder-3 deliveries.
- The `email:resend:not-configured` incident caused only by the secret-withholding local preflight was resolved automatically by the successful live provider call.
