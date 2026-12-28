# PhotoView Archive desktop verification — 2026-12-27

## Contract

- Outcome: macOS and Windows desktop clients copy approved new/changed Archive files, preserve local originals, survive interruptions/restarts, and restore verified copies to the intended destination.
- Components: desktop UI, encrypted credential store, watcher/scanner, durable local index, checksum/upload client, paired-device API, R2 signed uploads, recovery job polling/reporting, packaging workflow.
- Protected state: subscriber files, Archive records, billing, plans, credentials, production storage, and unrelated application records must not change during local verification.
- External systems: PhotoView API, R2, macOS Keychain, Windows DPAPI, Vercel, Apple signing/notarization, and Windows Authenticode. Local stress tests replace PhotoView/R2 with isolated mocks.
- Baseline commit: `4c97dd06b682cc3f498f039fc3459135f492d05d`.
- Candidate commits: `cfd9b524` and `2d17197d`, plus the verified storage-transfer correction recorded below.

## Scenario matrix

| Scenario | Exact input/state | Surface/component | Expected result | Local evidence | Production/provider | Protected state | Status |
|---|---|---|---|---|---|---|---|
| Tiny supported file | 1-byte DNG | scan → checksum → upload → durable index | copied once; original unchanged | 1 byte streamed; original retained; desktop stress test passed | Mock only | Temporary fixture only | Pass |
| Empty/unsupported | 0-byte NEF and TXT | scanner/policy | no upload; originals unchanged | neither file prepared; both originals retained | Mock only | Temporary fixture only | Pass |
| Large streaming | sparse 5 GiB PSB | checksum/upload streams | exact byte count; less than 512 MiB RSS growth; original unchanged | 5,368,709,120 bytes streamed in 11.9s; peak RSS growth 106 MiB; original retained | Mock only | Temporary fixture only | Pass |
| Maximum boundary | 5 GiB PSB and 5 GiB + 1 byte TIFF | desktop policy/queue | exact limit streams; oversized rejects once across repeated scans | exact limit uploaded; over-limit file warned once; shrinking it to 1 byte made it eligible | Mock only | Temporary fixture only | Pass |
| High file count | 3,000 XMP files | recursive scan/dedup queue | 3,000 unique queue entries | 3,000 unique entries after initial and repeated scans; 543ms stress case | Mock only | Temporary fixture only | Pass |
| Mid-transfer change | CR3 changed after first stream | change detection/versioning | original stays changed; second version uploads | two verified transfers; second used `replace`; latest local bytes retained | Mock only | Temporary fixture only | Pass |
| Interrupted network | two failed streams then success | retry/backoff | one prepared slot; bounded retry; final success | one prepared slot, two bounded retries, one verified completion | Mock only | Temporary fixture only | Pass |
| Restart | unchanged TIFF then modified TIFF | durable local index | unchanged skipped; changed version replaces | normal desktop suite passed | Mock only | Temporary fixture only | Pass |
| Restore | nested archived DNG | recovery/checksum/path | correct folder, no duplicate filename directory | normal desktop suite passed | Mock only | Temporary fixture only | Pass |
| Signed-upload contract | DNG plus 16 MiB TIFF | prepared media type, byte length, signed R2 PUT | storage receives the exact prepared type and explicit length | regression test asserts both headers | Preview API + configured R2 | Developer sandbox only; fully reconciled | Pass |
| Provider upload and restore | 1-byte DNG plus 16 MiB TIFF | protected preview → paired device → R2 → inventory → recovery job → desktop restore | both files verify, list, restore, and match original SHA-256 | 16,777,217 bytes uploaded and restored; 2 files; 0 failures | Deployment `dpl_5oFzokhQ3uioqupzRe34HuPNPZji` + configured R2 | Temporary objects/rows removed; sandbox returned to 0 bytes | Pass |
| Legacy web server | heartbeat returns 404 | startup compatibility | sync starts; further heartbeat polling stops | normal desktop suite passed | Current production-compatible | No production write | Pass |
| Full application | all PhotoView tests/type/lint/build | shared repository | no regression | 842 core + 18 interface + 16 desktop + 4 stress tests passed; TypeScript, changed-route lint, and optimized 224-page build passed | No deploy | No production write | Pass |
| Packaged payloads | Mac x64/arm64 and Windows x64 | Electron packaging/ASAR | corrected provider-transfer code included | all three ASAR payloads inspected and contain the prepared media type plus explicit byte length | Local/cross-build only | Isolated profile | Payload pass; distribution held |
| Dependency audit | production desktop dependencies | npm advisory database | no known production vulnerability | `npm audit --omit=dev`: 0 vulnerabilities | npm advisory service | No application state | Pass |

## Anomalies found and disposition

- Repeated scheduled scans counted and warned about the same unchanged file above 5 GiB every time. The scanner now fingerprints an oversized file and reports it once per unchanged version. If that file changes—or is reduced below the limit—the fingerprint is cleared and the new state is evaluated normally.
- The first Windows portable packaging pass left a pre-existing artifact timestamp in place. That output was quarantined and rebuilt from an absent target; the rebuilt file has a new size, timestamp, and SHA-256 digest.
- The packagers correctly reported that all installers are unsigned. That is not treated as a passing release-signing result and remains an explicit gate below.
- The provider-level release test exposed two transfer-contract failures hidden by mocks: streamed uploads omitted `Content-Length`, producing HTTP 411, and the desktop recomputed a generic DNG media type instead of using the server-prepared media type. The desktop now sends the exact prepared media type and an explicit byte length. A regression test covers both headers, and the same real-provider scenario then passed for upload, inventory, restore, and byte integrity.
- The corrected Mac x64 and arm64 bundles were rebuilt and signed by `Developer ID Application: Mitchell Russo (N7Q2W549JJ)`. Outside the restricted build sandbox, `codesign --verify --deep --strict` validates both bundles; Gatekeeper rejects them only as `Unnotarized Developer ID`. The rebuilt Windows x64 setup and portable executables contain the corrected payload but have no configured Authenticode certificate. None of these four files is approved for subscriber distribution yet.

## Remaining release gates

- Native clean-machine validation on Windows 11.
- Developer ID signing, notarization, stapling, and Gatekeeper validation for both Mac architectures.
- Authenticode signing and SmartScreen validation for Windows builds.
- Production deployment and alias verification after the signed installers pass their platform gates.
