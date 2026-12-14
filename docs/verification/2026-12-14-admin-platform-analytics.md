# Admin platform analytics verification — 2026-12-14

## Requested outcome

Add a production SuperAdmin analytics page at `/admin/analytics` with platform traffic, signup growth, estimated recurring revenue, uploaded GB, sites built and published, per-site traffic, retention, acquisition, content, and conversion reporting. The page must use live PhotoView data, support 7/30/90-day ranges, sort/filter/search subscriber websites, and export the filtered website rows.

## Protected state

- No subscriber photos, galleries, portfolios, websites, drafts, domains, subscriptions, billing records, messages, credentials, or support cases may be changed.
- Existing `AnalyticsEvent` records must remain intact.
- Historical events that cannot be attributed confidently must remain unattributed rather than being assigned speculatively.
- The database migration is additive: three nullable attribution columns and indexes only.

## Components traced

- Public consent-gated analytics client: `src/components/analytics/visitor-analytics.tsx`
- Analytics event receiver and site attribution: `src/app/api/analytics/events/route.ts`
- Durable event storage: `AnalyticsEvent` in `prisma/schema.prisma`
- Subscriber website, workspace, subscription, signup, storage, and cancellation source tables
- Server-side aggregation: `src/lib/admin-platform-analytics.ts`
- Authenticated SuperAdmin route: `src/app/admin/analytics/page.tsx`
- Interactive charts, table, filters, sorting, and CSV export: `src/components/admin/platform-analytics-dashboard.tsx`
- SuperAdmin navigation: `src/app/admin/page.tsx`

## Direct proof

- TypeScript: `npx tsc --noEmit` — passed.
- Focused ESLint on all analytics, route, API, and proxy files — passed with zero warnings.
- Focused behavioral tests: `npx tsx --test tests/admin-platform-analytics.test.tsx` — 2/2 passed.
- Full suite: `npm test` — 754 tests passed (745 core + 9 TSX tests), zero failures.
- Production webpack build — passed; `/admin/analytics` emitted as a dynamic route.
- Local Chrome rendering verified the page, charts, table, 7/30/90 controls, and sample-data labeling when no database is configured.

## Adversarial coverage

- 7-, 30-, and 90-day series are aligned and contain one point per day.
- Empty or draft websites remain visible with zero values and “No visits yet.”
- Historical events without trustworthy website attribution remain counted globally and labeled unattributed.
- Custom domains and PhotoView subdomain paths are resolved independently.
- Admin route keeps production authentication and MFA enforcement; the development bypass is limited to local development.
- Revenue is labeled estimated MRR and is not represented as collected cash.
- Upload reporting counts original/imported bytes, not generated thumbnails or display derivatives.
- Website attribution fields are nullable, so existing events and concurrent ingestion remain valid during migration rollout.

## Production proof

- GitHub `main`: analytics release commit `2ea9a16`.
- Vercel production deployment: `dpl_B1LqN6fXp1NcqzoaLshDMoULBvDx` reached `Ready` and owns the `photoview.io` aliases.
- The production build applied the additive Prisma migration before the application build; the authenticated analytics route queried the new attribution columns successfully.
- `/admin` visibly includes the capability-gated **Analytics** link.
- `/admin/analytics` opened through the existing authenticated SuperAdmin session and rendered live production totals with no sample-data badge.
- The 30-day production view showed 988 page views, 140 unique visitors, 140 sessions, 10 trial signups, $249 estimated MRR, 9.5 GB of original uploads, 11 sites built, 32 live websites, and all 106 website records.
- Existing historical traffic remained visible as 988 unattributed page views. Website-level traffic starts accumulating prospectively as new consented public visits are recorded with their host, workspace, and website identifiers.
- Verification was read-only apart from normal deployment and analytics page views; no subscriber content, billing, support, or delivery records were changed.
