# Public marketing SEO remediation — December 19, 2026

Baseline: 5a2e9e68f7bb5b0cd35ae7bfd4435484ea37291d.

## Scope

- Correct inaccurate product descriptions for one public comparison article at the render boundary. The exact slug is scoped, and third-party comparison references remain unchanged.
- Redirect the retired /features URL to /solutions on the public apex host only; keep the original 404 behavior for subscriber/custom hosts and unaffiliated preview URLs.
- No database, migration, authentication, billing, subscriber content, gallery, storage, shared proxy or routing configuration changes.

## Verification

- Observed live comparison-copy discrepancy and obsolete marketing URL.
- Four targeted tests covering corrected copy, scope, idempotence and host-limited redirect.
- Full Node test suite: 780 passed. Equivalent direct TSX invocation: 15 passed; standard TSX CLI IPC denied by local sandbox. TypeScript no-emit check passed.
- Protected tracked paths unchanged against baseline.
- Local production build blocked by network inability to retrieve existing Google Fonts. Full independent preview and deployed path verification remain pending. Do not merge or deploy before successful build and required public-route and subscriber regression checks.

Private marketing analytics and internal audit notes are retained separately rather than published to the public repository.
