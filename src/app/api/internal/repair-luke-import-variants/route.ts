import { createHash, timingSafeEqual } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { getPrismaClient } from "@/lib/db"
import { generateImportedPhotoVariants } from "@/lib/imported-photo-variants"
import { getPhotoObjectBytes, resolveR2ObjectReference } from "@/lib/photo-storage"
import { reconcileStorageTotals } from "@/lib/storage-reconciliation"

export const maxDuration = 300

const WORKSPACE_ID = "cmvzrzjp3000308il4w2gu0bk"
const TOKEN_HASH = "8cb5a8594ebb291bd3f317ef5711b43d241890179c6d213b92e4c2e703bb3e7e"
const MAX_ORIGINAL_BYTES = 50 * 1024 * 1024
const BATCH_SIZE = 3

function hasValidToken(request: NextRequest) {
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  const actual = Buffer.from(createHash("sha256").update(token).digest("hex"))
  const expected = Buffer.from(TOKEN_HASH)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export async function POST(request: NextRequest) {
  if (!hasValidToken(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const prisma = getPrismaClient()
  const photos = await prisma.photo.findMany({
    orderBy: [{ galleryId: "asc" }, { sortOrder: "asc" }],
    select: { id: true, originalUrl: true },
    take: BATCH_SIZE,
    where: {
      kind: "IMAGE",
      workspaceId: WORKSPACE_ID,
      OR: [{ displayUrl: null }, { thumbnailUrl: null }],
    },
  })
  const failures: Array<{ id: string; error: string }> = []
  let repaired = 0

  for (const photo of photos) {
    try {
      const object = resolveR2ObjectReference(photo.originalUrl)
      if (!object) throw new Error("The original is not in current managed storage.")
      const photoBytes = await getPhotoObjectBytes(photo.originalUrl, MAX_ORIGINAL_BYTES)
      const variants = await generateImportedPhotoVariants({ originalPathname: object.pathname, photoBytes })
      const updated = await prisma.photo.updateMany({
        data: {
          displayBytes: BigInt(variants.display.size),
          displayUrl: variants.display.url,
          thumbnailBytes: BigInt(variants.thumbnail.size),
          thumbnailUrl: variants.thumbnail.url,
        },
        where: {
          id: photo.id,
          workspaceId: WORKSPACE_ID,
          OR: [{ displayUrl: null }, { thumbnailUrl: null }],
        },
      })
      repaired += updated.count
    } catch (error) {
      failures.push({ id: photo.id, error: error instanceof Error ? error.message : String(error) })
    }
  }

  await reconcileStorageTotals(WORKSPACE_ID)
  const remaining = await prisma.photo.count({
    where: {
      kind: "IMAGE",
      workspaceId: WORKSPACE_ID,
      OR: [{ displayUrl: null }, { thumbnailUrl: null }],
    },
  })

  return NextResponse.json({ attempted: photos.length, failures, remaining, repaired })
}
