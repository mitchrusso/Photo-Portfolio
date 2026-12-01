import { createHash } from "node:crypto"

// Store hashes instead of subscriber email addresses so the repository does not
// become a secondary source of personal information.
const blockedIdentityHashes = new Set([
  "1ba2068c040a1cf41ecbf35752317c05c428bfc3fbd1c2dcc3ed55fe1f63d8f5",
])

export function normalizeIdentityEmail(email: string) {
  return email.trim().toLowerCase()
}

export function isBlockedIdentity(email: string) {
  const digest = createHash("sha256").update(normalizeIdentityEmail(email)).digest("hex")
  return blockedIdentityHashes.has(digest)
}
