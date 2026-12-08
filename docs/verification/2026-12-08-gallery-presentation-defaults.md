# Gallery presentation defaults verification contract

## Requested outcome

- A subscriber can define presentation defaults at the Gallery level instead of repeating compatible settings in every Portfolio.
- Saving defaults alone must not disturb customized existing Portfolios.
- The subscriber can explicitly apply the defaults to existing Portfolios.
- A Gallery-wide undo restores the Portfolio settings that existed before the bulk application.
- An individual Portfolio can either reset to the Gallery defaults or restore its own pre-application settings.
- Website templates, photographs, ordering, covers, privacy, downloads, watermarks, SEO, billing, and unrelated Galleries must not change.

## Components in scope

- `PortfolioGroup` and the default Gallery record on `Workspace` store the defaults.
- Portfolio settings JSON records inheritance mode and a reversible pre-application snapshot.
- Gallery presentation API validates membership and mutates only the compatible presentation fields.
- Dashboard Gallery controls expose defaults, explicit bulk application, and undo.
- Portfolio controls expose inheritance/custom status, reset, and individual restore.
- Portfolio persistence continues to provide the effective settings to public viewers and website templates.

## Compatibility boundary

Only controls already supported by the shared responsive Portfolio viewer are eligible: displayed photo text, caption alignment, caption size, opening view, and thumbnail size. Template identity, template-specific cover layouts, section layout, crops, image order, and content remain outside the defaults.

## Protected-state checks

- Existing Portfolio presentation remains unchanged when defaults are saved without `applyToExisting`.
- Bulk application touches only Portfolios assigned to the selected Gallery.
- Bulk undo and individual restore reproduce the saved pre-application settings.
- Repeated bulk application preserves the original undo snapshot rather than overwriting it.
- Cross-workspace and wrong-Gallery Portfolio IDs are rejected.
- No photo, storage, publish, email, subscriber, billing, or website records are written.

## Evidence to collect

- Behavioral unit coverage for normalization, application, repeated application, reset, and restore.
- API membership and authorization coverage.
- Focused tests plus full test suite, typecheck, lint, Prisma validation/generation, and production build.
- After publication: commit, deployment identity, migration status, and authenticated production UI checks for save, apply, Gallery undo, Portfolio reset, and Portfolio restore.

## Local verification — 2026-12-08

- Focused behavioral tests: 7 passed, 0 failed (`gallery-presentation-defaults` plus Portfolio creation regression coverage).
- Full application suite: 692 passed, 0 failed; companion React/UI suite: 7 passed, 0 failed.
- TypeScript: `npx tsc --noEmit` passed.
- Focused ESLint: passed with no warnings.
- Prisma: schema formatted, client generated, and `npx prisma validate` passed.
- Production compile: `npx next build --webpack` passed, including TypeScript, all 201 static pages, and build traces.
- Diff hygiene: `git diff --check` passed.
- Protected-state proof covered by tests: save-without-apply preserves custom settings; repeated bulk apply preserves the original restore point; Gallery undo and Portfolio restore reproduce the prior state; wrong-Gallery membership is rejected.

## Publication status

- Feature commit `d3cf909` was pushed to `origin/main` on 2026-12-08.
- Vercel production deployment `photo-portfolio-ig8d3d4km-mitchrusso-8229s-projects.vercel.app` built commit `d3cf909` successfully and reached `Ready`.
- Production build logs confirm migration `20261208103000_gallery_presentation_defaults` was applied successfully and all migrations were current.
- Authenticated production UI verification confirmed the Gallery presentation defaults card, template-compatibility explanation, explicit existing-Portfolio checkbox, Gallery save action, Portfolio inheritance/custom indicator, and Portfolio reset action.
- No subscriber Portfolio settings were changed during production verification.
- Marvin Vikla's implementation notice was accepted and verified in the PhotoView Support Gmail sent thread at `2026-12-08T17:20:21.281Z`; support case `cmxeu0nec000007lbixa5fwcg` is linked to the response.
