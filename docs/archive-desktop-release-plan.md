# PhotoView Archive Desktop release plan

## Subscriber workflow

1. In PhotoView, the subscriber opens **Settings → Archive** and creates a desktop pairing for a named computer/folder source.
2. PhotoView displays the source-specific token once.
3. The subscriber installs PhotoView Archive on macOS or Windows, pastes the token, and chooses approved folders.
4. The app scans locally, excludes unsupported/oversized/configured files, and queues supported new or changed files.
5. Each file is SHA-256 and CRC64-NVME hashed locally, copied directly to R2 through a short-lived signed upload URL, and marked available only after server-side size/type/CRC verification.
6. Local originals remain in place. Local deletion is never propagated.
7. Recovery jobs created in the web dashboard are claimed only by the assigned paired computer and restored with checksum verification.

## Release gates

- Behavioral engine tests pass on Linux, macOS, and Windows runners.
- Separate macOS DMG/ZIP builds run on Apple Silicon and Intel, are Developer ID signed, notarized, stapled, and accepted by Gatekeeper on clean Macs.
- Windows NSIS/portable artifacts are Authenticode signed and tested on a clean Windows 11 machine.
- Pair, initial scan, changed-file versioning, pause/resume, restart recovery, offline retry, source revocation, and restore destination workflows pass against an isolated authorized test account.
- CPU/network usage remains bounded on a 50,000-file folder and does not poll PhotoView more often than the configured schedule plus a 60-second recovery check.
- Existing subscriber files, billing, plans, and Archive records remain unchanged during release testing.

## Rollout

1. Internal build for Mitch's authorized test account.
2. Five-subscriber private beta with diagnostics enabled locally and no automatic app updates.
3. Signed public beta download links in the Archive panel.
4. General availability after 14 days without integrity, duplicate, restore, or credential incidents.
