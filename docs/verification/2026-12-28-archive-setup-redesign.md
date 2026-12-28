# Archive desktop setup redesign

## Intended user job
An existing subscriber connects their computer to their private Archive, selects local folders, and explicitly starts automatic copying. They should not need to understand service URLs or bearer tokens. This revision retains the existing revocable connection-code mechanism instead of introducing new account authorization infrastructure.

## Changes
- Removed the editable PhotoView address from normal setup; the renderer uses https://photoview.io.
- Renamed token to connection code, explained its upload/recovery permissions and privacy, and provided exact instructions matching the current web dashboard labels.
- Browser-opening action now reports the next step; connection errors retain the entered code for retry; successful connection clears it.
- Connection starts paused. Folder selection also pauses synchronization before adding a root. The explicit Start backing up action resumes and scans; it rejects an empty or fully disabled folder selection.
- Stopped calling an idle connection “Protected.” Added explicit hidden-state styling so CSS layout cannot reveal hidden setup/workspace panels.
- Fixed a null-engine error in failed connection startup.
- Prepared desktop version 0.1.1; public download manifest remains 0.1.0 until a signed release exists.

## Verification and limits
An unsigned Apple Silicon application package built successfully with the locked desktop dependencies installed in the isolated worktree. It is a local verification artifact, not a subscriber-ready installer.

19 desktop tests pass, including renderer failed-code/retry, successful connection-to-folder transition, and existing paused queue/no-upload-before-resume coverage. JavaScript syntax and whitespace checks pass. Native Electron preview of the real renderer visually checked at 1220×900: all setup instructions, code field, and action visible with no horizontal overflow. Preview uses an isolated profile and mocked connection API; it does not authorize a device or upload subscriber files.

Apple signing/notarization is not complete. Automatic approval review rejected a broad Keychain metadata lookup to discover the prior notarization profile; no credentials were returned and no alternate credential lookup was attempted. A narrowly identified signing profile and authorization are required before publishing the replacement installer. The installed 0.1.0 app and public download were not replaced by this UI work.
