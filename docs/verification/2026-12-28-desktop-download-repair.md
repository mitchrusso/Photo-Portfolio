# Mac installer download repair

## Outcome and boundary
An active subscriber must be able to download the approved Apple Silicon and Intel Mac installers from Settings → Archive. Preserve subscriber media, Archive inventory, billing, and permissions. Installer binaries are unchanged.

## Cause
The approved installers existed only in `photoview-archive-pilot-2026-12-26`. Production uses `photoviewpro-media`; its Apple Silicon release object was missing. The signed-in production browser reproduced the reported verification error. Earlier local route tests used pilot storage and did not verify this production boundary.

## Repair
Copied only the two manifest-approved version 0.1.0 DMGs into the private production release namespace. Independently downloaded and SHA-256 checked the production copies: arm64 122,040,803 bytes; x64 129,313,566 bytes. No subscriber records or files changed. Existing production objects are never overwritten by the publication script.

Cloudflare management uploads do not provide the native S3 SHA-256 field. The download route now hashes the actual stream against the pinned release SHA-256 when this field is absent. Existing mismatched checksums still fail closed. Byte counts, truncated transfers, corruption, and interrupted streams are rejected. This fallback reads the installer before issuing a signed URL, adding verification latency but no extra persistent copy or new service.

## Checks
29 focused tests passed, including seven integrity cases; scoped lint passed. Initial typecheck in the fresh worktree lacked the generated Prisma client; generated it and reran. Production build and signed-in browser download verification are pending below.

## Publication
Isolated from the unapproved marketing/documentation preview on `agent/archive-desktop-sync`. Only this repair is intended for production.
