# HeyCatch SEO audit remediation — verification record

Date: 2026-12-05
Starting commit: `61ebe0fbfdf687a1219aaf8c72a6a4bb0235b352`
Audit: `https://app.heycatch.ai/audit/hck_pk_7nWhwXJIidoRuE136LFSUsNH4fwQZvCc/seo`

## Change contract

- Preserve all findings already at full marks.
- Address the findings below in the audit's lowest-scoring pillar order: Authorship, Page clarity, Crawlability, Quotability; flag `a_sameas` until verified company-profile URLs are supplied.
- Keep existing article URLs, published content, portfolio data, subscriber data, and publication state unchanged.
- Do not invent authors, source citations, social profiles, or factual article content.
- Add enforceable template and ingestion guardrails where historical editorial work cannot be completed safely in code.

## Protected state

- Published article slugs and canonical URLs.
- Article publication state and dates.
- Subscriber galleries, portfolios, websites, storage, billing, and authentication.
- Existing unrelated worktree changes in `src/app/articles/page.tsx`, `tests/technical-seo.test.ts`, and the two untracked support scripts.

## Baseline evidence

- Audit score: 81/100.
- Pillars: Crawlability 22/23, Page clarity 17.9/22, Quotability 24/25, Authorship 13.1/25.
- No Quick wins / Do this quarter / Bigger bets action plan is present on the audit page.
- Local article corpus: 21 articles; 16 rendered titles over 60 characters; 8 pieces under 800 words; 21 with no question-form section heading; 21 with fewer than two exposed source links.
- Audit corpus: 113 indexable pages, 98 article pages, 81 attributed pieces.

## Acceptance and verification matrix

| Finding | Required behavior | Regression proof | Integration / system proof |
| --- | --- | --- | --- |
| `a_author_diversity` | Real human editor and honest process disclosure appear on every article. | Rendered article byline and disclosure assertions. | Production article inspection after deployment. |
| `a_ai_slop` | Shared ending varies by topic; new syndicated content must pass an editorial-quality gate before first publication. | Unit tests for deterministic CTA variation and quality gate. | Sync test verifies a low-quality new article remains unpublished. |
| `a_external_sources` | Existing source URLs render as links; new syndicated articles require at least two external source links. | Paragraph linkification and quality-gate tests. | Rendered article inspection. |
| `a_author_schema` | Article JSON-LD identifies a Person with `url` and `sameAs`. | Structured-data helper test. | Page-source inspection. |
| `a_author_page` | Public author page contains bio, experience, and authored pieces. | Route/content test and build route manifest. | Production navigation check. |
| `a_sameas` | Organization JSON-LD must list only verified owned company profiles; do not invent them. | Blocked pending three verified company-profile URLs. | Page-source inspection after the URLs are supplied. |
| `c_title` | Rendered article metadata titles are unique and 30–60 characters. | Corpus-wide metadata-title test. | Production title inspection. |
| `c_thin` | No filler is generated; new thin pieces cannot auto-publish and existing thin pieces are surfaced for editorial action. | Editorial-quality and corpus-report tests. | Admin/editorial report review. |
| `c_image_dimensions` | Article hero and imported inline images reserve dimensions. | Sanitizer/render tests for width and height. | Layout-shift check on article pages. |
| `c_question_headings` | New pieces require question-form subheads; template-generated support sections use direct question headings. | Editorial-quality and rendered-heading tests. | Production article inspection. |
| `c_image_format` | Article images use modern-format delivery where the repo controls the asset; remote provider gaps are reported rather than hidden. | Image-source policy tests. | Network response inspection. |
| `t_orphan_pages` | Every article has breadcrumbs, topic-hub links, and 3–5 deterministic related articles. | Related-article and breadcrumb structured-data tests. | Crawl internal-link report after deployment. |
| `g_self_contained` | New article first paragraphs name the subject instead of opening with vague pronouns; existing exceptions are reported for editing. | Editorial-quality and corpus-report tests. | Editorial report review. |

## Verification layers

1. Focused unit and behavioral regression tests.
2. Full `npm test` suite.
3. TypeScript, lint, production build, and `git diff --check`.
4. Manual browser inspection at desktop and mobile widths for article index, article detail, author page, and topic hub.
5. Production proof is pending until these changes are deployed; no deployment is part of this request.

## Evidence log

- Pre-change baseline captured before source edits.
- Regression proof first failed because `src/lib/article-audit.ts` did not exist, then passed after implementation.
- Focused behavioral suite passed for article metadata, related links, question headings, the editorial gate, Person schema, BabyLoveGrowth synchronization, security remediations, and technical SEO.
- Full test command passed after rebasing onto the latest `origin/main`: 624 tests across both test stages, 0 failures.
- TypeScript passed with `npx tsc --noEmit`.
- ESLint passed with zero warnings across every changed source and test file.
- The repository-wide lint command remains blocked by two pre-existing unrelated errors in `extensions/adobe-bridge/PhotoViewIoBridge.jsx` and `tests/public-gallery-sharing.test.ts`, plus existing warnings outside this change.
- Production build passed with Next.js 16 webpack and generated all 206 static pages. Turbopack could not bind its internal local port in the managed environment, so the equivalent webpack production build supplied the build proof.
- Browser inspection passed for the article index, a long-form article, and the new Mitch Russo author page. Every inspected article-index image had intrinsic `width` and `height`; breadcrumbs, topic hubs, author links, disclosure, and four related links were present.
- No database migration, article publication-state rewrite, subscriber record change, portfolio change, gallery change, website change, or deployment was performed.
- Production proof remains pending until deployment.
