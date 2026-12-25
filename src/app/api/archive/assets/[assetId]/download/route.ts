import { Buffer } from "node:buffer"
import { NextRequest, NextResponse } from "next/server"

import { auth } from "@/auth"
import { getPrismaClient } from "@/lib/db"
import { recordOperationalEvent } from "@/lib/operational-monitoring"
import { getPhotoDeliveryUrl, getPhotoObjectMetadata } from "@/lib/photo-storage"

export const dynamic = "force-dynamic"

type RouteProps = { params: Promise<{ assetId: string }> }

export async function GET(_request: NextRequest, { params }: RouteProps) {
  const session = await auth()
  if (!session?.user?.workspaceId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { assetId } = await params
  const prisma = getPrismaClient()
  const asset = await prisma.archiveAsset.findFirst({
    where: { deletedAt: null, id: assetId, status: "AVAILABLE", workspaceId: session.user.workspaceId },
  })
  if (!asset) return NextResponse.json({ error: "Archive file not found." }, { status: 404 })

  try {
    const metadata = await getPhotoObjectMetadata(asset.primaryReference)
    const checksum = metadata.checksumSha256Base64
      ? Buffer.from(metadata.checksumSha256Base64, "base64").toString("hex")
      : null
    if (metadata.contentLength !== Number(asset.sizeBytes) || checksum !== asset.checksumSha256) {
      throw new Error("The archive file did not pass its integrity check and was not released for download.")
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "The archive file could not be verified."
    await recordOperationalEvent({
      category: "STORAGE",
      fingerprint: `archive-download:${asset.id}`,
      message,
      metadata: { archiveAssetId: asset.id, fileName: asset.fileName },
      severity: "ERROR",
      source: "/api/archive/assets/[assetId]/download",
      workspaceId: session.user.workspaceId,
    })
    return NextResponse.json({ error: `${message} PhotoView support has been notified.` }, { status: 503 })
  }

  await prisma.archiveAsset.update({
    data: { lastRestoredAt: new Date(), restoreCount: { increment: 1 } },
    where: { id: asset.id },
  })
  const url = await getPhotoDeliveryUrl(asset.primaryReference, {
    download: true,
    expiresIn: 15 * 60,
    fileName: asset.fileName,
  })
  const response = NextResponse.redirect(url, { status: 307 })
  response.headers.set("Cache-Control", "no-store")
  response.headers.set("X-PhotoView-Archive-Integrity", "verified")
  return response
}
