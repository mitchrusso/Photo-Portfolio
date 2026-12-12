# Aikido security remediation verification — 2026-12-11

## Request and pre-change evidence

- Reported surface: Aikido repository `4103741` for PhotoView.
- Reported findings: one exposed value in `instrumentation-client.ts`; OpenAI account-access advisory; React `dangerouslySetInnerHTML` XSS risk in an article `page.tsx`; Undici infinite-loop denial of service; JOSE improper authentication; and `preact-render-to-string` XSS.
- Current production baseline: `922597d` on `origin/main` before this remediation.
- Existing dependency state before this remediation: `openai@6.16.0`, `undici@6.29.1`, `jose@6.2.4`, and `preact-render-to-string@6.5.11`.
- Existing audit evidence: `npm audit --json` reports zero npm-audit findings, so the Aikido advisories require explicit version remediation rather than relying on npm audit alone.
- Protected state: authentication cookies and sessions, subscriber content, article HTML and routes, analytics consent behavior, database records, billing, email, storage, and unrelated worktree changes.
- External systems: Aikido, npm registry, HeyCatch client analytics, Auth.js/NextAuth, OpenAI API routes, Vercel production builds and aliases.

## Verification matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Reported exposed value | Literal HeyCatch client project identifier in tracked source | `instrumentation-client.ts` | Public identifier is committed as a string literal | No tracked analytics identifier; client analytics initializes only from a configured public environment value | Source regression and secret-pattern scan pass | Pending | Vercel config now supplies the public ID to Production, Preview, and Development | Consent behavior and events remain available | Local pass |
| Reported article XSS path | Stored article HTML containing scripts, event handlers, unsafe links, safe headings, links, tables, and images | Article render boundary | Sanitized HTML is still inserted with `dangerouslySetInnerHTML` | Sanitized allow-listed nodes render as React elements; executable markup and unsafe attributes never render | Malicious-HTML behavioral regression passes; article page contains no raw HTML insertion | Pending | Not applicable | Existing safe text, links, images, and semantics render in the regression | Local pass |
| OpenAI advisory | Existing AI help, portfolio, gear import, and CRM sequence routes | `openai` dependency and route clients | `openai@6.16.0` | Upgrade within the supported major line and keep route compilation/tests passing | Resolved to `6.49.0`; full TypeScript, suite, and production build pass | Pending | Registry version and lockfile checked | No API key or request payload changes | Local pass |
| Undici denial of service | Transitive HTTP requests using Undici | Package override | `undici@6.29.1` | Resolve every installed Undici 6.x path to the patched release | Every installed Undici path resolves to `6.29.2` | Pending | Dependency tree and audit checked | No request-policy or provider changes | Local pass |
| JOSE authentication advisory | Auth.js sessions and signed repair-session tokens | `jose` direct/transitive dependency | `jose@6.2.4` direct | Resolve auth/token paths to the patched same-major release and pass auth/token regressions | Direct/Auth.js path resolves to `6.3.1`; full authentication regressions pass | Pending | Dependency tree and audit checked | Existing session/token code and claims unchanged | Local pass |
| Preact renderer XSS advisory | Auth.js email/rendering dependency | `preact-render-to-string` transitive dependency | `6.5.11` pinned by `@auth/core` | Override to patched compatible 6.x release and pass registration/login/email tests | Auth.js path resolves to `6.8.4`; full registration/login/email regressions pass | Pending | Dependency tree and audit checked | Login and registration behavior unchanged | Local pass |
| Consent disabled | Visitor has not granted optional analytics | Privacy consent manager and instrumentation | HeyCatch capture is opt-out by default and loaded only after consent | No analytics network initialization without a configured public ID and affirmative consent | Existing consent/GPC regression and full suite pass | Pending | Vercel public ID configuration confirmed | Privacy choice remains authoritative | Local pass |
| Production alias/cache | `https://photoview.io` after deployment | Vercel production alias | Current baseline serves production | Correct commit reaches READY and production alias serves remediated article and auth surfaces | Pending | Pending | Vercel deployment receipt | No preview-only completion claim | Open |

## Completion gate

- Exact reported paths: implemented and locally verified; production verification pending.
- Adjacent shared paths and failure modes: local behavioral, dependency-tree, authentication, article-rendering, consent, type, lint, and build checks pass.
- External systems and protected state reconciled: pending.

Classification before implementation: reproduced/confirmed from source and dependency tree; correction pending.

## Local verification

- Focused security regressions: 14/14 passed, including malicious article HTML, JSON-LD serialization, environment-only analytics configuration, and exact dependency versions.
- Full suite: 724/724 passed (717 Node tests plus 7 TSX tests).
- TypeScript: `npx tsc --noEmit` passed.
- Changed-file lint: passed with zero warnings.
- Repository-wide lint: zero errors and four unrelated pre-existing warnings.
- Dependency audit: zero vulnerabilities reported by `npm audit`.
- Dependency tree: `openai@6.49.0`, `undici@6.29.2`, direct/Auth.js `jose@6.3.1`, and overridden `preact-render-to-string@6.8.4`.
- Production Webpack build: passed and generated all 201 static pages. The first Turbopack attempt was blocked by the isolated runner's local-port restriction; the supported Webpack build completed normally.
- Diff whitespace: `git diff --check` passed.
