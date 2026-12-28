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

Initial UI review did not publish an installer. Release was subsequently explicitly authorized; results follow below.

## Release follow-through and prevention
The founder approved signing and release. The existing narrowly named notarization profile `clickcoach-slipmeter-notary` was identified from the established release configuration and successfully authenticated; no new credentials were created. Developer ID signing uses `Mitchell Russo (N7Q2W549JJ)` (electron-builder requires omitting the certificate prefix).

Future Archive UI reviews must start with the photographer's job: connect their existing account, choose folders, start copying, and see progress. Every step must explain the outcome and the next action without requiring service URLs, tokens, or implementation knowledge. Verify the packaged installer, not only a development preview. A connected account is not evidence that files are protected; show that distinction and require an explicit first backup start.

## Signed release evidence
Both 0.1.1 DMGs accepted by Apple, stapled, validated, and accepted by macOS Gatekeeper as Notarized Developer ID. Intel submission: `3eddf110-a136-48ab-a3a9-db92eb54995c`; Apple Silicon submission: `5e13ac98-f09b-4b94-8b38-27b29cf5959d`. Packaged ASARs both contain version 0.1.1 and the approved connection-code screen without an address field.

Private production objects uploaded under `releases/archive-desktop/0.1.1/`; full remote bytes match local SHA-256 and size. Apple Silicon: 122042553 bytes; Intel: 129326096 bytes. Public manifest updated to these exact immutable objects. Seven download-integrity tests pass. Live website rollout and authenticated download verification pending. Windows remains unavailable; this release covers the two already-supported Mac architectures.

## Publication result and verification boundary
Committed and pushed to main through `4040125` (setup, release manifest, website artifact exclusions, and version label). Final production deployment: `dpl_9s2fUjvbZCM5RKxHKhiFMw838qrg`, `photo-portfolio-251ljasds-mitchrusso-8229s-projects.vercel.app`. Production READY; domain assignment includes photoview.io.

Live authenticated Settings → Archive loaded successfully after the first deployment. It exposed a hard-coded 0.1.0 label; corrected to import the shared release version, linted, committed, and redeployed. During the subsequent Apple Silicon download check, Chrome first reported another extension UI blocking automation, then denied page observation under its URL protocol policy. No bypass was attempted. The final authenticated installer download and final live label confirmation remain pending. This is a published release with Apple/provider integrity evidence, not a claim of completed live end-to-end setup or transfer verification. No real device pairing, subscriber upload, restore, billing, or customer data mutation was performed during these checks. The installed prior app was not replaced automatically.
