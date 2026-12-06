# Privacy analytics consent verification — 2026-12-06

## Verification contract

- Reported surface: desktop Chrome, `/privacy-choices`, `Accept analytics`.
- Reported symptom: one visitor selected Accept analytics twice and stopped; the click did not visibly register strongly enough to communicate success.
- Baseline: `83b9db8e33343b8c22f144d1bb71246e7460c933` on `main`, with unrelated shared-worktree changes preserved.
- Protected state: authentication, subscriptions, account data, uploads, website content, billing, email, and unrelated browser storage must not change. Only the essential analytics-consent key and preference cookie may change.
- External systems: browser local storage and cookies; optional analytics loaders observe the existing consent event. No provider request is required to save the preference.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | No saved choice, select Accept analytics once | `/privacy-choices` | Small status line changes, but both buttons keep their original labels and styling | One click saves granted and shows an immediate, unmistakable accepted confirmation | Browser shows `Saved — Analytics accepted` and `Analytics accepted ✓` after one click | Production shows the same saved status and pressed accepted control | Browser storage/cookie only | No account/content write | Production pass |
| Repeat click | Granted already saved, select accepted control again | Choice controls | Button remains visually identical and actionable | Accepted state remains stable and duplicate clicks are idempotent | Behavioral regression passed | Pending | No duplicate external operation | Consent only | Local pass |
| Reject/change choice | Granted saved, select Reject optional tracking | Choice controls | Existing state update | Denied replaces granted and the rejected state is visibly confirmed | Behavioral regression passed | Pending | Browser storage/cookie only | Consent only | Local pass |
| Reload | Cookie and local storage contain granted or denied | Choice initialization | Controls read local storage only; cookie fallback is absent | Reload restores the durable choice from either local storage or cookie | Browser navigation restored accepted UI; cookie and local-storage regressions passed | Pending | Browser storage/cookie reconciliation | Consent only | Local pass |
| Blocked local storage | Local storage throws; cookie is writable/readable | Consent persistence | Manager can save cookie, but page controls cannot read it on reload | Cookie preserves and restores the choice | Cookie fallback regression passed | Pending | Essential preference cookie | Consent only | Local pass |
| Global Privacy Control | Browser GPC enabled | Choice controls | Accept is disabled and status reports rejected | Accept remains disabled; GPC explanation and rejected state remain clear | Behavioral regression passed | Pending | Browser signal only | No write | Local pass |
| Banner shared path | Consent banner Accept/Reject | Global consent manager | Uses the same persistence/event mechanism | Existing banner behavior remains compatible | Shared helper regression and full suite passed | Pending | Existing analytics loaders observe one consent event | Consent only | Local pass |

## Completion gate

- Focused behavioral regression: 5 passed.
- Full tests: 674 passed. TypeScript, repository lint, production build, and diff check passed.
- Public production browser verification: passed on `https://photoview.io/privacy-choices` from source commit `befd61b`.
- Protected-state reconciliation: local browser changed only the consent preference.

Correction deployed and verified in production. No subscriber/account/content state changed.
