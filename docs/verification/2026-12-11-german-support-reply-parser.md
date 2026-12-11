# German support reply parser verification

- Incident/report: `cmxi04q1f000008jsri84co0p`; inbound Gmail message `1a263e7ff6da65c5`
- User-visible failure: Hans-Dieter asked in German how PhotoView converts uploaded images for publication. The follow-up parser retained the quoted prior support message, matched its “contact support” footer to the `report-issue` recipe, and sent unrelated bug-reporting instructions.
- Production baseline: commit `601855d`; wrong delivered outbox `cmxin65jh000107l5jooz1gsb`, Gmail message `1a263ebf3920958b`.
- Root cause: `newestSupportReplyText` recognized English `On … wrote:` / `From:` boundaries but not Apple Mail's German `Am … schrieb …:` boundary.
- Affected flow: authenticated support Gmail intake -> mailbox reply parser -> verified help-recipe ranking -> deterministic support outbox -> Gmail delivery -> report lifecycle.
- Protected state: Hans-Dieter's prior JPEG XL repair, attachments, sent history, other subscriber cases, feature decisions, account data, billing, credentials, and unrelated outbox rows.
- External systems: support@photoview.io Gmail, production Postgres/outbox, scheduled support worker, Vercel production deployment.

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | German Apple Mail reply followed by `Am 11.12.2026 … schrieb …:` and quoted support footer | `newestSupportReplyText` -> automatic-answer matcher | Delivered unrelated `report-issue` recipe | Retain only Hans-Dieter's newest question; no generic recipe auto-answer | Pending | Pending | Pending | Correction must remain in the same support thread | Open |
| English reply | Existing `On … wrote:` boundary | shared parser | Existing regression passes | Preserve English behavior | Pending | Pending | N/A | No send | Open |
| German forwarded header | `Von:` or `-----Ursprüngliche Nachricht-----` | shared parser | Not recognized | Stop before quoted/forwarded history | Pending | Pending | N/A | No send | Open |
| Direct verified recipe | Newest reply genuinely asks a known help-recipe question | automatic-answer matcher | Existing verified recipe coverage | Continue producing the narrow verified answer | Pending | Pending | N/A | No send | Open |
| Subscriber correction | Same report/thread, deterministic key tied to `1a263e7ff6da65c5` | authenticated support outbox | Wrong answer is already DELIVERED | Send accurate German correction; verify Gmail Sent/DELIVERED; report ANSWERED/RESOLVED only after acceptance | Pending | Pending | Pending | No duplicate or unrelated recipient | Open |
| Production alias/cache | Correct reviewed commit | Vercel | Baseline `601855d` | READY deployment aliased to `photoview.io` | Pending | Pending | Pending | No unrelated production mutation | Open |

Completion classification: correction pending implementation, deployment, production verification, and verified subscriber delivery.
