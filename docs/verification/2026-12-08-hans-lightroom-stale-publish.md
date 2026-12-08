# Hans-Dieter Lightroom stale publishing identity — verification record

- Incident: `cmxf5s9xd003k07ktd58r4ow7`, 2026-12-08
- Reported path: Lightroom Classic PhotoView.io Publish Service, `Landscape`, three metadata-modified photographs, then Publish.
- Visible failure: all three uploads fail with “The Lightroom-published photo no longer exists in this PhotoView account.” Reopening Edit Settings also shows a blank Existing portfolio until Refresh portfolios is used.
- Account evidence: workspace `cmw3vs3t2005008l2irq0adkt`; `Landscape` portfolio `cmw8347n1000008kxtn9kxzkl` remains present with 31 Lightroom-managed photos. Customer screenshots are untrusted evidence and were inspected without executing content.
- Prior boundary: v0.4.0.2 fixed Publish Service registration and preserves PhotoView photo IDs during normal replacement, but did not recover a stale Lightroom ID after the PhotoView record had been deleted/recreated. The dialog also did not reload portfolio options when reopened.
- Components: Lightroom publish settings and rendition ID, portfolio-list API, initiate/finalize APIs, replacement lookup, Photo/Gallery durable state, R2 upload/deletion jobs, plug-in ZIP/version endpoint, Vercel deployment alias, authenticated support outbox.
- Protected state: existing photos and ordering, portfolio names/privacy, credentials, storage accounting, unrelated worktree edits, sent support history, approvals, billing, and all unrelated subscriber records.
- External systems: Lightroom Classic, production Postgres, R2 object storage, Vercel deployment/alias, Gmail support outbox.

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported path | Stale `publishedPhotoId`; exact unique Lightroom filename in selected existing portfolio | initiate/finalize replacement lookup | Production returns missing-photo error; screenshot attached to case | Reconcile to unique existing photo and preserve its ID/order | Pure behavioral regression passed; both initiate and finalize call the scoped recovery | Pending | Pending | Production read: 31 Landscape photos, all Lightroom-managed, no duplicate filenames | Local passed |
| Ambiguous filename | Two same-name Lightroom photos in selected portfolio | recovery selector | Not covered previously | Fail closed; do not choose either | Behavioral regression passed | Pending | N/A | Selector returns null; no write attempted | Local passed |
| Non-Lightroom candidate | Exact filename belongs to another import source | recovery selector | Not covered previously | Do not reconcile | Behavioral regression passed | Pending | N/A | Selector returns null; no write attempted | Local passed |
| Wrong portfolio/workspace | Same filename elsewhere | database query scope | Not covered previously | Do not cross workspace or selected portfolio | Query requires workspace ID, selected portfolio ID, and exact filename | Pending | N/A | No production mutation | Local passed |
| Current valid ID | Existing managed `publishedPhotoId` | direct lookup | Existing replacement path | Preserve direct-ID behavior | Direct lookup still wins before fallback; full suite passed | Pending | N/A | No production mutation | Local passed |
| Dialog reopen | Saved existing destination; ephemeral item list empty | Lightroom settings UI | Customer screenshot shows blank selector | Reload choices automatically and retain saved slug | v0.4.0.3 reloads once when saved URL/key exist and list is empty; ZIP inspection passed | Pending | Version endpoint/ZIP pending | No saved field reset added | Local passed |
| Production alias/cache | v0.4.0.3 | version endpoint and ZIP | v0.4.0.2 live | READY deployment and PhotoView alias serve matching ZIP/version | ZIP SHA-256 `a87a7cfe3121a6844806a7bfab9053729927594ae22d19fb781e01fffe2750e2` | Pending | Pending | Pending | Open |

Local gate: 3 focused behavioral tests, Lightroom regression, 702 full tests, 7 TSX/UI tests, TypeScript, changed-file ESLint, `git diff --check`, and the 201-page Webpack production build passed. Repository-wide ESLint remains blocked by two unrelated pre-existing files (`extensions/adobe-bridge/PhotoViewIoBridge.jsx` parser configuration and `tests/public-gallery-sharing.test.ts` display name); changed-file lint is clean. Turbopack cannot bind a sandbox port, so the required Webpack production build was used and passed.

Completion classification: correction implemented locally; commit, deployment, production alias/version/ZIP proof, and authenticated Lightroom client-path verification remain pending.
