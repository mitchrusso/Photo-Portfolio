const SMUGMUG_API_ORIGIN = "https://api.smugmug.com"
const VERCEL_BLOB_SUFFIX = ".public.blob.vercel-storage.com"

function credentialFreeHttpsUrl(value, base) {
  try {
    const url = new URL(value, base)
    if (url.protocol !== "https:" || url.username || url.password) return null
    return url
  } catch {
    return null
  }
}

export function safeSmugMugApiUrl(value) {
  const url = credentialFreeHttpsUrl(value, SMUGMUG_API_ORIGIN)
  return url?.origin === SMUGMUG_API_ORIGIN ? url : null
}

export function safeSmugMugMediaUrl(value) {
  const url = credentialFreeHttpsUrl(value)
  if (!url) return null
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "")
  return hostname === "smugmug.com" || hostname.endsWith(".smugmug.com") ? url : null
}

export function safeVercelBlobUrl(value) {
  const url = credentialFreeHttpsUrl(value)
  if (!url) return null
  const hostname = url.hostname.toLowerCase().replace(/\.$/, "")
  return hostname.length > VERCEL_BLOB_SUFFIX.length && hostname.endsWith(VERCEL_BLOB_SUFFIX) ? url : null
}
