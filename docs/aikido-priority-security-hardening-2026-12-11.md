# Aikido priority security hardening — 2026-12-11

## Scope

- Repository: PhotoView.
- User-visible jobs protected: safe account checkout handoff, safe rendering of public marketing/article pages, and safe operator-run asset migrations.
- Protected state: subscriber accounts, subscription handoff, stored photos, gallery records, provider credentials, and migration rollback data.

## Triage evidence

| Finding | Current evidence | Disposition |
| --- | --- | --- |
| Dependency advisories | `npm audit --omit=dev` reports zero vulnerabilities; the lockfile contains the remediated versions from the prior dependency refresh. | Fixed; Aikido repository scan is stale pending rescan. |
| Registration redirect | `safeStripeCheckoutUrl` accepts only credential-free HTTPS URLs on `checkout.stripe.com`; malicious scheme, suffix, and credential cases have dedicated tests. | Fixed in current main; stale Aikido result. |
| `dangerouslySetInnerHTML` | Structured data serializes JSON and escapes `<`; article HTML is sanitized before rendering. | Safe use; retain and document. |
| Client analytics key | The HeyCatch browser project identifier is intentionally public client configuration, not an authentication secret. | False positive; retain functionality. |
| Migration-script remote fetches | SmugMug and Vercel Blob migrations fetch provider-returned or stored URLs. | Hardened with centralized credential-free HTTPS provider validation and redirect blocking. |

## Verification matrix

| Scenario | Expected result | Status |
| --- | --- | --- |
| Official SmugMug API and media HTTPS URLs | Accepted | Pass |
| HTTP, credential-bearing, or lookalike SmugMug URLs | Rejected before fetch | Pass |
| Official tenant Vercel Blob HTTPS URL | Accepted | Pass |
| HTTP, credential-bearing, bare service, or lookalike Vercel Blob URL | Rejected before fetch | Pass |
| Production dependency audit | Zero vulnerabilities | Pass |
| Full tests, typecheck, lint, and production build | Pass | Pass |

## Local gate evidence

- Full suite: 719 tests passed with no failures after replaying onto the current remote `main`.
- TypeScript: passed with no errors.
- ESLint: passed with 0 errors and the same 4 existing warnings.
- Production build: Next.js webpack build compiled and generated all 201 static pages.
- Production dependency audit: `npm audit --omit=dev` reported zero vulnerabilities.
- Diff hygiene: `git diff --check` passed.

No production migration, subscriber update, billing action, upload, deletion, or credential rotation is part of this change.
