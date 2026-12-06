# HeyCatch SEO rerun remediation — verification record

Date: 2026-12-06
Starting commit: `d5c8fb2`
Audit: `https://app.heycatch.ai/audit/hck_pk_7nWhwXJIidoRuE136LFSUsNH4fwQZvCc/seo`

## Change contract

- Preserve Crawlability at its full 23/23 score and leave every other full-mark finding untouched.
- Work in the audit's lowest-scoring pillar order: Page clarity, Quotability, then Authorship.
- Apply article-wide fixes at the shared rendering and metadata boundaries so synchronized and static articles behave consistently.
- Merge genuinely overlapping thin marketing articles into the closest substantive replacement; do not pad concise product tutorials or topic indexes to an arbitrary word count.
- Add only verified, resolving primary-source links. Do not invent citations or company social profiles.
- Preserve subscriber galleries, portfolios, websites, media, billing, authentication, article publication records, and unrelated worktree changes.

## Updated audit baseline

- Overall score: 90/100, up 9 points from the previous audit.
- Crawlability: 23/23, 0 open fixes.
- Page clarity: 19.7/22, 4 open fixes.
- Quotability: 21.2/25, 2 open fixes.
- Authorship: 21.2/25, 2 open fixes.
- No Quick wins / Do this quarter / Bigger bets action plan is present.

## Finding ledger and acceptance criteria

| Finding | Starting score | Classification | Acceptance |
| --- | ---: | --- | --- |
| `c_thin` | 1.7/2 | Confirmed for overlapping legacy marketing articles; measurement mismatch for concise tutorials and collection hubs | Retired overlapping articles leave listings and sitemap and permanently redirect to substantive replacements. Tutorials and topic hubs remain concise and useful. |
| `c_image_dimensions` | 0.4/1 | Confirmed for synchronized inline article images | Every rendered article image has width and height; remote provider images use a bounded same-origin delivery path. |
| `c_meta_description` | 1.7/2 | Confirmed | Article, topic, solution, pricing, About, editorial, and resource-index descriptions render between 110 and 160 decoded characters. |
| `c_image_format` | 0.4/1 | Confirmed for synchronized JPEG/PNG article images | Approved provider images are delivered as WebP through a cached, allowlisted proxy; repository-controlled article imagery remains WebP. |
| `g_answer_first` | 1.1/4 | Confirmed | The first explanatory paragraph on every shared article route is a direct 40–60-word answer. |
| `g_self_contained` | 2.5/3 | Confirmed | Rendered paragraphs do not open with vague `this`, `they`, `it`, `these`, `those`, or `such an approach`; the article subject replaces the pronoun. |
| `a_external_sources` | 3.3/4 | Confirmed | Every article and product tutorial visibly links to at least two resolving primary sources on distinct hosts; Article JSON-LD carries the source URLs as citations. |
| `a_sameas` | 0.0/2 | External configuration | Remains flagged until three company-owned profile URLs are verified. Founder profiles, videos, and unrelated directories will not be misrepresented as company profiles. |

## Protected state

- No database migration or article-record rewrite.
- No subscriber content, portfolio, gallery, website, or storage mutation.
- No social-account creation or external-profile claim.
- No modification to existing unrelated `CLAUDE.md` and support-script worktree changes.

## Verification matrix

| Scenario | Expected result | Evidence |
| --- | --- | --- |
| Static article | Answer-first copy, sources, modern stable images, normalized metadata | Local production build rendered a 40-word opening and 137-character description on `/articles/photography-portfolio-examples`; primary sources were visible. |
| Synchronized article with JPEG body images | Same-origin WebP URLs with width/height and lazy decoding | Focused fixture verified URL rewriting plus `width`, `height`, `loading`, and `decoding`; a real provider JPEG returned an 87,698-byte `image/webp` response with one-year immutable caching. |
| Vague paragraph opening | Subject-specific noun phrase replaces the pronoun | Focused regression covered `This`, `They`, `It`, `These`, `Those`, and `Such an approach`. |
| Thin overlapping legacy article | Permanent redirect to closest substantive route | Seven overlapping slugs are absent from published results; local production returned 308 from the audited photo-count article to `/articles/photography-portfolio-examples`. |
| Tutorial and topic hub | Remains available and concise; receives sources/metadata without filler | Local production rendered a 42-word tutorial answer, 50-word topic answer, 124/149-character metadata, and visible tutorial sources. |
| Unsupported image host | Proxy rejects the request without server-side network access | Local production returned 400 for `https://example.com/private.jpg` before fetching it. |
| Full regression/build | Existing product behavior remains intact | `npm test`: 627 server/data tests and 7 UI tests passed; TypeScript and changed-file ESLint passed; Next webpack production build generated 199 pages. |
| Production alias/cache | Correct commit and canonical production output | Commit `05d2892` deployed as `dpl_4JMVDXCygHvKStNDo36BDCv51Yn6`; Vercel confirmed `photoview.io` on that deployment, and cache-busted production requests returned the corrected output. |

## Evidence log

- Pre-change rerun HTML saved at `/tmp/photoview-heycatch-seo-audit-20261206.html`.
- Representative production article inspection confirmed synchronized body images lacked width/height and used remote JPEG sources.
- Focused behavioral regression: 7/7 passed, including answer-first length, self-contained openings, metadata length, distinct-host primary sources, allowlisted image rewriting, blocked hosts, and retired-article destinations.
- Verified external source URLs returned HTTP 200 before inclusion.
- Changed-file ESLint passed with no warnings; `npx tsc --noEmit` passed.
- `npm test` passed 627 server/data tests and 7 UI tests.
- `npx next build --webpack` compiled, type-checked, and generated all 199 routes. Turbopack cannot bind its internal worker port in this managed environment, so the supported webpack build path was used.
- Local production output verified 110–160-character descriptions on Articles, pricing, About, editorial standards, solution, tutorial, and topic routes.
- Local production output verified 40–60-word direct openings on article, tutorial, and topic routes without truncated ellipses.
- Local production output verified permanent redirects, primary-source presentation, WebP delivery/cache headers, and the unsupported-host rejection.
- Commit `05d2892` was pushed to `origin/main` and deployed as Vercel production deployment `dpl_4JMVDXCygHvKStNDo36BDCv51Yn6`.
- `npx vercel inspect https://photoview.io` confirmed the canonical domain aliases that deployment.
- Cache-busted production checks verified the synchronized article path, article/tutorial/topic metadata and 40–60-word openings, all article image dimensions, five proxied inline images, primary sources, a 308 retired-article redirect, sitemap exclusion, an 87,698-byte cached WebP response, and 400 rejection for an unsupported image host.
- Visual browser inspection of the deployed synchronized article confirmed the narrow/mobile article layout, typography, responsive content flow, related-article cards, and footer rendered without visible clipping or framework errors.
- The post-deployment HeyCatch audit rerun remains pending.
