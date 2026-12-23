# iOS gallery-sharing app verification — 2026-12-20

## Requested outcome

- Build one native PhotoView iOS companion app for existing subscribers to browse and share their PhotoView galleries from an iPhone.
- Use PhotoView's existing secure email-link authentication rather than introducing passwords or a second account system.
- Let recipients open shared galleries in the existing web viewer; they must not need the app or a PhotoView account.
- Keep subscriptions and checkout outside the app. The app is a free companion to PhotoView's existing cloud-storage and web-hosting service.

## Existing capability and pre-change evidence

- PhotoView already has a responsive `/mobile/[workspaceSlug]` web companion and native browser share links, but no iOS application project, native account session, or mobile JSON API.
- The web dashboard already creates opaque encrypted `/s/[token]` share links for public, unlisted, and password-protected portfolios.
- The existing magic-link flow creates Auth.js browser sessions only; an iOS app cannot safely reuse those cookies as an API credential.
- Public media delivery already prevents raw storage URLs from being serialized and applies access controls through `/api/media`.

## Protected state

- Existing galleries, photos, videos, privacy, passwords, downloads, ordering, websites, billing, and browser sessions must not change.
- The app may read eligible galleries and create revocable app sessions and opaque share URLs. It must not publish, reclassify, delete, reorder, or upload subscriber content in this release.
- Recipient links must continue using PhotoView's existing public/password access experience.
- No subscriber email, token, image URL, or API credential may be logged or committed.

## External systems

- PhotoView authentication email delivery
- PostgreSQL/Prisma session and login-request records
- Vercel production API and media delivery
- iOS Keychain, Photos/UIActivityViewController sharing, and App Store review
- Apple Developer signing, bundle registration, Universal Links, TestFlight, and App Store Connect remain release gates outside the repository

## Verification matrix

| Scenario | Exact input/state | Surface/component | Pre-change evidence | Expected result | Post-change local | Deployed production | External/provider evidence | Protected-state check | Status |
|---|---|---|---|---|---|---|---|---|---|
| Existing subscriber login | Valid subscriber email | Native sign-in and mobile auth API | No native credential exchange existed | Email link authorizes one device and returns a revocable bearer token | PASS: PKCE vector, callback parsing, Keychain path, Swift compile | Pending | Real email/device exchange pending | No browser session or portfolio data changed | Local pass |
| Unknown email | Unregistered email | Mobile login request | Web flow returned a generic response | Same generic response; no account enumeration | PASS: one generic response and per-client/per-email rate limits verified | Pending | Live email provider pending | No account created by mobile route | Local pass |
| Email scanner | GET authorization link without confirmation | Mobile authorization page | Web flow already protected magic tokens from scanners | Token remains unused until explicit confirmation POST | PASS: GET is read-only; same-origin POST performs exchange | Pending | N/A | No app session created by GET | Local pass |
| Replay | Reuse login request, exchange code, or revoked app token | Auth endpoints | No mobile tokens existed | Login and exchange codes are one-time; revoked/expired session is rejected | PASS: atomic one-time consumption and 64-character bearer validation verified | Pending | N/A | No duplicate active session from replay path | Local pass |
| Gallery listing | Active subscriber with public, unlisted, password, private, archived galleries | Mobile galleries API | Browser-only endpoint | Only share-eligible, non-archived galleries are returned | PASS: policy test, controlled media URLs, TypeScript and production build | Pending | N/A | Query is read-only; privacy/status unchanged | Local pass |
| Secure gallery share | Eligible gallery | Native ShareLink and QR | Web dashboard already creates encrypted `/s/` links | App shares the existing opaque URL and recipient web fallback works | PASS: encrypted share URL mapping, ShareLink and QR compile | Pending | Recipient production path pending | No gallery mutation | Local pass |
| Native viewing | Image and video gallery | SwiftUI gallery and viewer | No native app | Covers load, swipe navigation works, video plays, and failures are recoverable | PASS: simulator build, launch screen visual check, native tests 4/4 | N/A | Real subscriber gallery/device pending | No media mutation | Local pass |
| Offline/slow network | Cached gallery then unavailable API | SwiftUI app | No native app | Last successful gallery list remains visible with an honest offline state | PASS: cache/fallback compiled and offline label present | N/A | Real-device network conditioning pending | No stale writeback path exists | Local pass |
| Account access ends | Canceled, deleted, disabled, or membership-revoked account | Mobile bearer authorization | Browser session revalidates access per request | Native API denies the next request even if token has not expired | PASS: every authorized request revalidates subscriber access and revokes stale sessions | Pending | Production entitlement test pending | No access after entitlement loss by design | Local pass |
| App Store release | Signed archive and review metadata | Xcode/App Store Connect | No iOS target existed | Archive passes and Apple review materials are complete | Pending | N/A | Requires Apple team and App Store Connect | N/A | External gate |

## Completion classification

Implementation is locally verified. Xcode simulator and unsigned Release device builds succeeded, including App Store bundle validation and the assigned 1024px non-alpha icon; native tests passed 4/4; the PhotoView repository suites passed 812/812 and 16/16; TypeScript, focused lint, Prisma validation, migration review, and a production Next.js build passed. Production migration/deployment, real email-to-device authentication, Apple signing, TestFlight, and App Store review remain external release gates.
