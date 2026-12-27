export type RecentArchiveAsset = {
  createdAt: string
  id: string
  sizeBytes: number
  source: { id: string } | null
  status: string
}

const RECENT_UPLOAD_GAP_MS = 10 * 60 * 1000

/**
 * Reconstruct the most recent upload group from durable Archive assets.
 * Browser uploads create files sequentially, so a gap of more than ten
 * minutes or a source change marks the beginning of an earlier upload.
 */
export function recentArchiveUploadAssets<T extends RecentArchiveAsset>(assets: T[]): T[] {
  const available = assets
    .filter((asset) => asset.status === "AVAILABLE" && Number.isFinite(Date.parse(asset.createdAt)))
    .sort((left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt))

  const latest = available[0]
  if (!latest) return []

  const sourceId = latest.source?.id ?? null
  const group = [latest]
  let previousTime = Date.parse(latest.createdAt)

  for (const asset of available.slice(1)) {
    if ((asset.source?.id ?? null) !== sourceId) continue
    const createdAt = Date.parse(asset.createdAt)
    if (previousTime - createdAt > RECENT_UPLOAD_GAP_MS) break
    group.push(asset)
    previousTime = createdAt
  }

  return group.reverse()
}
