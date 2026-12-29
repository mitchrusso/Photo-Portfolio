# Storage retention alert flood

## Contract
Stop per-object critical email bursts for explicit bucket-retention locks without disabling retention, losing queued deletions, deleting active assets, changing customer choices, or suppressing other storage failures. Protect incident history. Keep a warning visible until deletion can complete.

## Production evidence
Read-only production DB: 33 FAILED jobs for 11 photos in one workspace, all explicit bucket policy lock errors. Third attempt escalates each job to CRITICAL. Thirty-minute cooldown means hourly cleanup repeats each email. Metadata HEAD checks with available R2 credentials returned 403; primary versus backup lock location and expiry are not independently verified. No policy edits or forced deletes performed.

## Implementation
Explicit lock responses retry no more than once daily, including legacy jobs that exhausted the ten-attempt budget. Non-lock failures retain ordinary escalation. Claims compare updatedAt for concurrent workers. Provider stage (primary/backup) is persisted for new lock failures. No archive accounting is finalized before both deletion stages succeed. Locks are reported as deferred, not completed.

One warning per workspace replaces the per-object incidents; duplicate incidents close only after the consolidated warning was successfully persisted. Existing incident rows retained with explanation pointing to the replacement. Warning remains until queued locked jobs are gone. Database schema unchanged.

## Checks
Eight behavioral worker tests: 33 legacy jobs; daily wait; exhausted lock retries; primary and backup locks; real permission failures; concurrent claims; persistence failure preserving previous alerts. All pass. Typecheck passes. Full suite 856/857: known unrelated Archive controls assertion fails as on baseline. JSX suite run separately. Focused lint run.

## Live containment
Backed up 33 incident records to /tmp/photoview-retention-alerts-before.json (0600). Ran only reconciliation, not deletion worker: 33 deferred jobs, zero open storage-deletion-worker critical incidents, one open retention WARNING. No delete requests, policy modifications, customer email sends, or accounting writes. Production worker release and follow-up verification pending at time of this entry.
