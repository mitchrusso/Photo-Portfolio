import { getPrismaClient } from "@/lib/db"
export async function getClientSelectionResults(workspaceId: string, galleryId: string) {
  const gallery = await getPrismaClient().gallery.findFirst({ where: { slug: galleryId, workspaceId: workspaceId }, select: { id: true, photos: { where: { isHidden: false }, select: { id: true } } } })
  if (!gallery) return null
  const rows = await getPrismaClient().proofSelection.findMany({ where: { galleryId: gallery.id, reviewerKey: { not: null } }, include: { photo: { select: { fileName: true, isHidden: true } } }, orderBy: { updatedAt: "desc" } })
  // Opaque reviewer keys are never returned to visitors; owner grouping IDs are local aliases.
  const completed = await getPrismaClient().proofReview.findMany({ where: { galleryId: gallery.id } })
  const groups = new Map<string, number>()
  const selections = rows.map(row => { const key = row.reviewerKey!; if (!groups.has(key)) groups.set(key, groups.size + 1); return { id: row.id, reviewer: groups.get(key), name: row.clientName, completedAt: completed.find(r => r.reviewerKey === key)?.completedAt.toISOString() || null, photoId: row.photoId, fileName: row.photo.fileName, hidden: row.photo.isHidden, decision: row.decision, comment: row.comment, updatedAt: row.updatedAt.toISOString() } })
  return { totalPhotos: gallery.photos.length, selections }
}
