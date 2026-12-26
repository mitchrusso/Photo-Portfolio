import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/auth"
import { recordArchiveAuditEvent } from "@/lib/archive-control-plane"
import { getPrismaClient } from "@/lib/db"

export const dynamic = "force-dynamic"

function csvCell(value: string | number | null) {
  const raw = value === null ? "" : String(value)
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw
  return `"${safe.replace(/"/g, '""')}"`
}

export async function GET(request: NextRequest) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const workspaceId = session.user.workspaceId
  const format = request.nextUrl.searchParams.get("format") === "json" ? "json" : "csv"
  const assets = await getPrismaClient().archiveAsset.findMany({
    orderBy: [{ relativePath: "asc" }, { fileName: "asc" }, { versionNumber: "desc" }],
    select: {
      checksumSha256: true,
      checksumVerifiedAt: true,
      createdAt: true,
      deletedAt: true,
      extension: true,
      fileName: true,
      id: true,
      lastIntegrityAt: true,
      relativePath: true,
      restoreCount: true,
      sizeBytes: true,
      source: { select: { kind: true, label: true } },
      sourceModifiedAt: true,
      status: true,
      versionNumber: true,
    },
    where: { workspaceId },
  })
  const exportedAt = new Date()
  const rows = assets.map((asset) => ({
    checksumSha256: asset.checksumSha256,
    checksumVerifiedAt: asset.checksumVerifiedAt?.toISOString() ?? null,
    createdAt: asset.createdAt.toISOString(),
    deletedAt: asset.deletedAt?.toISOString() ?? null,
    extension: asset.extension.toUpperCase(),
    fileName: asset.fileName,
    id: asset.id,
    lastIntegrityAt: asset.lastIntegrityAt?.toISOString() ?? null,
    relativePath: asset.relativePath,
    restoreCount: asset.restoreCount,
    sizeBytes: Number(asset.sizeBytes),
    sourceKind: asset.source?.kind ?? null,
    sourceLabel: asset.source?.label ?? null,
    sourceModifiedAt: asset.sourceModifiedAt?.toISOString() ?? null,
    status: asset.status,
    versionNumber: asset.versionNumber,
  }))
  await recordArchiveAuditEvent({ action: "INVENTORY_EXPORTED", actorUserId: session.user.id, metadata: { fileCount: rows.length, format }, subjectType: "ArchiveInventory", workspaceId })

  const headers = { "Cache-Control": "no-store", "Content-Disposition": `attachment; filename="photoview-archive-inventory-${exportedAt.toISOString().slice(0, 10)}.${format}"` }
  if (format === "json") return NextResponse.json({ exportedAt: exportedAt.toISOString(), files: rows, workspaceId }, { headers })

  const columns = ["id", "fileName", "relativePath", "extension", "sizeBytes", "status", "versionNumber", "sourceLabel", "sourceKind", "sourceModifiedAt", "checksumSha256", "checksumVerifiedAt", "lastIntegrityAt", "restoreCount", "createdAt", "deletedAt"] as const
  const csv = [columns.map(csvCell).join(","), ...rows.map((row) => columns.map((column) => csvCell(row[column])).join(","))].join("\r\n")
  return new NextResponse(csv, { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8" } })
}
