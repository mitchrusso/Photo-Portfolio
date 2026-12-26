import { NextResponse } from "next/server"
import { z } from "zod"

import { auth } from "@/auth"
import {
  createArchiveStepUpChallenge,
  verifyArchiveStepUpChallenge,
} from "@/lib/archive-step-up"
import { getPrismaClient } from "@/lib/db"
import { sendArchiveDeletionCodeEmail } from "@/lib/lifecycle-email"
import { checkRequestRateLimit, requestClientKey } from "@/lib/request-rate-limit"
import { isSameOriginRequest } from "@/lib/request-origin"
import { processStorageDeletionJobs } from "@/lib/storage-deletion"

export const dynamic = "force-dynamic"
export const maxDuration = 300

const requestSchema = z.object({
  action: z.literal("request"),
  assetIds: z.array(z.string().trim().min(1).max(100)).max(500).default([]),
  scope: z.enum(["all", "selected"]),
})

const executeSchema = z.object({
  action: z.literal("execute"),
  assetIds: z.array(z.string().trim().min(1).max(100)).max(500).default([]),
  challenge: z.string().max(3_000),
  code: z.string().trim().regex(/^\d{6}$/),
  phrase: z.string().trim().max(100),
  scope: z.enum(["all", "selected"]),
})

const schema = z.discriminatedUnion("action", [requestSchema, executeSchema])

function expectedPhrase(scope: "all" | "selected") {
  return scope === "all" ? "DELETE MY ARCHIVE" : "PERMANENTLY DELETE"
}

async function archiveTargets(workspaceId: string, scope: "all" | "selected", assetIds: string[]) {
  const ids = [...new Set(assetIds)]
  if (scope === "selected" && ids.length === 0) return []
  return getPrismaClient().archiveAsset.findMany({
    select: { id: true, primaryReference: true, sizeBytes: true, status: true },
    where: {
      workspaceId,
      ...(scope === "selected" ? { id: { in: ids } } : {}),
    },
  })
}

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  const session = await auth()
  const workspaceId = session?.user?.workspaceId
  const email = session?.user?.email?.trim().toLowerCase()
  if (!workspaceId || !email) return NextResponse.json({ error: "Sign in again before changing Archive storage." }, { status: 401 })

  const parsed = schema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "The Archive deletion request was incomplete." }, { status: 400 })
  const input = parsed.data
  const assetIds = [...new Set(input.assetIds)]
  if (input.scope === "selected" && assetIds.length === 0) return NextResponse.json({ error: "Select at least one Archive file." }, { status: 400 })

  if (input.action === "request") {
    const limit = await checkRequestRateLimit(`archive-delete-code:${workspaceId}:${requestClientKey(request)}`, 3, 15 * 60 * 1000)
    if (!limit.allowed) return NextResponse.json({ error: "Too many verification requests. Wait before requesting another code." }, { headers: { "Retry-After": String(limit.retryAfterSeconds) }, status: 429 })
    const assets = await archiveTargets(workspaceId, input.scope, assetIds)
    if (assets.length === 0) return NextResponse.json({ error: "No retained Archive files matched this request." }, { status: 404 })
    if (input.scope === "selected" && assets.length !== assetIds.length) return NextResponse.json({ error: "One or more selected files are no longer available. Refresh Archive and select them again." }, { status: 409 })
    const stepUp = createArchiveStepUpChallenge({ assetIds: assets.map((asset) => asset.id), email, scope: input.scope, workspaceId })
    const delivery = await sendArchiveDeletionCodeEmail(email, { code: stepUp.code, fileCount: assets.length, scope: input.scope })
    if (delivery !== "sent") return NextResponse.json({ error: "The verification email could not be sent. Try again shortly." }, { status: 503 })
    return NextResponse.json({
      challenge: stepUp.challenge,
      emailHint: email.replace(/^(.{1,2}).*(@.*)$/, "$1•••$2"),
      expiresAt: stepUp.expiresAt,
      fileCount: assets.length,
      phrase: expectedPhrase(input.scope),
      retainedBytes: Number(assets.filter((asset) => asset.status === "AVAILABLE").reduce((total, asset) => total + asset.sizeBytes, BigInt(0))),
    })
  }

  const limit = await checkRequestRateLimit(`archive-delete-verify:${workspaceId}:${requestClientKey(request)}`, 10, 15 * 60 * 1000)
  if (!limit.allowed) return NextResponse.json({ error: "Too many verification attempts. Wait before trying again." }, { headers: { "Retry-After": String(limit.retryAfterSeconds) }, status: 429 })
  if (input.phrase !== expectedPhrase(input.scope)) return NextResponse.json({ error: `Type ${expectedPhrase(input.scope)} exactly as shown.` }, { status: 400 })
  const assets = await archiveTargets(workspaceId, input.scope, assetIds)
  if (assets.length === 0) return NextResponse.json({ error: "No retained Archive files matched this request." }, { status: 404 })
  if (input.scope === "selected" && assets.length !== assetIds.length) return NextResponse.json({ error: "The selected files changed. Request a fresh verification code." }, { status: 409 })
  if (!verifyArchiveStepUpChallenge({ assetIds: assets.map((asset) => asset.id), challenge: input.challenge, code: input.code, email, scope: input.scope, workspaceId })) {
    return NextResponse.json({ error: "That verification code is invalid, expired, or does not match this deletion request." }, { status: 401 })
  }
  const now = new Date()
  const prisma = getPrismaClient()
  const jobIds = await prisma.$transaction(async (tx) => {
    const ids: string[] = []
    for (const asset of assets) {
      if (asset.status === "AVAILABLE") await tx.archiveAsset.update({ data: { deletedAt: now, purgeAfter: now }, where: { id: asset.id } })
      else await tx.archiveAsset.delete({ where: { id: asset.id } })
      const existing = await tx.storageDeletionJob.findFirst({
        select: { id: true },
        where: { reference: asset.primaryReference, status: { not: "COMPLETED" } },
      })
      if (existing) ids.push(existing.id)
      else {
        const job = await tx.storageDeletionJob.create({ data: { reference: asset.primaryReference, workspaceId } })
        ids.push(job.id)
      }
    }
    await tx.archiveAuditEvent.create({ data: { action: "PERMANENT_DELETION_CONFIRMED", actorUserId: session.user.id, metadata: { fileCount: assets.length, scope: input.scope }, subjectType: "ArchiveDeletion", workspaceId } })
    return ids
  }, { timeout: 120_000 })

  const deletion = await processStorageDeletionJobs({ jobIds, limit: 250 })
  return NextResponse.json({
    completed: deletion.completed,
    fileCount: assets.length,
    pending: Math.max(0, assets.length - deletion.completed),
    releasedBytes: Number(assets.filter((asset) => asset.status === "AVAILABLE").reduce((total, asset) => total + asset.sizeBytes, BigInt(0))),
  }, { status: deletion.failed || deletion.completed < assets.length ? 202 : 200 })
}
