# Magic-login support reply continuity — 2026-12-27

## Incident

A subscriber's confirmation that a secure login link worked arrived as a reply
to the standalone magic-login email. Gmail placed that reply in the magic-login
thread, not the original support thread. The support monitor therefore created
a duplicate feedback case and sent a generic acknowledgment.

## Root cause and correction

The monitor previously correlated customer replies only by the Gmail thread ID
stored on a support report. It now recognizes PhotoView magic-login subjects,
verifies that the Gmail thread belongs to a delivered PhotoView `magic_login`
attempt for the same hashed recipient, and finds the recent authentication
support case through its `support_auth_` outbox record. The reply is appended to
that case before new-case creation is considered.

The accidental duplicate case `cmy68tvrr000007jtrb9uo6g6` was closed without
deleting its audit trail. Its customer confirmation was merged into the
original case `cmy5ujgx5000c07l3kmrqtfck`.

## Verification

- Customer confirmation received: the newest secure login link worked.
- Final closure response: Gmail SENT verified as message
  `1a2b90942364dbce` from `support@photoview.io`.
- Original case: `ANSWERED` / `RESOLVED`.
- Duplicate case: `CLOSED` / `RESOLVED`.
- Regression: replies to verified magic-login Gmail threads retain the recent
  authentication support case and benign confirmations do not create a new
  acknowledgment case.
- Automated tests: 820 Node tests and 16 React tests passed.
- TypeScript and production compilation: passed with the webpack builder. The
  default local Turbopack builder could not start its sandboxed CSS worker, so
  deployment verification remains the authoritative Turbopack check.
