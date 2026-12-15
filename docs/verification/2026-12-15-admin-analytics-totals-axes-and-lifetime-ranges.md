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
- Site-published outcomes use distinct, non-deleted Website records with an `activatedAt` timestamp. Repeat publication events no longer inflate the count.
- Acquisition and Content totals count page-view activity in the selected period. Outcomes retain their event totals except Site published, which uses the canonical distinct website count.

## Verification matrix

- Numeric Y-axis labels: main audience chart and all small trend charts.
- Totals: audience activity, signups and activations, MRR, uploaded GB and current storage, sites built and published, attributed website traffic, and cancellations.
- Independent ranges: Acquisition, Content, and Outcomes support 7d, 30d, 90d, and All.
- Duplicate publish regression: a fixture with 207 repeat publish events is replaced by the canonical distinct-website total for every range.
- Empty and low-volume ranges: axes retain a zero baseline and avoid division by zero.

## Verification evidence

- Focused lint, TypeScript, and five analytics behavior/rendering tests passed before deployment.

## Production proof

Pending deployment verification.
