# Help and tours review — 2026-12-30

## Acceptance and scope
Subscribers should find accurate, numbered instructions from Ask AI How To, Take a Tour, Settings help, and /tutorials. Review the existing feature inventory and cover Archive upload/desktop/recovery/deletion, proofing setup/client submission/results, template compatibility and appearance, and Mobile Companion. Preserve customer files, saved settings, billing, messages, and production configuration. No customer transactions or messages are needed for documentation checks.

Baseline: e1429697 on agent/client-proofing-release. Local review; publication is not implied. Desktop installers and production behavior are not proved by source documentation.

## Initial findings
- Archive knowledge still describes desktop sync as planned and omits the explicit Select / Upload / Complete flow.
- Proofing recipe uses an obsolete label and omits separate client submission and photographer results tasks.
- No task-specific Archive, proofing, or Mobile Companion tours; Settings requests always fall back to the generic overview.
- Public Help Center has 11 lessons, primarily website building; most task recipes are unavailable as browsable help.
- Caption instructions reference a nonexistent Nothing choice; current UI uses three checkboxes.
- Acclaim help describes a removed recognition strip; Scroll Stack recipe treats a template as a display option.
- Mobile help omits direct-to-photo companion navigation and the saved-link selection caveat.

## Verification plan
Check task answers and tour classification with representative and ambiguous questions, all registered guide links and unique IDs, tour destinations, public tutorial rendering at desktop/mobile widths, and existing regression suite/type/lint. Use local read-only HTTP and browser checks. No production publication, desktop install, upload, deletion, email, or billing claims from these checks.

## Changes completed
- Added 11 shared workflow guides with prerequisites, numbered steps, and completion checks. The same content supplies AI task answers, knowledge entries, public tutorials, and six new tours.
- Help Center now includes 22 detailed lessons and a searchable, expandable library of 82 task recipes. Existing task coverage is retained; obsolete proofing, caption, watermark, template, Archive, and mobile instructions were corrected.
- Ask AI answers for the new workflows include a direct full-guide link. Specific Settings tour requests no longer always collapse into the generic Settings overview.
- Updated contextual Portfolio/Mobile/Archive help and desktop onboarding documentation. Subscriber Showcase guidance respects its disabled release flag.
- New workflow tutorials omit unrelated generic SEO introductions and source references. No invented product screenshots were added.

## Verification results
- Before changes, five representative new-workflow questions returned no matching recipe in the baseline recipe module. New matching/coverage tests pass.
- 896 Node tests passed, including 15 new help regression tests; 32 rendering tests passed.
- TypeScript, targeted ESLint, whitespace checks, and production webpack build passed. Build invoked directly, without deployment migrations.
- Read-only local HTTP check: all 22 tutorial URLs returned 200 and their expected titles.
- Local browser: help search for client comments, recipe expansion, and full-guide navigation verified. Actual Ask AI component returned the client-results steps and the correct full-guide link.
- Local tour fixture: proofing tour showed 13 steps; Next advanced to step 2 and Show me emitted Settings/gallery. This verifies the component callback, not navigation in a signed-in customer account.
- Mobile-width proofing-results guide visually checked; measured document width and scroll width both 375 pixels, without horizontal overflow. Viewport override reset afterwards.

## Availability and limits
- Current download UI advertises Mac beta (Apple silicon/Intel); Windows remains in validation. Help does not promise a released Windows installer.
- Desktop currently uses a connection code. Instructions describe the actual controls rather than claiming a browser sign-in flow that is not implemented here.
- Premier fee waiver checked in provisioning code. Other promotions/activation remain account/configuration dependent.
- This is a help-content and routing verification, not a fresh end-to-end test of every upload, recovery, client submission, installer, or template. No customer files/settings, billing, or email were changed.
- Changes remain local and uncommitted; not pushed or deployed. Development-only /embed/help-qa fixture returns notFound in production.
