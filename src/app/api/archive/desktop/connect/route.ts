import { timingSafeEqual } from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/auth"
import { getPrismaClient } from "@/lib/db"
import { approveDesktopConnection, DesktopConnectionError, DESKTOP_CONNECTION_TTL_MS } from "@/lib/archive-desktop-connection"
import { hashArchiveDeviceToken } from "@/lib/archive-device-token"
import { isSameOriginRequest } from "@/lib/request-origin"
import { checkRequestRateLimit, requestClientKey } from "@/lib/request-rate-limit"
import { getSubscriptionWriteBlock } from "@/lib/subscription-api"

const startSchema = z.object({
  id: z.string().uuid(), deviceName: z.string().trim().min(1).max(100),
  agentVersion: z.string().trim().min(1).max(50),
  credentialHash: z.string().regex(/^[a-f0-9]{64}$/), tokenLastFour: z.string().regex(/^[A-Za-z0-9_-]{4}$/),
})
const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return reply({ error: "Cross-origin request blocked." }, 403)
  const body = await request.json().catch(() => null)
  const db = getPrismaClient()
  if (body?.action === "approve") {
    const session = await auth()
    if (!session?.user?.workspaceId) return reply({ error: "Sign in with your PhotoView subscriber account first." }, 401)
    if (!z.string().uuid().safeParse(body.id).success) return reply({ error: "Invalid connection request." }, 400)
    const blocked = await getSubscriptionWriteBlock(session.user.workspaceId)
    if (blocked) return blocked
    try {
      return reply(await approveDesktopConnection(db, body.id, session.user.workspaceId, session.user.id))
    } catch (error) {
      if (error instanceof DesktopConnectionError) return reply({ error: error.message }, error.status)
      throw error
    }
  }
  const limit = await checkRequestRateLimit(`archive-desktop-start:${requestClientKey(request)}`, 12, DESKTOP_CONNECTION_TTL_MS)
  if (!limit.allowed) return reply({ error: "Too many connection attempts. Please wait a few minutes." }, 429)
  const parsed = startSchema.safeParse(body)
  if (!parsed.success) return reply({ error: "This app could not start a connection. Please update PhotoView Archive." }, 400)
  const expiresAt = new Date(Date.now() + DESKTOP_CONNECTION_TTL_MS)
  // Bounded lifetime; no customer sources/files are removed by this cleanup.
  await db.archiveDesktopConnection.deleteMany({ where: { expiresAt: { lt: new Date() } } })
  try {
    await db.archiveDesktopConnection.create({ data: { ...parsed.data, expiresAt } })
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") return reply({ error: "Start a new connection from the desktop app." }, 409)
    throw error
  }
  return reply({ approvalPath: `/archive/connect?request=${parsed.data.id}`, expiresAt: expiresAt.toISOString() }, 201)
}

export async function GET(request: Request) {
  const limit = await checkRequestRateLimit(`archive-desktop-poll:${requestClientKey(request)}`, 600, DESKTOP_CONNECTION_TTL_MS)
  if (!limit.allowed) return reply({ error: "Please wait before checking this connection again." }, 429)
  const id = new URL(request.url).searchParams.get("request")
  if (!z.string().uuid().safeParse(id).success) return reply({ error: "Invalid connection request." }, 400)
  const credential = request.headers.get("authorization")?.replace(/^Bearer /, "") || ""
  const pending = await getPrismaClient().archiveDesktopConnection.findUnique({ where: { id: id! } })
  const hash = hashArchiveDeviceToken(credential)
  if (!pending || !timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(pending.credentialHash, "hex"))) return reply({ error: "Connection unavailable. Start again in the desktop app." }, 404)
  if (pending.expiresAt <= new Date()) return reply({ error: "Connection timed out. Click Connect my account to try again." }, 410)
  if (pending.status === "APPROVED") {
    const source = await getPrismaClient().archiveSource.findUnique({ where: { id: pending.id } })
    if (!source || source.status === "REVOKED" || source.revokedAt || source.deviceTokenHash !== hash) return reply({ error: "This connection was revoked. Start again in the desktop app." }, 410)
  }
  return reply({ status: pending.status })
}
