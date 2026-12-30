# Desktop account connection — reopened 2026-12-30

## Contract
Mitch's downloaded Mac app sends him to general Archive settings to find a buried code. Prior onboarding copy and help checks did not verify the installed-app-to-authenticated-browser handoff. Replace the primary manual-code flow with browser account confirmation and automatic desktop continuation. Preserve existing connections, Archive files, folders, billing, and upload state. Connecting must leave uploads paused.

Affected chain: Electron renderer/preload/main, authenticated web approval page, login return path, durable expiring connection request, ArchiveSource credential registration, desktop validation and OS-protected credential storage, installer/version/download release, help guides. Tests must cover repeat approval, wrong account, expired/revoked requests, polling outages, retry, and pre-existing manual connections. No production credentials or customer files may be altered to test this.

Publication/install verification remains pending until the new web code, migration, and signed installer are released together. Existing downloaded apps cannot gain the new flow from a website-only deployment.

## Implemented
- New primary desktop action: Connect my account. Opens a dedicated browser account-confirmation page, then polls for approval and continues to folder selection automatically. No credential enters a browser URL or renderer.
- A ten-minute durable connection request stores only a hash of the desktop-held credential. Browser approval creates one scoped ArchiveSource transactionally with an audit record. Repeated approval is idempotent; another workspace cannot claim an approved request. Existing connections are not rotated.
- Browser login preserves the exact connection return path and uses task-specific wording. Confirmation displays the account and computer, offers account switching, and does not automatically authorize access on page load.
- Desktop handles timeout, offline retry, duplicate actions, and cancellation. Both browser and older manual connections persist paused settings before saving the credential; no upload starts merely by connecting.
- Older-app code controls moved immediately below the upload-method overview, with clearer wording and an expandable legacy setup. Help and tours updated for version 0.1.3 while preserving older-app instructions.

## Evidence so far
- Live read-only Chrome inspection of Mitch's open subscriber Archive page confirmed published 0.1.2 and the buried Create pairing controls below the inventory. No production source or file was modified.
- 898 web tests and 32 rendering tests passed. 39 desktop tests passed, including seven browser connection scenarios and an IPC/storage/paused-state check. TypeScript, targeted lint, and the production webpack build passed.
- Isolated Postgres: simultaneous approval, same-account retry, cross-account rejection, revoked/expired request handling, transaction rollback, and zero uploaded files passed. Disposable test records cleaned up.
- Local production-build HTTP: request creation, durable pending record, authenticated polling, wrong-credential rejection, unauthenticated approval (401), cross-origin approval (403), expiration (410), and login return redirect passed. These did not fabricate a subscriber session or send email.
- Browser: actual signed-out connection route preserved request ID through login and displayed desktop-specific instructions. Renderer layout preview used the real desktop HTML/CSS with explicitly simulated state; 1265px viewport had no horizontal overflow. It is not a live authorized connection test.
- Existing Developer ID signing identity available. Packaging initially failed because external node_modules symlinks are not supported; installed the locked desktop dependencies locally. Signing must run from the desktop directory to resolve entitlements.

## Publication boundary
New schema applied only to isolated localhost Postgres. No production migration, deployment, installer upload, or download-manifest change has occurred. New source version is 0.1.3; published manifest remains 0.1.2. Signed release and real authenticated installed-app/browser handoff remain pending. Keep this incident open until those are verified together.

## Final local release checks
- Traced the email-link confirmation handler as well as the login page. Found its staff-role redirect could abandon a desktop connection; added a narrowly scoped desktop-return exception while preserving ordinary staff admin landing. Behavioral tests cover USER, SUPPORT, and SUPERADMIN. Updated two old source-text assertions to reflect the intentional helper/copy changes; full 898-test suite then passed.
- Added a failed-local-settings-save check: no credential is stored and no upload engine starts after the failure. All 39 desktop tests passed.
- Final website webpack build, TypeScript, lint, and whitespace checks passed after the email-return fix.
- Apple Silicon 0.1.3 packaged source matches current main, preload, connection controller, renderer HTML and JavaScript. macOS codesign deep/strict verification passed with access to system trust services; the restricted-process check had misleadingly returned invalid signature.
- Automatic approval review rejected Apple notarization submission: uploading this new proprietary installer to Apple requires explicit approval for the artifact/destination. No notarization submission occurred. Do not bypass this rejection. Apple Silicon DMG SHA-256 before notarization: 9919b38bc09f1410dae18be5ead781ecce1e16bf213899fb763c67e47c586584.
- Intel packaging is being regenerated because its first package predated the final paused-settings save ordering. Do not publish the stale first Intel artifact.

Release sequence after approval: notarize/staple and verify final Mac artifacts; publish the additive web migration and matching approval routes from a reviewed baseline; publish immutable verified installers and update the download manifest; verify the authenticated installed-app handoff with the user's explicit computer-connection confirmation. No production changes or new live device grant have been made during this task.

## Installer preparation completed
Both final Mac installers are built. Deep/strict app signature checks and strict DMG signature checks passed. Both ASAR packages match the current connection controller, main process, preload, and renderer source. Intel final DMG SHA-256 before notarization: 9c1410b4798acc346abd221d838b7f57d3fc53e588b9b87a787ae071fffcff86. Apple Silicon hash remains as above. No installer has been uploaded to Apple or production. Approval is requested for Apple notarization and coordinated release; live installed-app verification remains pending.

## Approved release preparation
User explicitly approved submitting both installers to Apple, releasing app and website, and testing the full connection flow. Apple accepted arm64 submission 959bafd2-33d6-4b9d-9f3a-92385747a898 and x64 submission 20390aeb-e445-42ea-b224-6970c0443d30. Both tickets were stapled and validated.
Production dashboard confirmed photo-portfolio, main b2a12e4a, with photoview.io among its assigned domains. Production publishes automatically on main pushes. Vercel connector lacks project access and the CLI session is absent; no new CLI access grant was accepted. Existing browser dashboard remains available.
Release isolated on agent/desktop-account-release from origin/main, carrying only this desktop-connection change, not the unrelated template/help overhaul on the development branch. Three documentation conflicts were resolved against the production baseline: updated desktop README and AI Help paragraph; omitted the not-yet-present feature-help-guides module.
Isolated baseline verification: production webpack build passed with required font network access; 28 render tests passed. 874 Node tests ran: 859 passed, 15 failed. All 15 same failures reproduced on unchanged b2a12e4a in a separate worktree (stale Archive/hero source assertions and missing VM-test alias mocks). The new login-path tests pass. Earlier 898/39 results describe the development branch, not this isolated production baseline. No newly failing test was introduced.
Installer upload initially encountered expired Cloudflare OAuth (refreshed through existing Wrangler session), then an interrupted connection. No download manifest has changed until uploaded full-file integrity verification succeeds.
