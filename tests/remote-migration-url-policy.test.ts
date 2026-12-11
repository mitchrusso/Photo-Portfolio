import assert from "node:assert/strict"
import test from "node:test"

import {
  safeSmugMugApiUrl,
  safeSmugMugMediaUrl,
  safeVercelBlobUrl,
} from "../scripts/remote-url-policy.mjs"

test("migration fetches accept only credential-free HTTPS URLs on expected provider hosts", () => {
  assert.equal(safeSmugMugApiUrl("/api/v2/album/abc")?.href, "https://api.smugmug.com/api/v2/album/abc")
  assert.equal(safeSmugMugApiUrl("https://api.smugmug.com/api/v2/album/abc")?.href, "https://api.smugmug.com/api/v2/album/abc")
  assert.equal(safeSmugMugApiUrl("http://api.smugmug.com/api/v2/album/abc"), null)
  assert.equal(safeSmugMugApiUrl("https://api.smugmug.com.evil.example/api/v2/album/abc"), null)
  assert.equal(safeSmugMugApiUrl("https://user:password@api.smugmug.com/api/v2/album/abc"), null)

  assert.equal(safeSmugMugMediaUrl("https://photos.smugmug.com/Travel/photo.jpg")?.href, "https://photos.smugmug.com/Travel/photo.jpg")
  assert.equal(safeSmugMugMediaUrl("http://photos.smugmug.com/Travel/photo.jpg"), null)
  assert.equal(safeSmugMugMediaUrl("https://photos.smugmug.com.evil.example/Travel/photo.jpg"), null)
  assert.equal(safeSmugMugMediaUrl("https://user:password@photos.smugmug.com/Travel/photo.jpg"), null)

  assert.equal(
    safeVercelBlobUrl("https://store.public.blob.vercel-storage.com/photo.jpg?download=1")?.href,
    "https://store.public.blob.vercel-storage.com/photo.jpg?download=1",
  )
  assert.equal(safeVercelBlobUrl("http://store.public.blob.vercel-storage.com/photo.jpg"), null)
  assert.equal(safeVercelBlobUrl("https://public.blob.vercel-storage.com/photo.jpg"), null)
  assert.equal(safeVercelBlobUrl("https://store.public.blob.vercel-storage.com.evil.example/photo.jpg"), null)
  assert.equal(safeVercelBlobUrl("https://user:password@store.public.blob.vercel-storage.com/photo.jpg"), null)
})
