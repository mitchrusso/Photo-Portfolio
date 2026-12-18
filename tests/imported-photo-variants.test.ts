import assert from "node:assert/strict"
import test from "node:test"
import sharp from "sharp"
import {
  generateImportedPhotoVariants,
  getImportedVariantPathname,
  IMPORT_DISPLAY_MAX_EDGE,
  IMPORT_THUMBNAIL_MAX_EDGE,
} from "../src/lib/imported-photo-variants.ts"

test("Lightroom imports create browser-sized display and thumbnail files beside the original", async () => {
  const original = await sharp({
    create: { background: "#336699", channels: 3, height: 2000, width: 4000 },
  }).jpeg().toBuffer()
  const uploads: Array<{ body: Uint8Array; contentType?: string; pathname: string }> = []

  const variants = await generateImportedPhotoVariants({
    originalPathname: "imports/workspace/lightroom/portfolio/photo-abc.jpg",
    photoBytes: original,
  }, {
    remove: async () => "r2",
    upload: async (input) => {
      const body = new Uint8Array(input.body as Uint8Array)
      uploads.push({ body, contentType: input.contentType, pathname: input.pathname })
      return {
        downloadUrl: `r2://private/${input.pathname}`,
        pathname: input.pathname,
        provider: "r2",
        size: body.byteLength,
        url: `r2://private/${input.pathname}`,
      }
    },
  })

  assert.equal(uploads.length, 2)
  assert.equal(uploads[0].pathname, "imports/workspace/lightroom/portfolio/display/photo-abc.webp")
  assert.equal(uploads[1].pathname, "imports/workspace/lightroom/portfolio/thumb/photo-abc.webp")
  assert.equal(uploads[0].contentType, "image/webp")
  assert.equal(uploads[1].contentType, "image/webp")
  assert.equal(variants.display.url, `r2://private/${uploads[0].pathname}`)
  assert.equal(variants.thumbnail.url, `r2://private/${uploads[1].pathname}`)

  const displayMetadata = await sharp(uploads[0].body).metadata()
  const thumbnailMetadata = await sharp(uploads[1].body).metadata()
  assert.equal(displayMetadata.width, IMPORT_DISPLAY_MAX_EDGE)
  assert.equal(displayMetadata.height, 1200)
  assert.equal(thumbnailMetadata.width, IMPORT_THUMBNAIL_MAX_EDGE)
  assert.equal(thumbnailMetadata.height, 300)
})

test("a partial variant upload is removed and the import fails closed", async () => {
  const original = await sharp({
    create: { background: "#111111", channels: 3, height: 800, width: 1200 },
  }).jpeg().toBuffer()
  const removed: string[] = []
  let uploadCount = 0

  await assert.rejects(
    generateImportedPhotoVariants({
      originalPathname: "imports/workspace/lightroom/portfolio/photo.jpg",
      photoBytes: original,
    }, {
      remove: async (reference) => {
        removed.push(reference)
        return "r2"
      },
      upload: async (input) => {
        uploadCount += 1
        if (uploadCount === 2) throw new Error("thumbnail upload failed")
        return {
          downloadUrl: `r2://private/${input.pathname}`,
          pathname: input.pathname,
          provider: "r2",
          size: (input.body as Uint8Array).byteLength,
          url: `r2://private/${input.pathname}`,
        }
      },
    }),
    /thumbnail upload failed/,
  )

  assert.deepEqual(removed, ["r2://private/imports/workspace/lightroom/portfolio/display/photo.webp"])
})

test("variant paths remain deterministic for extensionless originals", () => {
  assert.equal(getImportedVariantPathname("photo", "display"), "display/photo.webp")
  assert.equal(getImportedVariantPathname("folder/photo", "thumb"), "folder/thumb/photo.webp")
})
