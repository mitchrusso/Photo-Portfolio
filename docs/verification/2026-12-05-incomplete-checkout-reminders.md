# Incomplete checkout reminder verification

Date: 2026-12-05

## Intended change

Run a finite reminder sequence for legacy subscriber records whose subscription is still `INCOMPLETE` and has no Stripe customer or subscription. The existing hourly email automation job will send at most one due reminder per run, stop after three reminders, and stop immediately when checkout completes or the subscription status changes.

## Pre-change evidence matrix

| Requirement | Verification method | Expected result | Status |
| --- | --- | --- | --- |
| First reminder reaches legitimate incomplete checkouts | Production database delivery records plus provider receipt | Seven current eligible recipients receive reminder 1 | Pending |
| Blocked identity is excluded | Unit test and production delivery query | Blocked address receives no reminder and has no delivery record | Pending |
| Existing customers and past-due accounts are excluded | Unit/integration assertions and production delivery query | Only `INCOMPLETE` records without Stripe identifiers are eligible | Pending |
| Hourly reruns do not duplicate mail | Unit test plus repeated production automation run | A reminder stage has one idempotent delivery key | Pending |
| Sequence is paced | Unit tests at boundary times | Reminder 1 after 1 hour, reminder 2 three days after reminder 1, reminder 3 seven days after reminder 2 | Pending |
| Completion stops reminders | Unit/integration assertion | Any non-`INCOMPLETE` status or Stripe-linked record receives no further reminder | Pending |
| Suppressed and invalid recipients are excluded | Existing suppression checks plus regression test/source review | No suppressed or invalid address is sent | Pending |
| Current TinyEmail abandoned-checkout flow remains intact | Regression suite and source review | New pending checkout leads continue using the existing TinyEmail workflow | Pending |
| Subscriber data and billing remain unchanged | Production before/after comparison | No subscription, billing, workspace, gallery, portfolio, or website fields are mutated | Pending |
| Production deployment is healthy | Build, production deployment, live endpoint/automation evidence | Deployed build succeeds and automation completes without an incident | Pending |

## Rollback

Remove `INCOMPLETE` from the email automation subscription query and remove the incomplete-checkout branch. Existing delivery records are audit records only and do not alter subscriber or billing state.

## Post-change evidence

To be completed after local verification, deployment, the first production run, and provider receipt checks.
