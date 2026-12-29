# Support reply policy repair

Failure: CrowdGTM contact submission cmy93z0tk000108jvezxc83ll generated a holding reply to the PhotoView wrapper sender at 2:37 PM, before human/verified review.

Acceptance: Gmail and in-app questions/bugs/feedback persist and alert the owner without a generic promise email. Verified answers remain enabled. Feature suggestions remain review-gated. Unsent legacy acknowledgments cannot escape through the outbox retry worker. High-confidence promotional invitations are ignored with a durable mailbox receipt; legitimate support text and ongoing customer replies must remain actionable. Trusted contact envelopes resolve the actual reply-to sender, never arbitrary forwarded identities.

Protected: sent mail, provider receipts, customer content, owner decisions, existing queues, billing, credentials, unrelated worktree edits. No bulk closure of historical cases. No new outbound production test messages merely to prove the repair.

Verification plan: reproduce using isolated behavioral fixtures against current intake/outbox; test duplicate and concurrent intake, all case types, verified answer, legacy queued/stale/recovery acknowledgments, contact identity trust boundaries, promotion vs legitimate support. Run focused/full tests, lint, TypeScript and build. Deploy isolated commit on current main; verify production identity, worker behavior and durable queues. Use captured real submission as an isolated replay; no customer serves as the test harness. Live new intake verification must be distinguished from replay.

## Local evidence

Baseline: origin/main `2c4cb9e29c333754d1b5c20180068a4616ede295`; isolated worktree; no unrelated edits included. Pre-change actual-code fixtures failed for unanswered question and other intake types (one outbox row instead of zero); verified-answer control passed.

After change: 8 behavioral tests pass, covering duplicate/concurrent intake, both intake sources/all types, promotional sync and receipt replay, mixed/existing conversations, legacy pending/retry/expired-processing/recovery suppression, real delivery-code provider boundary for verified answers, and authenticated contact identity boundaries. Provider acceptance is simulated only; no production test emails sent.

Full TypeScript check and changed-file ESLint pass. Production webpack build completes. Node test suite: 864/865 pass; the sole existing failure is `tests/archive-storage.test.ts` rejecting `<details>` in unchanged `archive-overview.tsx` at baseline. Updated one obsolete support assertion that required the now-prohibited holding text. All 6 configured TSX test files pass separately (the npm chain stopped at the unrelated Archive failure).

Production before: deployment `dpl_9Yuk2p7BSthYoFdRkmuWaWHywS71`; 277 reports; 578 sent/delivered outbox records; active queue empty. Offending case remains CLOSED/RESOLVED with marketing disposition. Read-only snapshot /tmp/support-policy-before.json contains protected-state hashes. Production publication and postchecks pending; no claim of a live new-intake transaction yet.

Saved monitor policy also updated at `work/support-autopilot-runbook.md` in the dedicated monitor workspace. Other active sessions/devices are not retroactively changed.
