# Conversion funnel verification — 2026-12-05

## Contract

- Request: make PhotoView's successful trial activation and website publication visible to the consent-gated HeyCatch product analytics funnel, reduce nonessential registration friction, and prevent the dashboard tour's terminal action from becoming a no-op that can attract repeated clicks.
- Affected surfaces: `/register`, `/register/success`, `/website-preview`, the dashboard Tours overlay, HeyCatch's browser SDK, Stripe Checkout return flow, and the existing server-side activation analytics.
- Protected state: subscriber records, billing and Stripe webhook fulfillment, legal acceptances, email verification, campaign attribution, sent email history, website drafts/publications, and analytics consent.
- External systems: HeyCatch browser ingestion, Stripe Checkout/webhooks, Vercel production deployment, and the production PhotoView alias.
- Privacy boundary: no names, email addresses, phone numbers, internal account IDs, verification tokens, coupon codes, or customer content may be sent in the new HeyCatch product events. Events must remain no-ops when optional analytics consent is absent.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Stripe trial activation | Return from completed Stripe Checkout with `session_id` | `/register/success` | Success UI and ad pixels exist, but no HeyCatch product event | One deduplicated `subscription_started` event after the success page loads | Component integration and build pass | Exact commit deployed | Pending a real consented checkout | No billing or subscriber mutation | Deployed; provider receipt pending |
| Coupon/invitation activation | Successful non-Stripe registration response | `/register` | Immediate login redirect occurs before the existing ad-pixel success calls | Track the same event and existing success pixels before navigation | Integration test, TypeScript, and build pass | Exact commit deployed | Pending a real consented activation | Registration response and login flow unchanged | Deployed; provider receipt pending |
| Website publication | Successful authenticated publication response | `/website-preview` | Durable server activation milestone exists, but HeyCatch sees only autocapture | One deduplicated `website_published` browser event per successful publication action | Integration test, TypeScript, and build pass | Exact commit deployed | Pending a real consented publication | Draft/publication payload unchanged | Deployed; provider receipt pending |
| Repeat/refresh | Refresh success page or double-click publish/tour | Analytics helper and Tours overlay | No product-event dedupe; completed tour keeps an active terminal button | Session dedupe prevents repeated analytics; tour terminal action closes explicitly | Behavioral regressions pass | Exact commit deployed | Pending live customer action | No duplicate billing/publication | Deployed; provider receipt pending |
| Registration entry | New visitor on `/register` | Registration contact step | First step asks name, email, use case, and marketing preference | First step asks only name and email; optional profile/marketing questions are absent from registration | Server-rendered UI regression passes | Exact commit deployed | N/A | Email verification and legal acceptance remain required | Deployed |
| Analytics declined | Visitor has not granted or has withdrawn optional analytics consent | HeyCatch SDK | SDK is initialized opt-out by default and consent manager controls opt-in | New calls remain no-ops and store no personal data | Granted, denied, cookie fallback, and blocked-storage regressions pass | Exact commit deployed | Pending live receipt from a consented action | Consent behavior unchanged | Deployed; provider receipt pending |
| Tour completion | Advance through final guided-tour step and click terminal action | Tours overlay | `currentStep` can continue above `steps.length`, leaving an unchanged completed panel | First final click shows completion; next terminal action closes the tour; no unbounded step state | Boundary and out-of-range regressions pass | Exact commit deployed | N/A | Tour destinations and content unchanged | Deployed |

## Evidence log

- Baseline commit: `ad260e449e2474e1c3a4cda50741fbcae0bae366` in worktree `photoview-ron-private-link-fix`.
- Pre-change inspection: `instrumentation-client.ts` initializes HeyCatch with `optOutCapturingByDefault: true`; `privacy-consent-manager.tsx` is the sole opt-in/opt-out controller; no PhotoView code calls `analytics.trackEvent`; `/register/success` contains only Reddit and Meta conversion components; the Tours footer always increments `currentStep`, including after completion.
- Existing durable server analytics already records `TRIAL_STARTED`, `SITE_PUBLISHED`, and `PAID_CONVERSION`. This change supplements browser product analytics without replacing or mutating that system.
- Focused before/after regression: failed before implementation because the product-event module did not exist; passes after implementation with five conversion-funnel scenarios.
- Full suite: 611 main tests plus five TSX tests passed with zero failures.
- Static checks: `npx tsc --noEmit` passed. Targeted ESLint passed with zero errors and two pre-existing navigation warnings. Repository-wide ESLint remains red only for the pre-existing Adobe Bridge JSX parser error and `tests/public-gallery-sharing.test.ts` display-name error.
- Production build: `npx next build --webpack` passed, including TypeScript, 297 static pages, and route collection. Turbopack could not bind its sandbox worker port; Webpack provided the production build proof.
- No database schema, webhook, billing, subscriber, email, website publication payload, or persistent customer record was changed by local verification.
- Deployment: Git commit `d2a5f3fcb3bc83b162ed5938c9f6dea6658926ed` (`Measure and streamline conversion funnel`) was pushed to `origin/main` and built by Vercel as deployment `dpl_96BiaSAzi8mBShnRKg6fNCnftQP2`.
- Vercel proof: the deployment reports `READY`, `PROMOTED`, target `production`, source branch `main`, and the exact commit SHA above. Its assigned aliases include `photoview.io`, `www.photoview.io`, and the production wildcard.
- Provider boundary: no synthetic subscriber, billing, or publication action was created in production. HeyCatch event receipt and the dashboard selection of `subscription_started` as the paid/success goal therefore remain pending a real consented customer action and dashboard confirmation.

## Completion gate

- Direct proof: local pass and exact production artifact deployed.
- Adversarial expansion: local pass for repeated actions, out-of-range tour state, denied/withdrawn consent boundary, cookie fallback, and blocked browser storage.
- Production proof: deployment `dpl_96BiaSAzi8mBShnRKg6fNCnftQP2` is ready and promoted at the PhotoView production aliases.
- External proof: HeyCatch receipt and goal selection remain pending; no production customer action was manufactured for verification.
- Classification: correction deployed; external HeyCatch receipt and dashboard goal selection remain pending.
