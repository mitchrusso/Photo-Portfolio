# PhotoView cleanup sheet remediation — 2026-12-13

## Request and source

- Source workbook: `/Users/mitchrusso/Downloads/PhotoView cleanup sheet.xlsx`, built 2026-11-24.
- Requested outcome: implement as many still-valid cleanup items as can be changed safely, preserve newer product decisions, and report completed and deferred work.
- User-visible surfaces: public header and mobile navigation, footer, homepage and About copy, core-page metadata, article titles and product claims, article conversion links, `/blog`, sitemap, AI-training policy, pricing/comparison citations.
- Protected state: subscriber accounts, galleries, portfolios, websites, article records, approved redirects, billing, authentication, storage, email, analytics consent, and unrelated local worktree changes.
- External systems: production database-backed articles, BabyLoveGrowth synchronization, Vercel deployment and aliases, Google Search Console, competitor sites, and CDN/cache.

## Pre-change findings

- The workbook is older than the current `origin/main`; its 13 conditional merges conflict with later approved canonical redirects and must not overwrite them without Search Console evidence.
- Already corrected on current main: named article editor and Person schema, 31-template count, 150 GB custom-storage threshold, current author/founder links, and seven approved redirects.
- Still reproducible in current source: homepage-anchor-heavy desktop navigation; mobile navigation lacks public-site destinations; footer omits Contact and the AI policy; no dedicated AI-training-policy page; accessibility is absent from the sitemap; `/blog` serves Trips instead of redirecting to Articles; several core metadata titles differ from the cleanup sheet; article titles and inaccurate proofing/delivery/print-sales claims can still enter through synchronized content; article conversion area does not link Pricing or the topic feature page.

## Verification matrix

| Scenario | Exact input/state | Expected result | Local proof | Production proof | Protected-state check | Status |
|---|---|---|---|---|---|---|
| Public navigation | Desktop and 375×812 mobile visitor opens the homepage | Current top-level destinations open real pages; no primary item points to a homepage anchor or nonexistent `/features` route | New regression test; TypeScript; production build; local desktop and 375×812 browser verification, including expanded mobile menu | Production deployment `dpl_7dD6mnvSTcJRUYiHhfAZz8hbPvje` READY; live AI-policy page exposed the new navigation | No subscriber navigation or session behavior changes | Passed |
| Footer discovery | Visitor needs Contact, AI policy, example portfolio, comparison, or enabled Showcase | Footer exposes each live destination once | New regression test; local browser verified footer destinations | Live AI-policy page exposed Contact, AI policy, portfolio, comparison, legal, and founder links | Existing legal links preserved | Passed |
| AI policy | Visitor opens `/ai-training-policy` | Dedicated indexable page states the existing privacy commitment without expanding data use | New regression test; production build emitted static route; local browser verified copy and Privacy/Contact links | `https://photoview.io/ai-training-policy` returned the expected heading, commitment, and links | Privacy terms remain unchanged | Passed |
| Sitemap | Crawler requests sitemap | Accessibility and AI policy are present; existing dynamic articles, topics, solutions, and tutorials remain present | New regression test; production build preserved dynamic routes | Included in READY production deployment; not separately sampled | No subscriber or private route added | Passed and deployed |
| Blog canonical | Visitor or crawler requests `/blog` | Permanent redirect to `/articles` | New regression test; local browser ended at `/articles` with the audited page title | Live `/blog` ended at `https://photoview.io/articles` with title “Photography Articles and Guides From PhotoView.io” | Trips remains available at `/trips`; production build emitted both routes | Passed |
| Core titles | Homepage, About, Articles, Contact, templates, portfolio, comparison, pricing, solutions, and Help pages | Cleanup-sheet search-first titles are emitted and stay at or below 60 characters | Source assertions; TypeScript; production build; homepage and Articles titles verified locally | Homepage, Articles, AI policy, and audited article titles verified on production | Page bodies and canonical URLs preserved | Passed |
| Article titles | Static and synchronized article slug from the cleanup sheet | The audited title is shown and emitted as metadata; unknown/new slugs keep their source title | 93-title regression test verifies uniqueness, fallback, and 60-character maximum; full test suite | READY production deployment; one mapped static article sampled successfully | Article records are not mutated | Passed and deployed |
| Article product claims | Legacy or newly synchronized HTML contains an audited proofing, delivery, or print-sales statement | Exact audited text is replaced with accurate private-sharing/portfolio wording; other HTML remains unchanged | Exact, unknown-slug, and idempotence regression tests | READY production deployment; database-backed audited phrase not separately sampled | Original database rows are not mutated by the render correction | Passed and deployed; live data sample pending |
| Future article sync | BabyLoveGrowth sends an audited legacy claim | Sanitized stored HTML receives the same correction before persistence | Import-preparation regression test verifies title and copy correction; existing provider tests remain green | READY production deployment; no external provider write was triggered for verification | Publication/editorial gates remain authoritative | Passed and deployed; next provider import remains the external proof |
| Article conversion | Article of each topic renders | Article links Pricing and the closest live PhotoView feature page, in addition to trial signup | Topic regression test; local article verified visible Pricing and feature CTAs | Live long-exposure article exposed “See pricing” and “Explore portfolio designs” | No signup or billing behavior changes | Passed |
| Existing corrections | Template count and custom-storage threshold | Remain 31 and above 150 GB | Regression test verifies 31 and 150; existing plan tests remain green | READY production deployment | Shared plan/template constants remain the source of truth | Passed and deployed |
| Conditional merges | Any of the 13 workbook merge candidates | No redirect is added without Search Console clicks/impressions review | Source inspection | Not applicable | Later approved redirects remain unchanged | Excluded pending evidence |
| Feature videos | Feature page without a supplied walkthrough asset | No invented or placeholder video is published | Source inspection | Not applicable | Existing pages preserved | Deferred: asset required |
| Google Search Console | Search Console setup/submission | No external ownership or sitemap action is claimed without access and verification | Not applicable | Pending external access | No external account change | Deferred |

## Local completion gate

- Exact reported paths: homepage, mobile menu, footer, AI policy, Articles, one static article, and `/blog` redirect verified locally.
- Adjacent shared paths and failure modes: all 727 tests pass; TypeScript passes; production build passes with 202 routes; lint has zero errors and four pre-existing warnings in unrelated subscription/auth/preview files.
- External systems and protected state: GitHub commit `b239abd` deployed READY as Vercel deployment `dpl_7dD6mnvSTcJRUYiHhfAZz8hbPvje`; live policy, navigation, footer, `/blog`, Articles title, and article CTAs were verified. No production database mutation, subscriber data change, redirect replacement, billing change, or Search Console action was performed.

Classification after local verification: locally fixed for the implemented scope. Conditional redirects, feature videos, and Search Console setup remain deferred for evidence, supplied assets, or external access.
