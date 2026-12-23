import { createHash, randomBytes, timingSafeEqual } from "node:crypto"
import { getAppUrl } from "@/lib/app-url"
import { getPrismaClient } from "@/lib/db"
import { sendMagicLoginEmail } from "@/lib/lifecycle-email"
import {
  recordOperationalEvent,
  resolveOperationalEventByFingerprint,
} from "@/lib/operational-monitoring"
import { findLoginAccessByEmail, findSubscriberAccessByEmail } from "@/lib/subscriber-access"
import {
  mobileBearerToken,
  mobileCodeChallenge,
  validMobileCodeVerifier,
} from "./mobile-app-security.ts"

export {
  mobileBearerToken,
  mobileCodeChallenge,
  validMobileCodeChallenge,
  validMobileCodeVerifier,
  validMobileState,
} from "./mobile-app-security.ts"

const LOGIN_REQUEST_TTL_MS = 15 * 60 * 1000
const EXCHANGE_TTL_MS = 5 * 60 * 1000
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000
const SESSION_TOUCH_INTERVAL_MS = 24 * 60 * 60 * 1000

function hashToken(value: string) {
  return createHash("sha256").update(value).digest("hex")
}

function randomToken(bytes = 32) {
  return randomBytes(bytes).toString("base64url")
}

function safeEquals(a: string, b: string) {
  const left = Buffer.from(a)
  const right = Buffer.from(b)
  return left.length === right.length && timingSafeEqual(left, right)
}

function maskedEmail(email: string) {
  const [local = "", domain = ""] = email.split("@")
  const visibleLocal = local.slice(0, Math.min(2, local.length))
  return `${visibleLocal}${local.length > visibleLocal.length ? "•••" : ""}@${domain}`
}

export async function requestMobileAppLogin(input: {
  codeChallenge: string
  email: string
  request?: Request
  state: string
}) {
  const email = input.email.trim().toLowerCase()
  const subscriber = await findLoginAccessByEmail(email)

  // Always return the same caller-visible result. Unknown, blocked, deleted,
  // and incomplete identities must not be distinguishable from valid users.
  if (!subscriber || subscriber.workspaceId === "admin" || subscriber.workspaceId.startsWith("registration:")) {
    return { accepted: true, delivered: false }
  }

  const token = randomToken()
  const tokenHash = hashToken(token)
  const requestCode = tokenHash.slice(0, 6).toUpperCase()
  const expiresAt = new Date(Date.now() + LOGIN_REQUEST_TTL_MS)
  const prisma = getPrismaClient()
  const record = await prisma.mobileLoginRequest.create({
    data: {
      codeChallenge: input.codeChallenge,
      email,
      expiresAt,
      state: input.state,
      tokenHash,
      userId: subscriber.id,
      workspaceId: subscriber.workspaceId,
    },
    select: { id: true },
  })
  const loginUrl = `${getAppUrl(input.request)}/mobile/app/authorize?token=${encodeURIComponent(token)}`
  const emailStatus = await sendMagicLoginEmail(email, {
    firstName: subscriber.name.split(" ")[0],
    loginUrl,
    purpose: "mobile-app",
    requestCode,
  }, `mobile-login:${tokenHash}`)

  if (emailStatus !== "sent") {
    await prisma.mobileLoginRequest.deleteMany({ where: { id: record.id } })
    await recordOperationalEvent({
      category: "AUTH",
      fingerprint: "auth:mobile-login-delivery",
      message: `A PhotoView Galleries login email could not be delivered (${emailStatus}).`,
      severity: "CRITICAL",
      source: "mobile-app-login",
      workspaceId: subscriber.workspaceId,
    })
    return { accepted: true, delivered: false }
  }

  await prisma.mobileLoginRequest.updateMany({
    data: { usedAt: new Date() },
    where: {
      email,
      expiresAt: { gt: new Date() },
      id: { not: record.id },
      usedAt: null,
    },
  })
  await resolveOperationalEventByFingerprint("auth:mobile-login-delivery")
  return { accepted: true, delivered: true }
}

export async function getMobileLoginRequest(token: string) {
  if (!token || token.length > 256) return null
  const record = await getPrismaClient().mobileLoginRequest.findUnique({
    select: { email: true, expiresAt: true, tokenHash: true, usedAt: true },
    where: { tokenHash: hashToken(token) },
  })
  if (!record || record.usedAt || record.expiresAt <= new Date()) return null
  if (!safeEquals(record.tokenHash, hashToken(token))) return null
  return { email: maskedEmail(record.email), expiresAt: record.expiresAt }
}

export async function authorizeMobileLogin(token: string) {
  if (!token || token.length > 256) return null
  const tokenHash = hashToken(token)
  const prisma = getPrismaClient()
  const request = await prisma.mobileLoginRequest.findUnique({
    where: { tokenHash },
  })
  if (!request || request.usedAt || request.expiresAt <= new Date()) return null
  if (!safeEquals(request.tokenHash, tokenHash)) return null

  const exchangeCode = randomToken()
  const exchangeHash = hashToken(exchangeCode)
  const expiresAt = new Date(Date.now() + EXCHANGE_TTL_MS)

  const created = await prisma.$transaction(async (tx) => {
    const consumed = await tx.mobileLoginRequest.updateMany({
      data: { usedAt: new Date() },
      where: { expiresAt: { gt: new Date() }, id: request.id, usedAt: null },
    })
    if (consumed.count !== 1) return false
    await tx.mobileLoginExchange.create({
      data: {
        codeChallenge: request.codeChallenge,
        expiresAt,
        tokenHash: exchangeHash,
        userId: request.userId,
        workspaceId: request.workspaceId,
      },
    })
    return true
  })

  return created ? { code: exchangeCode, state: request.state } : null
}

export async function exchangeMobileLogin(input: { code: string; verifier: string }) {
  if (!input.code || input.code.length > 256 || !validMobileCodeVerifier(input.verifier)) return null
  const codeHash = hashToken(input.code)
  const prisma = getPrismaClient()
  const exchange = await prisma.mobileLoginExchange.findUnique({
    include: { user: { select: { email: true } } },
    where: { tokenHash: codeHash },
  })
  if (!exchange || exchange.usedAt || exchange.expiresAt <= new Date()) return null
  if (!safeEquals(exchange.codeChallenge, mobileCodeChallenge(input.verifier))) return null

  const currentAccess = await findSubscriberAccessByEmail(exchange.user.email)
  if (!currentAccess || currentAccess.id !== exchange.userId || currentAccess.workspaceId !== exchange.workspaceId) {
    await prisma.mobileLoginExchange.updateMany({
      data: { usedAt: new Date() },
      where: { id: exchange.id, usedAt: null },
    })
    return null
  }

  const accessToken = randomToken(48)
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS)
  const created = await prisma.$transaction(async (tx) => {
    const consumed = await tx.mobileLoginExchange.updateMany({
      data: { usedAt: new Date() },
      where: { expiresAt: { gt: new Date() }, id: exchange.id, usedAt: null },
    })
    if (consumed.count !== 1) return false
    await tx.mobileAppSession.create({
      data: {
        expiresAt,
        tokenHash: hashToken(accessToken),
        userId: exchange.userId,
        workspaceId: exchange.workspaceId,
      },
    })
    return true
  })

  return created
    ? {
        accessToken,
        expiresAt,
        subscriber: currentAccess,
      }
    : null
}

export async function authorizeMobileAppRequest(request: Request) {
  const token = mobileBearerToken(request)
  if (!token) return null
  const prisma = getPrismaClient()
  const session = await prisma.mobileAppSession.findUnique({
    include: { user: { select: { email: true } } },
    where: { tokenHash: hashToken(token) },
  })
  if (!session || session.revokedAt || session.expiresAt <= new Date()) return null

  const currentAccess = await findSubscriberAccessByEmail(session.user.email)
  if (!currentAccess || currentAccess.id !== session.userId || currentAccess.workspaceId !== session.workspaceId) {
    await prisma.mobileAppSession.updateMany({
      data: { revokedAt: new Date() },
      where: { id: session.id, revokedAt: null },
    })
    return null
  }

  if (session.lastUsedAt.getTime() < Date.now() - SESSION_TOUCH_INTERVAL_MS) {
    await prisma.mobileAppSession.updateMany({
      data: { lastUsedAt: new Date() },
      where: { id: session.id, revokedAt: null },
    })
  }

  return { sessionId: session.id, subscriber: currentAccess, token }
}

export async function revokeMobileAppSession(request: Request) {
  const authorization = await authorizeMobileAppRequest(request)
  if (!authorization) return false
  const result = await getPrismaClient().mobileAppSession.updateMany({
    data: { revokedAt: new Date() },
    where: { id: authorization.sessionId, revokedAt: null },
  })
  return result.count === 1
}
