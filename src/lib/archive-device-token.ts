import { createHash, randomBytes } from "node:crypto"

const TOKEN_PREFIX = "pva_"

export function hashArchiveDeviceToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export function parseArchiveDeviceToken(token: string) {
  if (!token.startsWith(TOKEN_PREFIX)) return null
  const separator = token.indexOf(".")
  if (separator <= TOKEN_PREFIX.length) return null
  return { sourceId: token.slice(TOKEN_PREFIX.length, separator) }
}

export function createArchiveDeviceToken(sourceId: string) {
  const secret = randomBytes(32).toString("base64url")
  const token = `${TOKEN_PREFIX}${sourceId}.${secret}`
  return { hash: hashArchiveDeviceToken(token), lastFour: secret.slice(-4), token }
}
