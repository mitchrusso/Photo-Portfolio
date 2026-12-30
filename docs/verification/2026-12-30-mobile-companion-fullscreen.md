# Mobile Companion direct full-screen entry

Requested outcome: a portfolio selected from the saved Mobile Companion opens immediately as an image-first presentation, with swipe, visible previous/next arrows and a top-left return to the same portfolio list.

Implementation: the validated `/mobile/...` return path already carried by companion links enables `mobileCompanion` on the shared PublicGalleryView. Ordinary gallery links retain their existing opening behavior. No new desktop website template is necessary. Existing saved companion links receive the new behavior when this code is deployed. The cover/first presentation image opens without an additional lightbox tap. Companion arrows remain available even where ordinary website navigation arrows were hidden. Top-left return retains selected-portfolio query parameters. Access checks still precede the viewer. Empty and locked views do not lock body scrolling.

Verification:
- Local Chromium browser, isolated synthetic gallery: portfolio tap opens modal immediately with Photograph 1; Next shows Photograph 2; Previous restores Photograph 1; top-left returns to test portfolio list.
- 390×844 viewport screenshot inspected: black full-viewport viewer, image contained without cropping, previous/next controls and top-left back, no caption/filename clutter in the viewer.
- Locked and empty local fixture: no dialog, body scrolling not locked.
- Behavioral component tests: initial modal, first image, arrow navigation, filtered return URL, swipe, pinch not treated as swipe, ordinary-link behavior, protected/empty cases. Two regressions fail against the prior implementation; all three pass after correction.
- Node suite: 881 passed, zero failed.
- TypeScript and focused ESLint passed before final build.

Limitations: browser uses an isolated component fixture; the earlier database-backed local preview gallery is unavailable (empty listing/404), so production account navigation has not been exercised. Swipe was exercised through the actual component's touch handlers in isolated tests, not a physical iPhone gesture. Full-screen means filling the web viewport; browser chrome depends on Safari/home-screen mode. No subscriber data, access policy, published website or native iOS build changed. Not committed, pushed or deployed.

Final checks: all eight rendering-test files passed (32 tests), Node suite passed (881 tests), and the Webpack production build completed successfully including TypeScript and static generation. Correction implemented; physical iPhone and deployed saved-link verification remain pending.
