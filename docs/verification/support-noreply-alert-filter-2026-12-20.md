# Support no-reply alert filter verification — 2026-12-20

- Incident: PhotoView support report `cmxwlsab2000007jql5k8wkvp`
- User-visible symptom: a Google Workspace password-reset alert sent by `google-workspace-alerts-noreply@google.com` to `support@photoview.io` was ingested as subscriber feedback and received an automatic PhotoView support acknowledgment.
- Exact message: Gmail message/thread `1a2963922fde0457`, subject `Alert: Admin password reset - support@profitstackingsecrets.com`, received 2026-12-21 01:30 UTC.
- Production baseline: `af230e1b07b348e505f8cf149a9c3fc3bde57bad` on `main`.
- Components: Gmail inbox listing and message reader, `syncSupportMailbox`, automated-message filter, durable mailbox receipts, support report creation, support acknowledgment outbox, Gmail sender/verifier, owner alerts, production worker, Vercel deployment.
- Protected state: subscriber cases and replies, sent history, the Google security alert, credentials/passwords, unrelated Gmail messages, billing, content, and the seven intentionally unapproved product-review records.
- External systems: support Gmail, Google Workspace alert sender, production Postgres, Vercel production.
- Root cause: the automated-sender pattern recognized `no-reply` and `donotreply` but not the common `noreply` spelling used by Google Workspace Alerts.

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | Google Workspace `noreply` sender and password-reset subject | automated-message filter | Production created report and sent acknowledgment; regression failed `false !== true` | `IGNORED_AUTOMATED`; no case or reply | Exact fixture passes | Code deployed; next real `noreply` receipt is needed for end-to-end worker proof | Gmail thread inspected | Unrelated support hashes unchanged | Deployed; live recurrence proof pending |
| Normal subscriber | `subscriber@example.com`, plugin question | automated-message filter | Existing support path | Not ignored | Exact control passes | Exact tested source deployed | N/A | N/A | Pass |
| Hyphenated automated sender | `no-reply@example.com` | automated-message filter | Already recognized | Ignored | Exact control passes | Exact tested source deployed | N/A | N/A | Pass |
| Compact automated sender | `donotreply@example.com` | automated-message filter | Already recognized | Ignored | Exact control passes | Exact tested source deployed | N/A | N/A | Pass |
| Bounce in existing thread | mailer-daemon/postmaster | bounce-before-ignore branch | Existing ordering | Record bounce, then receipt | Full support tests pass | Exact tested source deployed | N/A | N/A | Pass |
| Duplicate/retry | same Gmail message ID | durable receipt/case lookup | Existing idempotency | No duplicate report or reply | Full support tests pass | Exact tested source deployed | N/A | N/A | Pass |
| Legacy false-positive | report `cmxwlsab2000007jql5k8wkvp` | production support queue | `RECEIVED / ESCALATED` | Close without another email | N/A | `CLOSED / RESOLVED` | Existing acknowledgment retained as `DELIVERED`, no-bounce verified | Seven other unresolved records and 558 unrelated outbox rows retained with identical hashes | Pass |
| Production alias/cache | commit `a674f0d2ddd547e5a490a9d8e7950309a30577e5` | Vercel production | Previous deployment omitted `noreply` | Production serves fixed source | Clean committed source deployed | `dpl_2oG88nnGzRAfWrgWDtK4aD8DaNgo` READY; `photoview.io` and `www.photoview.io` aliases confirmed | Vercel inspect | Repository clean after deploy | Pass |

## Verification record

- Before regression: failed exactly on `google-workspace-alerts-noreply@google.com` (`false !== true`) while the normal subscriber control passed.
- Focused checks: 40 support tests pass, including the exact Google sender, normal subscriber, prior automated sender, bounce, duplicate, and closed-case controls.
- Full checks: 805 Node tests and 15 React tests pass; TypeScript passes; changed-file ESLint passes with zero warnings; full ESLint passes with four pre-existing unrelated warnings; the Webpack production build compiles, type-checks, and generates all 214 static pages. Turbopack was separately attempted and blocked by its local worker port restriction, so the supported migration-free Webpack build is the production-build evidence.
- Production data correction: the false case is `CLOSED / RESOLVED` with an audit note and no second email. The original mistaken acknowledgment remains auditable as `DELIVERED` with provider status `gmail_no_bounce_verified:1a2963d683d903bb`.
- Protected state: before/after hashes are identical for seven other unresolved reports (`5816e48bedc64e861a1eb4c5d7b9d2bd2a6463ce49da2f3347723ea71b5da0fc`) and 558 unrelated outbox rows (`ae55db456251be34f29ce17543adc5ffeedfd237b709e800ab1272a69bd0d43a`).
- Deployment and production proof: commit `a674f0d2ddd547e5a490a9d8e7950309a30577e5` was pushed to `origin/main` and deployed from the clean checkout. Vercel deployment `dpl_2oG88nnGzRAfWrgWDtK4aD8DaNgo` is `READY`, target `production`; Vercel inspection confirms `photoview.io`, `www.photoview.io`, and `*.photoview.io` point to it.
- Provider reconciliation: Gmail Sent and no-bounce verification recorded; no second customer or automated-recipient message queued.
- Protected-state reconciliation: local and production data checks pass; no additional support reply was queued by the correction or deployment.
- Completion classification: Correction implemented/deployed; first future live `noreply` mailbox intake verification remains pending because manufacturing another security alert or external email would create an unauthorized third-party side effect.
