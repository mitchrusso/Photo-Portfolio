import { createHash, createHmac, randomInt, timingSafeEqual } from "node:crypto"

const ARCHIVE_STEP_UP_TTL_SECONDS = 10 * 60

export type ArchiveDestructiveScope = "all" | "selected"

type ArchiveStepUpChallenge = {
  codeHash: string
  email: string
  expiresAt: number
  scope: ArchiveDestructiveScope
  targetDigest: string
  workspaceId: string
}

function secret() {
  const value = process.env.AUTH_SECRET?.trim()
  if (!value && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET is required for Archive verification.")
  return value || "photoview-development-archive-verification"
}

function safeEqual(left: string, right: string) {
  const leftBuffer = Buffer.from(left)
  const rightBuffer = Buffer.from(right)
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}

export function archiveTargetDigest(scope: ArchiveDestructiveScope, assetIds: string[]) {
  const target = [...new Set(assetIds)].sort().join(":")
  return createHash("sha256").update(`archive-target:${scope}:${target}`).digest("base64url")
}

function signature(payload: string) {
  return createHmac("sha256", secret()).update(`archive-step-up:${payload}`).digest("base64url")
}

function hashCode(input: Omit<ArchiveStepUpChallenge, "codeHash">, code: string) {
  return createHmac("sha256", secret())
    .update(`archive-code:${input.workspaceId}:${input.email}:${input.scope}:${input.targetDigest}:${input.expiresAt}:${code}`)
    .digest("base64url")
}

export function createArchiveStepUpChallenge(input: {
  assetIds: string[]
  email: string
  scope: ArchiveDestructiveScope
  workspaceId: string
}, now = Date.now()) {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0")
  const base = {
    email: input.email.trim().toLowerCase(),
    expiresAt: Math.floor(now / 1000) + ARCHIVE_STEP_UP_TTL_SECONDS,
    scope: input.scope,
    targetDigest: archiveTargetDigest(input.scope, input.assetIds),
    workspaceId: input.workspaceId,
  }
  const challenge: ArchiveStepUpChallenge = { ...base, codeHash: hashCode(base, code) }
  const payload = Buffer.from(JSON.stringify(challenge)).toString("base64url")
  return { challenge: `pva1.${payload}.${signature(payload)}`, code, expiresAt: challenge.expiresAt }
}

export function verifyArchiveStepUpChallenge(input: {
  assetIds: string[]
  challenge: string
  code: string
  email: string
  scope: ArchiveDestructiveScope
  workspaceId: string
}, now = Date.now()) {
  if (!/^\d{6}$/.test(input.code) || !input.challenge || input.challenge.length > 3_000) return false
  const [version, payload, suppliedSignature, extra] = input.challenge.split(".")
  if (version !== "pva1" || !payload || !suppliedSignature || extra || !safeEqual(suppliedSignature, signature(payload))) return false
  try {
    const challenge = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as ArchiveStepUpChallenge
    const expected = {
      email: input.email.trim().toLowerCase(),
      expiresAt: challenge.expiresAt,
      scope: input.scope,
      targetDigest: archiveTargetDigest(input.scope, input.assetIds),
      workspaceId: input.workspaceId,
    }
    if (
      challenge.email !== expected.email ||
      challenge.workspaceId !== expected.workspaceId ||
      challenge.scope !== expected.scope ||
      challenge.targetDigest !== expected.targetDigest ||
      challenge.expiresAt <= Math.floor(now / 1000)
    ) return false
    return safeEqual(challenge.codeHash, hashCode(expected, input.code))
  } catch {
    return false
  }
}
