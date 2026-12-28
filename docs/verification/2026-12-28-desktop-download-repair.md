# Mac installer download repair

## Outcome and boundary
An active subscriber must be able to download the approved Apple Silicon and Intel Mac installers from Settings → Archive. Preserve subscriber media, Archive inventory, billing, and permissions. Installer binaries are unchanged.

## Cause
The approved installers existed only in `photoview-archive-pilot-2026-12-26`. Production uses `photoviewpro-media`; its Apple Silicon release object was missing. The signed-in production browser reproduced the reported verification error. Earlier local route tests used pilot storage and did not verify this production boundary.

## Repair
Copied only the two manifest-approved version 0.1.0 DMGs into the private production release namespace. Independently downloaded and SHA-256 checked the production copies: arm64 122,040,803 bytes; x64 129,313,566 bytes. No subscriber records or files changed. Existing production objects are never overwritten by the publication script.

Cloudflare management uploads do not provide the native S3 SHA-256 field. The download route now hashes the actual stream against the pinned release SHA-256 when this field is absent. Existing mismatched checksums still fail closed. Byte counts, truncated transfers, corruption, and interrupted streams are rejected. This fallback reads the installer before issuing a signed URL, adding verification latency but no extra persistent copy or new service.

## Checks
29 focused tests passed, including seven integrity cases; scoped lint passed. Initial typecheck in the fresh worktree lacked the generated Prisma client; generated it and reran successfully. Production build passed.

Live deployment `dpl_pME2dm1aXnqr2dECjaYnce5m5cZV` was promoted to photoview.io. In Chrome, signed in as mitchrusso@yahoo.com, Settings → Archive → Apple silicon opened the Save dialog and completed a 122,040,803-byte download. SHA-256 of the downloaded file was `fcddd8dceda487512c7e0793b353ddc3ad1bc03f611c1a55e9b1513577c5d2dc`, matching the approved manifest. Gatekeeper assessment returned `accepted`, `source=Notarized Developer ID`. Saved to the user's Downloads folder; the app was not installed or launched. The download-event wait initially timed out because Chrome was waiting for the native Save dialog; completing that dialog finished the download.

Signed-out production request still returns HTTP 401. Intel production bytes were verified via the storage provider, but its subscriber browser download and installation were not retested in this repair.

## Publication
Isolated from the unapproved marketing/documentation preview on `agent/archive-desktop-sync`. Only this repair is intended for production.
