# Question-specific support answers

## Failure and acceptance boundary
Lynnea described recurring Studio Split caption text after changing templates. The automatic matcher selected a Hero-media recipe and queued ANSWERED without checking the symptom, saved website or earlier repair. Earlier parser and holding-email fixes left this mechanism enabled. Receipt/delivery is not evidence that an answer covers the question.

Acceptance: no recipe-selected mail at new intake, existing-thread follow-up or escalation recovery; old queued recipe messages and plain-text bounce recoveries cannot send; delivery of already-sent recipe advice cannot close a case; incoming messages remain durable, deduplicated and owner-alerted; reviewed substantive responses still send; case closure continues to require an appropriate reviewed response and delivery verification.

## Changes
Removed all three automatic recipe producers. Help recipes remain research material. Outbox provenance guard supersedes pending/retry/expired-processing legacy recipe messages, clears their closure target and escalates an associated unresolved queued-response case to the support monitor with a concrete next action. Receipt reconciliation preserves sent history but ignores legacy recipe closure targets. Recurrence classification recognizes Lynnea's current complaint without reopening resolved/quoted history.

## Required support review
Read the entire latest customer message, attachments and thread. Enumerate every question, symptom, recurrence and desired outcome. Check the exact account/settings and prior repair. Match every response claim to evidence and record limits. Send a direct substantive answer or minimal necessary clarification through the authenticated support outbox; do not defer to Mitch for routine replies. Verify SENT/DELIVERED. Keep unresolved behavior open with owner and next action. Notify Mitch of an exact blocker promptly. Never substitute keyword-related advice for the requested answer.

## Validation
53 focused tests pass, including actual intake and mailbox-sync code exercised with Lynnea's message, strong topic-match questions, repeated messages, all legacy retry states and recovery provenance, old-message delivery reconciliation, and reviewed-send positive controls. These database/provider fixtures are isolated tests, not real customer sends. TypeScript, changed-file ESLint and production webpack build pass. Full Node suite: 857/872 pass; all 15 failures match the previously verified unchanged-main baseline (Archive source assertion, template import harness, Hero source assertions). All 28 configured UI tests pass separately. No test customer emails, credentials, customer site settings, billing or storage policies changed.

Monitor runbook and saved automation prompt also require per-question evidence coverage. Their verified scope is this PhotoView monitor, not every existing chat/device.

Publication and live worker evidence are recorded in the dedicated monitor workspace under work/support-answer-review-20261230/. Lynnea's corrected response was already Gmail SENT verified and her issue remains open pending outcome confirmation; this prevention patch does not claim her underlying behavior has been fixed.
