# PhotoView Archive desktop verification — 2026-12-27

## Contract

- Outcome: macOS and Windows desktop clients copy approved new/changed Archive files, preserve local originals, survive interruptions/restarts, and restore verified copies to the intended destination.
- Components: desktop UI, encrypted credential store, watcher/scanner, durable local index, checksum/upload client, paired-device API, R2 signed uploads, recovery job polling/reporting, packaging workflow.
- Protected state: subscriber files, Archive records, billing, plans, credentials, production storage, and unrelated application records must not change during local verification.
- External systems: PhotoView API, R2, macOS Keychain, Windows DPAPI, Vercel, Apple signing/notarization, and Windows Authenticode. Local stress tests replace PhotoView/R2 with isolated mocks.
- Baseline commit: `4c97dd06b682cc3f498f039fc3459135f492d05d`.
- Candidate commit: `cfd9b524` before stress-test additions.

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
| Legacy web server | heartbeat returns 404 | startup compatibility | sync starts; further heartbeat polling stops | normal desktop suite passed | Current production-compatible | No production write | Pass |
| Full application | all PhotoView tests/type/lint/build | shared repository | no regression | 842 core + 18 interface + 15 desktop + 4 stress tests passed; TypeScript, changed-route lint, and optimized 224-page build passed | No deploy | No production write | Pass |
| Packaged payloads | Mac x64/arm64 and Windows x64 | Electron packaging/ASAR | current streaming and warning-dedup code included | all three ASAR payloads inspected; Mac arm64 launched with isolated profile | Local/cross-build only | Isolated profile | Pass with native Windows gate |
| Dependency audit | production desktop dependencies | npm advisory database | no known production vulnerability | `npm audit --omit=dev`: 0 vulnerabilities | npm advisory service | No application state | Pass |

## Anomalies found and disposition

- Repeated scheduled scans counted and warned about the same unchanged file above 5 GiB every time. The scanner now fingerprints an oversized file and reports it once per unchanged version. If that file changes—or is reduced below the limit—the fingerprint is cleared and the new state is evaluated normally.
- The first Windows portable packaging pass left a pre-existing artifact timestamp in place. That output was quarantined and rebuilt from an absent target; the rebuilt file has a new size, timestamp, and SHA-256 digest.
- The packagers correctly reported that all installers are unsigned. That is not treated as a passing release-signing result and remains an explicit gate below.

## Remaining release gates

- Native clean-machine validation on Windows 11.
- Developer ID signing, notarization, stapling, and Gatekeeper validation for both Mac architectures.
- Authenticode signing and SmartScreen validation for Windows builds.
- Authorized isolated-account end-to-end upload/restore against production providers.
- Production deployment/alias verification is out of scope until the user authorizes release.
