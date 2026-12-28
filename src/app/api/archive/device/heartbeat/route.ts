import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"

import { authenticateArchiveDevice } from "@/lib/archive-device-auth"
import { getPrismaClient } from "@/lib/db"
import { checkRequestRateLimit } from "@/lib/request-rate-limit"

export const dynamic = "force-dynamic"

const heartbeatSchema = z.object({
  agentVersion: z.string().trim().min(1).max(50),
  platform: z.enum(["darwin", "win32", "linux"]),
  rootCount: z.number().int().min(0).max(100),
  rootPath: z.string().trim().max(1000).nullable().optional(),
  successfulAt: z.string().datetime().nullable().optional(),
})

export async function POST(request: NextRequest) {
  const device = await authenticateArchiveDevice(request)
  if (!device) return NextResponse.json({ error: "A paired Archive desktop is required." }, { status: 401 })
  const limit = await checkRequestRateLimit(`archive-device-heartbeat:${device.id}`, 120, 60 * 60 * 1000)
  if (!limit.allowed) return NextResponse.json({ error: "This desktop is checking in too frequently." }, { headers: { "Retry-After": String(limit.retryAfterSeconds) }, status: 429 })
  const parsed = heartbeatSchema.safeParse(await request.json().catch(() => ({})))
  if (!parsed.success) return NextResponse.json({ error: "Enter valid Archive desktop status." }, { status: 400 })

  const now = new Date()
  const updated = await getPrismaClient().archiveSource.update({
    data: {
      agentVersion: parsed.data.agentVersion,
      lastSeenAt: now,
      ...(parsed.data.successfulAt ? { lastSuccessfulAt: new Date(parsed.data.successfulAt) } : {}),
      rootPath: parsed.data.rootCount === 1 ? parsed.data.rootPath || device.rootPath : null,
    },
    select: { id: true, label: true, pausedReason: true, status: true },
    where: { id: device.id },
  })
  return NextResponse.json({
    checkedAt: now.toISOString(),
    source: updated,
  }, { headers: { "Cache-Control": "no-store" } })
}
