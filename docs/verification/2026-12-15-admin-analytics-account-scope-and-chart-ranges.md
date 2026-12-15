# Admin analytics account scope and chart ranges — 2026-12-15

## Reported failure

- The SuperAdmin analytics website inventory included canceled and deletion-bound subscriber accounts.
- The principal time-series charts all inherited one page-level period instead of allowing each chart to be examined independently.

## Protected state

- No subscriber, workspace, website, billing, storage, or analytics records are modified by this change.
- Cancellation history remains visible in the retention chart, but canceled accounts are excluded from current subscriber and website inventory.
- Historical platform traffic remains available even when an old event cannot be attributed to a currently eligible subscriber website.

## Implemented behavior

- Current-account analytics require an ACTIVE or TRIALING subscription that is not scheduled to cancel.
- Workspaces with disabled access or scheduled deletion are excluded.
- Deleted websites are excluded.
- Audience activity, signups, revenue growth, uploads, sites built, traffic per website, and retention each have independent 7-, 30-, and 90-day controls.
- The page-header period remains available for summary KPIs, breakdowns, CSV values, and the website table.

## Verification evidence

- Focused account-scope tests cover active, trialing, canceled, cancel-at-period-end, access-disabled, deletion-scheduled, and missing-subscription cases.
- Focused range tests cover independent 7-, 30-, and 90-day series and per-website traffic values.
- Changed-file lint, TypeScript compilation, the 747-test core suite, and the 9-test React suite passed before deployment.
- The production build completed successfully with all 204 static pages generated.

## Production proof

- Commit `efab114` deployed READY as Vercel deployment `dpl_C4d8nGm7GYxJgjLe6BVzi682MnUy` and was aliased to `https://photoview.io`.
- The live website inventory fell from 106 rows to 62 eligible website rows after canceled and deletion-bound accounts were removed.
- The known canceled examples `Gar S Vision, Realized` and `PeeblesPair` are absent from the live inventory.
- Seven independent time-frame controls are visible: Audience activity, Signups, Revenue growth, Uploads in GB, Sites built, Traffic per website, and Retention watch.
- Selecting Uploads `7d` changed its displayed total and label to `0.7 GB in 7 days` without changing another chart.
- Selecting Traffic per website `90d` changed that card to `Top sites · 90 days` independently.
