# Aikido dependency correction — 2026-12-21

## Baseline and correction

- Source baseline: `581e63547c2ff5e4e4a08a5f92140fc07dee9a8b` on `main`.
- Aikido reported `sanitize-html` 2.18.2 with seven advisories and `launder` 1.7.2 with one algorithmic-complexity advisory.
- Updated the direct dependency floor to `sanitize-html` 2.19.0. The lockfile now resolves `sanitize-html` 2.19.0 and its patched `launder` 1.7.3 dependency.
- Application behavior is unchanged: article/webhook HTML and email-signup embeds still pass through their existing allowlists.

## Verification

| Scenario | Expected result | Evidence | Status |
|---|---|---|---|
| Resolved package tree | `sanitize-html@2.19.0` and `launder@1.7.3` | `npm ls sanitize-html launder` | Passed |
| Malicious article markup | Scripts, event handlers, and unsafe URLs are removed | Full suite includes `babylovegrowth-sync.test.ts` and `security-report-remediation.test.ts` | Passed |
| Malicious signup embed | Event handlers and unapproved form destinations are removed | Full suite includes `email-signup-embed.test.ts` | Passed |
| Type/build compatibility | No TypeScript or production-build regression | `npx tsc --noEmit`; `npm run build` | Passed |
| Registry audit | No known production vulnerability | `npm audit --omit=dev` | Passed |
| Lint | No errors; repository retains four unrelated pre-existing warnings | `npm run lint -- --max-warnings=0` | Separated, not caused by this change |

## Suite results and publication gate

- Main test group: 805 passed, 0 failed, 0 skipped.
- Rendering/analytics test group: 15 passed, 0 failed, 0 skipped.
- Production build generated all 214 static pages and completed successfully.
- Production commit, Vercel deployment ID and alias, live sanitizer use, and Aikido rescan status remain pending publication.
