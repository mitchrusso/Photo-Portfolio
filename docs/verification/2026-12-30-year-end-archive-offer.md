# Year-end subscriber update and Archive waiver

Authorized: send approved letter December 31, 2026 at 10:00 America/New_York; reconcile PhotoView Stripe and mailing list; include complimentary subscriptions; waive $19.97 setup for 30 days.

Acceptance: audience deduplicated and reconciled with billing plus complimentary grants, suppressions preserved; fee-free activation visible in Settings > Archive and persists without a Stripe charge; expires January 30, 2027 at 10:00 ET; campaign provider confirms scheduled time and audience, no immediate send.

Protected: no subscription, billing, user content, existing marketing consent, other products' lists/campaigns, or prior paid Archive records changed. Local pending desktop instruction changes excluded from website release.

Current evidence: Stripe PhotoView acct_1TqCOkImE3Hc3rQZ transaction export saved (108 payment rows). Database 111 subscriptions (58 ACTIVE,39 CANCELED,8 INCOMPLETE,5 TRIALING,1 PAST_DUE), one lifetime complimentary account; 15 global suppressions. Stripe session expired before subscription export; reauthentication needed. TinyEmail existing session available. No campaign created/scheduled/sent yet.

Checks planned: promo start/end/existing-account cutoff, paid/waived idempotence, inactive/deleted denial, no checkout for eligible free activation; focused and full tests/build; deployed UI; scheduled campaign receipt.

Dec 30 reconciliation: 108 Stripe rows, 97 TinyEmail customers (90 subscribed/7 unsubscribed), 111 application subscriptions. 56 active paid subscriptions match successful unrefunded Stripe transactions; one lifetime complimentary account; one developer excluded. Three of 57 active/complimentary owners have application delivery suppressions (one is the complimentary account); preserved all three. Final prepared audience: 54 existing subscribed contacts, no additional consent inferred. Historical lists remain unchanged.

Local implementation: eligible existing accounts can activate a permanent waiver through Settings > Archive until Jan 30, 2027 10am ET; no Stripe checkout is created. Existing paid and waived provisioning stays unchanged on retries. Four focused tests pass, including actual route and waiver execution against isolated persistence (not a real payment/provider transaction). Typecheck and webpack build pass. Full suite: 862 pass / 15 baseline failures (the same pre-existing failures recorded before this task), not a clean full-suite pass.

Pending: production publication/UI verification, TinyEmail import and campaign scheduling. Browser automation blocked by another extension UI during audience creation; no audience import or campaign send occurred. Prepared CSV saved privately outside repo. Campaign must not be called scheduled without provider confirmation.
