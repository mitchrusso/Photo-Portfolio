# Admin analytics totals, axes, and lifetime ranges — 2026-12-15

## Reported failure

- Horizontal chart guides had no numeric scale.
- Graph cards did not consistently expose totals.
- Uploads showed recent ingestion but not current platform storage.
- Acquisition, Content, and Outcomes lacked their own 7-, 30-, 90-day, and lifetime ranges.
- `SITE_PUBLISHED` displayed 207 because repeated analytics events were counted as separate outcomes.

## Protected state

- The change is read-only: no subscriber, website, media, billing, event, or storage records are modified.
- Existing account-scope exclusions remain in force.
- Raw analytics history is preserved; the display corrects aggregation rather than deleting events.

## Metric definitions

- Current storage is the sum of original, display, and thumbnail bytes for media still stored in `Photo` records.
- Recent upload totals remain the positive original/imported bytes recorded during the selected chart period.
- Site-published outcomes and the published-sites graph use the same distinct Website records and first `activatedAt` timestamp. Only current active or trial accounts are included; canceled, deletion-scheduled, disabled, and deleted records are excluded. Repeat publication events no longer inflate either count.
- Acquisition and Content totals count page-view activity in the selected period. Outcomes retain their event totals except Site published, which uses the canonical distinct website count.

## Verification matrix

- Numeric Y-axis labels: main audience chart and all small trend charts.
- Totals: audience activity, signups and activations, MRR, uploaded GB and current storage, sites built and published, attributed website traffic, and cancellations.
- Independent ranges: Acquisition, Content, and Outcomes support 7d, 30d, 90d, and All.
- Duplicate publish regression: a fixture with 207 repeat publish events is replaced by the canonical distinct-website total for every range.
- Empty and low-volume ranges: axes retain a zero baseline and avoid division by zero.

## Verification evidence

- Focused lint and TypeScript passed before deployment.
- Five focused analytics behavior/rendering tests passed.
- The complete automated suite passed: 750 core tests plus 9 React/TSX tests (759 total).
- The production build completed successfully and generated all 204 static pages.
- `git diff --check` passed.

## Production proof

- Commit: `61aca54` (`Add analytics totals and lifetime ranges`).
- Production deployment: `dpl_E5UD4xBqhgD1r33ibeegZhHKvvQ8` (READY).
- Verified at `https://photoview.io/admin/analytics` on 2026-12-15 after a production reload.
- Audience activity displayed numeric Y-axis labels `81`, `61`, `41`, `20`, and `0`, plus `973 page views` and `285 visitor-days` for the selected 30-day graph range.
- Uploads displayed `32.2 GB` as `Total storage currently used`, while preserving the separate `8.9 GB uploaded in 30 days` figure.
- Acquisition, Content, and Outcomes each displayed independent `7d`, `30d`, `90d`, and `All` controls and a period-specific total.
- The final scoped production view displayed `Site published: 5` in both Outcomes and the sites-published graph for 30 days, replacing the former repeated-event total of 207. The earlier unscoped canonical query returned 7; excluding canceled, deletion-scheduled, disabled, and deleted accounts removed two ineligible sites.
- The subscriber website table showed 62 current active/trial websites and explicitly excluded canceled and deletion-scheduled accounts.
- Browser console inspection returned no production errors.
- Final consistency deployment: `dpl_92WNZWSyXAqo2viNBXN7hnTAytrW` (READY), commit `fbcf287`.
