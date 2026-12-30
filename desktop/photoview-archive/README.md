# PhotoView Archive Desktop

PhotoView Archive Desktop is the installable macOS and Windows client for one-way folder protection and verified recovery.

## What it does

- Watches only folders explicitly selected by the subscriber.
- Copies supported new and changed files to PhotoView Archive.
- Calculates SHA-256 and CRC64-NVME before transfer; the server verifies the R2 checksum before making an item available.
- Persists transfer state so restarts do not re-upload unchanged files.
- Retries interrupted storage transfers with bounded exponential backoff.
- Polls conservatively for recovery jobs assigned to this paired computer.
- Restores with keep-both or skip-existing by default; overwrite is honored only for a web-confirmed overwrite job.
- Never propagates a local deletion to Archive and never moves, renames, or deletes a local source file.

## Security model

- Pairing uses a source-specific bearer credential created in the authenticated PhotoView Archive dashboard.
- The credential is encrypted with Electron `safeStorage`: macOS Keychain on Mac and DPAPI on Windows.
- The renderer is sandboxed with context isolation and has no Node access.
- The credential is never returned to the renderer after connection and is never placed in a URL.
- Revoking the source in PhotoView immediately prevents future API access.

## Development

```bash
npm install
npm test
npm run dev
```

Click **Connect my account** in version 0.1.3 or later. Your browser opens the account confirmation page, preserving the return path through login when necessary. Confirm the account and computer; return to the app, which connects automatically without copying a code. Add folders and choose **Start backing up**. Connecting alone uploads nothing. Keep the app running for automatic copies. Older apps retain manual-code compatibility under **Settings → Archive → Connect your desktop app**. Release the web migration and approval page before publishing the new signed installer; the download manifest stays at the last approved release until its replacement is signed and verified. Windows remains in validation. See the Archive instructions in Ask AI How To.

## Packaging

```bash
npm run build:mac
npm run build:win
```

GitHub Actions builds separate macOS apps for Apple Silicon and Intel Macs, plus 64-bit Windows setup and portable editions. macOS public distribution requires a Developer ID Application certificate and notarization credentials. Windows public distribution requires an Authenticode certificate. Unsigned artifacts are suitable only for internal testing and must not be presented as production-ready subscriber downloads.

## Release prerequisites

### macOS

- `CSC_LINK` / `CSC_KEY_PASSWORD` for the Developer ID Application certificate, or a certificate installed in the runner keychain.
- Apple notarization credentials supported by electron-builder.
- Validate the final app with `codesign`, `spctl`, and `xcrun stapler validate`.

### Windows

- An Authenticode certificate configured for electron-builder.
- Validate both NSIS and portable artifacts on a clean Windows 11 machine and confirm SmartScreen reputation behavior.
