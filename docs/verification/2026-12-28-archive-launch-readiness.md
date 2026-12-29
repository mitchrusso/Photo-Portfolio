# Archive launch readiness review

## Outcome
Not ready for unrestricted public launch. Review only: no application changes, billing changes, subscriber file changes, or deployment performed.

## Verified findings
- Live unauthenticated activation endpoint returned HTTP 503: "Archive self-service setup is not enabled yet. Approved accounts can be enabled by PhotoView without starting a charge." No authenticated checkout or charge was created.
- Desktop restore OVERWRITE deletes the existing destination before downloading and verifying its replacement (desktop/photoview-archive/src/sync-engine.mjs:477). An isolated disposable-file test simulated download failure and returned FAILED with originalPreserved=false. No subscriber files were involved. The normal dashboard exposes Keep both and Skip existing, limiting exposure, but the underlying API/desktop overwrite path exists and must be repaired before enabling it.
- AI help still describes desktop sync as in development and promises interrupted-transfer resume. Mac 0.1.1 release evidence exists, while current upload retries restart the whole file rather than resume transferred bytes.
- Windows release remains withheld pending native validation and signing. Mac availability does not establish Windows readiness.

## Checks run
- Desktop suite: 19/19 passed.
- Archive storage/integrity suite: 29/29 passed; includes source assertions, not exclusively end-to-end behavior.
- Stress suite: 4/4 passed, including 5 GiB streaming and 3,000-file queue checks against simulated storage. Log: /tmp/photoview-readiness-stress.log.
- Separate adverse overwrite test revealed the data-loss defect above despite the passing suites.
- Prior recorded real provider verification used a protected preview and disposable sandbox with 1-byte DNG plus 16 MiB TIFF, not a current-production multi-gigabyte launch acceptance test.

## Remaining launch work, in priority order
1. Fix overwrite recovery to preserve the original until the replacement is downloaded and verified; add failed-download and failed-verification regression coverage.
2. Verify current released Mac app and live service end to end: download/install, pairing, select folder, upload, changed-file handling, pause/restart/network failure, quota behavior, revoke, restore, exact-byte comparison, and storage reconciliation. Use disposable fixtures and the authorized test account.
3. Complete and verify subscriber activation: launch waiver dates/eligibility, Premier waiver, ordinary setup fee path, and upgrade path. Do not enable charging merely to test. No automatic 30-day launch campaign was found in the reviewed provisioning paths.
4. Choose launch scope honestly: browser and validated Mac first; Windows only after signed native install and workflow validation. Align all download and help copy.
5. Resolve large-file retry expectations: current retries restart whole files. Implement resumability or disclose the actual behavior rather than promise it.
6. Update AI help and website documentation; simplify the website half of device pairing to match the desktop onboarding. Confirm operational cleanup/integrity schedules, quota/version accounting and monitoring in the deployed environment.
7. Use a small controlled subscriber pilot with explicit restore/integrity exit criteria before broad promotion. Existing documents contain differing pilot durations; do not treat either as a newly agreed requirement.

## Scope exclusions and uncertainty
An independent secondary backup copy was deferred by the user and is not a missing launch requirement. Pricing changes remain a business decision; this review did not change prices or establish fresh per-tier margins. No broad claim of production safety, Windows readiness, or successful customer activation is supported by these checks.

## Implementation acceptance contract
Proceed authorization: repair launch gaps without enabling public activation until release proof exists. Preserve subscriber data, credentials, pricing, approvals and local originals. Recovery must preserve existing destination bytes on download, checksum, or commit failure; keep-both must not overwrite a file created during download; skipped files must not trigger downloads. Test isolated filesystem fixtures, full desktop checks, and stress tests before packaging. Released app/live provider validation remains a separate gate.

## Follow-through (2026-12-29)
- Recovery correction implemented: verified temporary file is atomically renamed over an overwrite destination only after byte count and SHA-256 match; no pre-download unlink. Non-overwrite recovery uses no-clobber publication, protecting files created while the download runs. Unique exclusive temporary files avoid stale partial collisions.
- Added eight behavioral recovery regressions. Pre-change targeted run failed four of six cases; corrected desktop suite passes 27 tests. Four stress tests pass. Core suite 851 passes, interface suite 19 passes, TypeScript and changed-file lint pass. The npm script's tsx CLI IPC was blocked locally; the identical interface list passed using node --import tsx.
- Added date-bound 30-day launch waiver policy with two boundary tests, applied through existing auditable waiver service. Public activation flag remains OFF; launch date remains unset. No prices or actual fees changed. Pending checkout and real activation remain provider acceptance gates.
- Clarified web connection-code instructions and AI help; entire-file retry limitation is explicit.
- Live normal Chrome session confirmed mitchrusso@yahoo.com Archive accessible. Uploaded a clearly labelled 64 MiB disposable transfer fixture through Select Files → Upload. UI shows Verified, 1 active file, 64 MB Archive use. No photographer image was modified. Restore test in progress.
- Prepared desktop version 0.1.2; current public download manifest still points to 0.1.1 until artifact release verification completes.
- Live browser recovery completed: normal Restore a copy → Begin recovery displayed 100% / Recovery complete. Downloaded /Users/mitchrusso/Downloads/PhotoView-launch-test-64MiB.tiff matches the original SHA-256 9b9e1e6e9559bebca8170b5b6d07ac616553780e8c8262f28308415af448dbd9; original local fixture and 1 active Archive copy remain. The 64 MiB fixture remains labelled in the account for follow-up testing; no permanent deletion was attempted.
- Four isolated actual provisioning-service tests pass: launch waiver, Premier waiver, already-paid preservation, inactive subscription rejection. These use a fake database and no Stripe credentials, and are not evidence of a live payment or durable production waiver.
- Intel 0.1.2 notarization accepted: 36a486cf-7012-466e-961f-b00e9d438229. Apple Silicon submission pending.
- Operational schedule inspection confirms hourly /api/storage/cleanup invokes stale upload cleanup, expired file cleanup and integrity sampling. Production execution and backlog reconciliation remain unverified; the cleanup endpoint was not invoked as a test because it can delete real subscriber data.
- Final recovery publication uses exclusive copy rather than hard links so removable-drive formats are not required to support hard links. Overwrite still uses verified same-directory rename. Installer candidates notarized before this final change are superseded and are not published.
- Production compile succeeded using webpack. Default Turbopack cannot resolve this worktree's external node_modules symlink; the first webpack attempt lacked network access for Google Fonts, and the network-enabled compile passed. No migration script ran.
- Invalid configured launch dates now fail closed rather than accidentally starting a paid checkout; added an isolated service regression.
- Live browser refresh/re-entry confirmed the uploaded fixture and restore-history counter persist.
- Native inspection of /Applications/PhotoView Archive.app shows the older address/token onboarding and Not connected. Publishing 0.1.1 did not replace this installed app. No new device grant or folder watch was created during this review. A live desktop connection and fresh current-version workflow still need explicit verification.
- Changes saved as 3a6fd98 on agent/archive-launch-safety and pushed; main unchanged. Preview dpl_2WyVQFA1UjBgEoByr9jELdN1EDnv is READY at https://photo-portfolio-8lt9f2fpq-mitchrusso-8229s-projects.vercel.app (protected). Preview status alone does not prove authenticated activation or UI interaction.

## December 29 — installed desktop screen recurrence
- User reported the old token/address onboarding screen. The actual `/Applications/PhotoView Archive.app` was version 0.1.0, despite newer source/release assets. Backed up that bundle under `Documents/Codex/2026-12-29/archive-release-backup` before replacing it; no user settings or archive data removed.
- Installing the existing signed/notarized 0.1.1 exposed another native startup defect: a blank body and “Checking connection”. Native DevTools showed `No handler registered for archive:get-state`.
- macOS activation could create a window before async credential initialization registered IPC handlers. Credential loading also unnecessarily queried the OS vault before checking whether a saved credential existed (none existed on this Mac).
- Corrected activation ordering and skip vault access for absent/empty saved credentials. Existing encryption remains unchanged. Added missing/empty credential tests plus a startup race regression executing the real initialization/activation code with delayed credentials.
- All 29 desktop tests passed after credential fix; the additional startup race regression passed independently. Previous 0.1.2 packaging candidates are superseded by the startup-corrected rebuild. Actual installed-screen verification is still pending at this point; no completion or broad launch claim.
- Final startup-corrected desktop suite: **30/30 passing**. Packaged Intel and Apple Silicon startup, renderer, and recovery files match tested source.
- Apple notarization accepted corrected Intel submission `4af24b1c-7deb-4059-af01-4072614cb402` and Apple Silicon submission `bc93fe31-af42-4bc8-86af-d0823e851a87`. Installed `/Applications/PhotoView Archive.app` is **0.1.2**, with valid strict code signature and Gatekeeper accepted Notarized Developer ID.
- **Actual installed UI verified twice**, including quit/relaunch: approved “Your photo folders. A private cloud copy.” design, three setup steps, explained connection code, no PhotoView address field or token label, and functioning initial Not connected state. Left corrected app open for Mitch. No account credential, approved folder, or archived original changed by this installation.
- Public download manifest remains 0.1.1; corrected installers are locally built/notarized but not yet published through the website. This installed-screen correction is verified; broad Archive launch readiness and the remaining live desktop transfer checks are still open.
