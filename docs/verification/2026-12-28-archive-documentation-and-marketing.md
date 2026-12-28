# Archive documentation, AI help, and marketing verification — 2026-12-28

## Verification contract

- Requested outcome: fully document the PhotoView Archive workflow, make that workflow answerable through Ask AI How To, and add a concise public website section explaining browser upload, continuous Desktop Folder Sync, and the Mac download.
- Exact surfaces: `/tutorials`, `/tutorials/archive-and-restore-original-files`, Ask AI How To on Dashboard → Settings → Archive, and the desktop/mobile PhotoView homepage.
- Current production baseline: commit `9cd8818b`, production alias `https://photoview.io`, signed/notarized Mac desktop release 0.1.0 available for Apple silicon and Intel.
- Components that consume the facts: `src/data/product-tutorials.ts`, `src/lib/ai-help-knowledge.ts`, `src/lib/ai-help-recipes.ts`, dashboard contextual questions, homepage desktop layout, homepage mobile layout, sitemap tutorial enumeration, and tutorial structured data.
- Protected state: subscriber files, Archive inventory, pairing credentials, uploads, restores, deletion state, billing, trials, and published subscriber websites must not change. This work is documentation and presentation only.
- External systems: production alias/CDN, authenticated Archive download route, private R2 release objects, and OpenAI-backed help fallback. No provider mutation is authorized by this request.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Complete workflow | Subscriber wants browser upload, automatic sync, inventory, restore, and deletion guidance | Help Center tutorial | No Archive tutorial exists | One ordered, accurate tutorial covers the complete workflow | 8 ordered steps, checklist, workflow diagram, accurate opening, and PhotoView-specific references verified by focused tests and rendered page | Not published | N/A | No subscriber writes; static documentation only | Pass locally |
| Browser upload question | “How do I upload files to Archive?” | Ask AI How To | One generic Archive recipe | Exact browser workflow and 2 GB limit | Exact recipe `archive-browser-upload` selected and answer asserted | Not published | N/A | No writes | Pass locally |
| Desktop sync question | “How do I automatically sync a folder?” | Ask AI How To | Knowledge says app is in development | Mac beta download, pairing, approved folders, one-way behavior, 5 GB limit | Exact recipe `archive-desktop-sync` selected; desktop behavior reconfirmed by 16 client tests | Not published | Signed/notarized release facts preserved | No writes | Pass locally |
| Restore question | “Does restore remove my archived original?” | Ask AI How To | Generic answer only | State that restore downloads/copies and keeps Archive unchanged | Exact recipe `archive-restore` selected and answer asserted | Not published | N/A | No writes | Pass locally |
| Deletion question | “When does deleted space become available?” | Ask AI How To | Detail exists but is not task-specific | Explain 30-day counting and verified permanent deletion | Exact recipe `archive-delete-recover` selected and answer asserted | Not published | N/A | No writes | Pass locally |
| Public desktop | Desktop homepage visitor | Homepage | Archive appears only in feature/comparison copy | Small section explains manual vs automatic paths and subscriber download | Rendered at desktop width; both workflow cards and both CTAs visible with no clipping | Not published | Archive CTA targets authenticated settings/download screen | No writes | Pass locally |
| Public mobile | 375 px homepage visitor | Mobile homepage | No Archive workflow section | Compact readable section with the same facts and CTA | Responsive viewport rendered; `scrollWidth === clientWidth`, both cards and CTAs visible | Not published | N/A | No writes | Pass locally |
| Unsupported platform | Windows visitor | Marketing/help | Windows app is not released | Copy says Mac beta is available and Windows is still being validated | Public component and AI knowledge withhold Windows download; assertion passes | Not published | No Windows download shown | No writes | Pass locally |
| Stale/cached page | Existing production alias | CDN/production | Prior wording may be cached | Production source and rendered UI agree after deployment | Local production build and server render agree | Not published | Preview/production identity pending publication | No writes | Pending publication |

## Completion evidence

- Focused Archive tests: 6 passed, 0 failed.
- Full web suite: 842 TypeScript tests plus 22 TSX tests passed, 0 failed.
- Desktop Folder Sync: 16 tests passed, including source preservation, changed-file versioning, pause/resume, retry, restart, and recovery.
- TypeScript: `npx tsc --noEmit` passed.
- Scoped lint for all changed source and test files: passed with zero warnings.
- Repository-wide lint remains blocked by one unchanged `require()` rule violation in `desktop/photoview-archive/src/preload.cjs` and four unchanged warnings outside this change.
- Production compilation: `npx next build --webpack` passed. Turbopack could not bind its internal worker port in the managed test environment; webpack verified the production graph successfully.
- Rendered local desktop page: Archive section visibly contained browser upload, Mac Desktop Folder Sync, one-way behavior, file limits, Windows status, download CTA, and tutorial CTA.
- Rendered local mobile page: no horizontal overflow; the same facts and CTAs remained visible and stacked.
- Rendered tutorial: product-specific Archive opening and product-specific references replaced the generic publishing-workflow introduction found during visual QA.
- Protected state: no subscriber files, Archive rows, pairings, upload jobs, restore jobs, deletion state, billing records, or published subscriber sites were changed.
