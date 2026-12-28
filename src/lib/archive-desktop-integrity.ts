import { createHash } from "node:crypto"

// R2's management API does not persist the S3 SHA-256 checksum. In that
// case verify the actual bytes, rather than trusting size or custom metadata.
export async function verifyDesktopRelease(
  release: { sizeBytes: number; sha256Base64: string },
  metadata: { contentLength: number; checksumSha256Base64: string | null },
  openStream: () => Promise<{ body: ReadableStream<Uint8Array>; contentLength: number }>,
) {
  if (metadata.contentLength !== release.sizeBytes) throw new Error("Release size mismatch")
  if (metadata.checksumSha256Base64 !== null) {
    if (metadata.checksumSha256Base64 !== release.sha256Base64) throw new Error("Release checksum mismatch")
    return
  }
  const stream = await openStream()
  const reader = stream.body.getReader()
  const hash = createHash("sha256")
  let bytes = 0
  try {
    if (stream.contentLength !== release.sizeBytes) throw new Error("Release stream size mismatch")
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      bytes += value.byteLength
      if (bytes > release.sizeBytes) throw new Error("Release stream exceeds approved size")
      hash.update(value)
    }
    if (bytes !== release.sizeBytes || hash.digest("base64") !== release.sha256Base64) {
      throw new Error("Release bytes do not match approved manifest")
    }
  } finally {
    await reader.cancel().catch(() => undefined)
    reader.releaseLock()
  }
}
