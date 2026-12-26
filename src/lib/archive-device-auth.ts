import { timingSafeEqual } from "node:crypto"

import { hashArchiveDeviceToken, parseArchiveDeviceToken } from "./archive-device-token"
import { getPrismaClient } from "./db"

export async function authenticateArchiveDevice(request: Request) {
  const authorization = request.headers.get("authorization")?.trim() ?? ""
  if (!authorization.startsWith("Bearer ")) return null
  const token = authorization.slice(7).trim()
  const parsed = parseArchiveDeviceToken(token)
  if (!parsed) return null
  const { sourceId } = parsed
  const source = await getPrismaClient().archiveSource.findUnique({ where: { id: sourceId } })
  if (!source?.deviceTokenHash || source.status === "REVOKED" || source.revokedAt) return null
  const expected = Buffer.from(source.deviceTokenHash, "hex")
  const observed = Buffer.from(hashArchiveDeviceToken(token), "hex")
  if (expected.length !== observed.length || !timingSafeEqual(expected, observed)) return null
  return source
}
