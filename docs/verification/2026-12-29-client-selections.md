# Portfolio client selections — acceptance contract

Outcome: photographer enables client selections and optional per-photo private notes for a portfolio, shares through existing public/password/private-link flow, client identifies their review, selects/unselects photos, sees save feedback, and photographer reviews durable choices grouped by reviewer.

Defaults: off; distinguish untouched from explicitly not selected. No account required (self-entered name, not verified identity), subject to user clarification. Browser remembers reviewer; different browser/device starts a separate review. Existing gallery/group protection, secure share scope, hidden-photo rules, subscription boundaries remain enforced. No emails sent, payments, approval orders, or changed originals. Disabling review blocks new writes but retains past results.

Verification: persistence round trip, repeated saves, conflicting stale tabs, disabled feature/notes, wrong workspace/gallery/photo, private and expired links, parent/password locks, hidden photos, malformed/oversize input, network error/retry, desktop/mobile controls, photographer report. Check existing gallery Favorites remains separate browser-only feature. Marketing must describe only implemented/verified capabilities; no print sales/contracts/studio-management claim.

## Implementation and decisions
- User confirmed name once, no client account. A separate browser/device starts a separate self-identified review; names are not verified identities.
- Added optional selections/notes settings, protected visitor API, optimistic conflict protection, private reviewer cookie, persisted responses, owner report/filtering, and AI Help instructions.
- Added Client Proofs website template with light grid styling, short instructions, and optional contact page. Recommended settings hide unrelated built-in pages. Existing portfolio access and selection settings are never silently changed by choosing a template; builder shows setup instructions.
- Updated both relevant marketing FAQs, distinguishing saved client choices from local browser Favorites. No claims of contracts, billing, print orders, or verified reviewer identity.
- Schema migration adds nullable reviewer identity and decision, update timestamp, and compound uniqueness to existing ProofSelection. Existing records remain untouched.

## Checks performed
- Local PostgreSQL disposable fixture on port 55439; no production database or subscriber content changed.
- Nine real-database integration scenarios passed, including save/reload, concurrent stale edits, hidden/cross-portfolio denial, disabled settings with preserved history, parent/password restrictions, private-link scope, subscription/workspace disabling, malformed/origin rejection, two named reviewers with independent notes, and dashboard persistence round trip.
- Chrome desktop: entered test name, selected photo, saved private note, refreshed and reopened; choice and note still visible.
- In-app browser, narrow viewport: production build, second reviewer, explicit No selection, success feedback, readable stacked cards, no horizontal document overflow (measured content 312px / viewport 325px). This is browser responsiveness, not a physical-device test.
- Template rendering verification: 3,088 control variants across 34 templates passed.
- Production compilation (next build --webpack), TypeScript and focused lint passed.
- Main regression suite: 848/849 passed. Remaining failure is the unchanged Archive test asserting no <details> in archive-overview-cards.tsx; both test and component predate this work. No archive code changed here.
- Separately ran remaining JSX suite (normally skipped after main-suite failure): 19/19 passed.
- Updated viewer test harnesses to isolate the new child component; these tests do not substitute for the direct database/browser checks above.

## Publication and limits
- Not committed, pushed, migrated to production, or deployed. Local branch agent/portfolio-client-selections based on 7fbbf439.
- Full authenticated photographer UI and new template selection/publishing still require normal-account end-to-end verification before a live-ready claim. Owner data isolation and persistence were checked with real isolated DB service calls, not a fabricated live login.
- Production migration and live access checks remain release steps. No customer communications, charges, or privacy changes performed.
- Local preview: http://localhost:3116/g/client-review-preview/client-proofs (isolated sample data only).

## Completion notification extension
User approved an explicit finish-review action, dashboard notice, and photographer email. Acceptance: atomic completion + durable email queue; duplicate/concurrent finishes create one notice per owner; private comments excluded from email; photographer report shows completed/in-progress; unsaved notes block finish; submitted reviews cannot be silently edited by stale tabs. Use only local fixtures for notification tests; no real customer email sends. Existing worker handles delivery/retries, which must not be described as confirmed delivery merely from queue insertion.

### Completion implementation and evidence
- Added ProofReview completion records (also durable unread dashboard notifications). Completion and owner email-outbox rows commit in one transaction. A per-review transaction lock serializes edits and completion; unique completion/delivery keys prevent duplicate queue entries.
- Email goes only to workspace OWNER members, contains counts and a direct results link, and excludes private comments. Uses the existing SupportEmailOutbox worker/retry path, not immediate sending from a visitor request. A queued row is not evidence of email delivery.
- Explicit confirmation warns that submission locks this review. Unsaved note drafts block completion. Unanswered photos remain Not reviewed; completion does not convert them to No. Stale-tab edits after completion return a conflict. Partial-photo sharing links cannot finalize a whole portfolio.
- Added Client reviews dropdown in dashboard, unread list, direct portfolio results link, and workspace-scoped Mark read (retains all results). Owner results load when opened and show completion date or In progress; existing selected/not-selected/notes filters remain.
- Added AI Help instructions and submission-rate limiting (10 new completions per gallery/IP/hour; repeated completed reviews remain idempotent).
- Ten real-database integration tests passed, including concurrent completion, one pending email, email comments omitted, empty-review rejection, edit-after-completion rejection, notification cross-workspace isolation, marking read without deleting results, and independent completion statuses per reviewer.
- Browser local fixture: entered unsaved note → finish disabled → save note → confirmation → submit → completed status and read-only controls → reload → completed status retained.
- TypeScript and focused lint passed. Main regression suite remains 848/849 (same unchanged Archive assertion); remaining JSX suite passed 19/19.
- No real email sent. No production deployment/migration. Authenticated photographer notification UI and actual provider delivery remain pending live release verification.
- Final production build with completion extension passed (exit 0); compilation, type validation, and route generation completed against the isolated local database.

## Release follow-through
- Reassembled on latest main in agent/client-proofing-release, preserving support and storage repairs.
- Added shared desktop/mobile homepage proofing section and updated homepage comparison copy and both proofing FAQs.
- Corrected completion links from nonexistent settings=portfolio to settings=gallery and scroll to the selected portfolio's proofing controls.
- Latest isolated database integration: 11/11 passed. Final TypeScript, focused ESLint and 269 regression tests passed. Full production compilation and 3,088 template variants passed before the small deep-link correction; final deployment build will validate final code.
- Browser verified rendered local homepage proofing copy. Actual email provider delivery remains untested; no real customer test emails sent.
