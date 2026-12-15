# Decloak security scan follow-through — 2026-12-14

## Scope and protected state

- Source report: Decloak scan `5035e549-6ba5-4d91-b0fe-a1958f6d0066` for `https://photoview.io`.
- User-visible job: public PhotoView pages should resist clickjacking and should not advertise wildcard cross-origin access, while the product's explicit `/embed` route must remain embeddable.
- Protected state: subscriber accounts, private galleries, published websites, uploads, billing, authentication, API integrations, scheduled jobs, and the existing embed workflow.
- External boundaries: Vercel edge headers, Vercel wildcard subdomains, Vercel Blob, Builderify, and authoritative DNS.

## Finding disposition

| Report cluster | Current evidence | Disposition |
| --- | --- | --- |
| Missing `X-Frame-Options` on 41 locations | Production replay confirmed the homepage and protected screens had the header, but articles and solution pages did not. | Real incomplete remediation. The shared public-document Proxy boundary now returns `X-Frame-Options: DENY` except for `/embed`. |
| Wildcard CORS on 24 locations | Production replay confirmed `Access-Control-Allow-Origin: *` on `/register`, an article, and a solution page. | Real incomplete remediation. Public documents now override it with `https://photoview.io`; APIs retain their route-specific behavior. |
| `postMessage` listener without origin check | The reported bundle contains Core-JS's `setImmediate` scheduling polyfill. It posts a numeric callback key to the page's own origin and does not process application or account data. | Scanner pattern match, not an application message channel. Framing protection further removes the reported cross-origin trigger surface from non-embed documents. |
| Dynamic Builderify script / unknown `app.builderify.com` | Builderify is an intentional, tested integration loaded from the configured account URL and allowed by CSP. Its loader fetches its own runtime after page load. | Known third-party supply-chain dependency, not evidence of compromise. Preserved to avoid breaking the configured integration. |
| `dangerouslySetInnerHTML` / `innerHTML` | Application uses are escaped JSON-LD (`JSON.stringify(...).replace(/</g, "\\u003c")`) or previously replaced with an allow-listed React article renderer. Remaining `innerHTML` signatures are bundled library/runtime code. | Existing safe boundary retained; malicious article HTML regression remains green. |
| Vercel Blob hostname | The hostname is the configured PhotoView Vercel Blob tenant used for stored media. | Expected owned storage, not an unknown executable dependency. |
| DNSSEC absent | Live DS and DNSKEY queries return no records. Vercel CLI exposes ordinary DNS records but no DNSSEC enablement for this third-party-registered domain. | Still open as an infrastructure decision. Enabling it requires a DNS provider/registrar path that supports signing and DS publication; no DNS mutation was attempted. |
| `Server: Vercel` | Header is added by the Vercel edge after the application response. `poweredByHeader: false` already removes the Next.js disclosure. | Informational platform disclosure; not removable in application code. |
| 77 discovered subdomains | The project intentionally owns `*.photoview.io` for subscriber websites. Reserved labels fall back to the main marketing site; valid subscriber slugs route to published sites. | Expected wildcard product architecture. No dangling third-party CNAME or takeover was found by the scan. |

## Verification matrix

| Scenario | Expected | Result |
| --- | --- | --- |
| `/`, `/register`, article, solution, and public gallery | Exact-origin CORS, same-origin resource policy, and `X-Frame-Options: DENY` | Passed locally through the running Next.js Proxy. |
| `/embed` and nested embed routes | No anti-framing header added by the new boundary | Passed. |
| `/api/health` and media APIs | No document-only header override | Passed. |
| Public subdomain and custom-domain root rewrites | Receive public-document headers without changing rewrite target | Covered in Proxy implementation and unit boundary. |
| Malformed lookalike path such as `/embed-photography` | Treated as a normal document, not an embed exemption | Covered by exact `/embed` and `/embed/` matching. |
| Existing homepage/protected-page policy | Existing CSP and route-specific headers remain | Focused security suite passed. |

## Local evidence

- Pre-change production replay reproduced both incomplete header findings.
- New behavioral header tests failed before the shared policy module existed and pass after implementation.
- Focused security tests: 17 passed.
- Full suite: 747 Node tests plus 9 TSX tests passed; zero failures.
- Production dependency audit: zero vulnerabilities.
- ESLint: zero errors and four pre-existing warnings.
- TypeScript: passed with incremental cache disabled after the concurrent production build replaced development-generated type files.
- Next.js 16.5.1 production build: passed and generated 204 static pages.
- Diff whitespace check: passed.

## Publication evidence

- Preview deployment: `dpl_EcGuxaHUuTKrZGbv6LQxjaKwcUXy` on Vercel project `photo-portfolio`; READY at `photo-portfolio-d14mpl1sk-mitchrusso-8229s-projects.vercel.app` with Vercel Authentication enabled.
- The preview is the existing production project and not a newly created lookalike project. It was not promoted and did not receive production aliases.
- Commit `9a7537128e643a0e67bac3008a549ec9dedb69ef` was fast-forwarded to `main` and pushed to `origin/main`.
- Vercel production deployment `dpl_4KhYsHEi4X9g3NH5Ho8aVvQxBT3w` reached READY for that commit.
- Post-publication replay confirmed exact-origin CORS, `Cross-Origin-Resource-Policy: same-origin`, and `X-Frame-Options: DENY` on the homepage, registration, article, and solution routes. `/embed` and `/api` retained their specialized behavior.

## Production rescan

- Crawled all 163 URLs in the live sitemap after deployment. Every URL returned a successful status; every HTML response had `Access-Control-Allow-Origin: https://photoview.io`, `Cross-Origin-Resource-Policy: same-origin`, and `X-Frame-Options: DENY`.
- Arbitrary Origin replay did not reflect the supplied origin; the response remained pinned to `https://photoview.io` without credentials.
- `/dashboard`, `/admin`, and `/account` returned identical protected redirects and response hashes with and without the historical `x-middleware-subrequest` bypass header.
- `/.env`, `/.env.local`, `/.env.production`, `/firebase-config.json`, `/.git/config`, and `/.git/HEAD` all returned 404.
- The live certificate is trusted, TLS 1.3 is available, and the certificate is valid from November 18, 2026 through February 16, 2027.
- The current production bundle's `message` listener is still the Core-JS `setImmediate` polyfill, and its `postMessage` target is the page's own scheme and host. No application message channel was found.
- Builderify remains the configured integration loaded from `https://app.builderify.com/bdf-connect.js`; its presence is intentional and CSP-scoped.
- The wildcard subdomain surface did not expose separate admin, staging, or infrastructure applications. Unassigned subscriber labels resolved to the public-site route and returned 404, while reserved platform labels stayed on the marketing route.
- DNSSEC is the only confirmed report item still open. Live DS and DNSKEY queries are empty; RDAP/WHOIS identifies Namecheap as registrar and the domain uses Vercel nameservers. Enabling DNSSEC requires a coordinated registrar/DNS-provider change and is not an application-code mutation.

## Independent recheck — 2026-12-15

- Re-read the complete 21-page source PDF and matched all 30 findings to the current application, dependencies, Vercel edge behavior, third-party integrations, and DNS boundary.
- Crawled all 166 URLs in the current live sitemap. Every URL returned a successful status and every response had `Access-Control-Allow-Origin: https://photoview.io`, `Cross-Origin-Resource-Policy: same-origin`, and `X-Frame-Options: DENY`; zero failures were found.
- Replayed an arbitrary `Origin: https://attacker.invalid` request against `/register`. The origin was not reflected, credentials were not enabled, and the response remained pinned to `https://photoview.io`.
- Replayed the historical `x-middleware-subrequest` bypass header against `/dashboard`, `/admin`, and `/account`. Status, redirect destination, and response-body hash were identical to the baseline for every route.
- Rechecked `/.env`, `/.env.local`, `/.env.production`, `/firebase-config.json`, `/.git/config`, and `/.git/HEAD`; all returned 404.
- Reinspected the current production JavaScript. The reported `message` listener remains Core-JS's same-origin `setImmediate` scheduler; the other `postMessage` call is React's internal `MessageChannel` scheduler. Neither is an application data channel.
- Confirmed Builderify is still the explicit account integration requested for PhotoView and remains restricted to the configured `app.builderify.com` CSP origin. The Vercel Blob hostname remains the configured PhotoView media tenant.
- Production dependency audit returned zero vulnerabilities. All 17 focused security regression tests and TypeScript passed.
- DNSSEC remains the only confirmed unresolved report item: live `DS` and `DNSKEY` queries still return no records. Vercel CLI confirms the domain uses `ns1.vercel-dns.com` and `ns2.vercel-dns.com`, and its available DNS record controls expose no DNSSEC signing workflow.
