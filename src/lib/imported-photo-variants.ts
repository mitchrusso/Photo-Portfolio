import sharp from "sharp"
import {
  deleteManagedPhotoObject,
  uploadPhotoObject,
  type UploadPhotoObjectResult,
} from "./photo-storage.ts"

const MAX_IMAGE_PIXELS = 100_000_000
export const IMPORT_DISPLAY_MAX_EDGE = 2400
export const IMPORT_THUMBNAIL_MAX_EDGE = 600

export type ImportedPhotoVariants = {
  display: UploadPhotoObjectResult
  thumbnail: UploadPhotoObjectResult
}

type VariantDependencies = {
  remove?: typeof deleteManagedPhotoObject
  upload?: typeof uploadPhotoObject
}

export async function generateImportedPhotoVariants(
  {
    originalPathname,
    photoBytes,
  }: {
    originalPathname: string
    photoBytes: Uint8Array
  },
  dependencies: VariantDependencies = {},
): Promise<ImportedPhotoVariants> {
  const upload = dependencies.upload ?? uploadPhotoObject
  const remove = dependencies.remove ?? deleteManagedPhotoObject
  const uploadedReferences: string[] = []

  try {
    // Decode large originals sequentially. Two concurrent Sharp pipelines can
    // multiply peak memory and exhaust the import worker on high-MP files.
    const displayBytes = await resizeImageToWebp(photoBytes, IMPORT_DISPLAY_MAX_EDGE, 84)
    const thumbnailBytes = await resizeImageToWebp(photoBytes, IMPORT_THUMBNAIL_MAX_EDGE, 76)
    const display = await upload({
      addRandomSuffix: false,
      body: displayBytes,
      cacheControlMaxAge: 60 * 60 * 24 * 30,
      contentType: "image/webp",
      pathname: getImportedVariantPathname(originalPathname, "display"),
    })
    uploadedReferences.push(display.url)
    const thumbnail = await upload({
      addRandomSuffix: false,
      body: thumbnailBytes,
      cacheControlMaxAge: 60 * 60 * 24 * 30,
      contentType: "image/webp",
      pathname: getImportedVariantPathname(originalPathname, "thumb"),
    })
    uploadedReferences.push(thumbnail.url)
    return { display, thumbnail }
  } catch (error) {
    await Promise.allSettled(uploadedReferences.map((reference) => remove(reference)))
    throw error
  }
}

export function getImportedVariantPathname(originalPathname: string, variant: "display" | "thumb") {
  const slashIndex = originalPathname.lastIndexOf("/")
  const directory = slashIndex >= 0 ? originalPathname.slice(0, slashIndex) : ""
  const fileName = slashIndex >= 0 ? originalPathname.slice(slashIndex + 1) : originalPathname
  const baseName = fileName.replace(/\.[^.]+$/, "") || "photo"
  const variantFileName = `${baseName}.webp`
  return directory ? `${directory}/${variant}/${variantFileName}` : `${variant}/${variantFileName}`
}

async function resizeImageToWebp(bytes: Uint8Array, maxEdge: number, quality: number) {
  return sharp(bytes, { limitInputPixels: MAX_IMAGE_PIXELS })
    .rotate()
    .resize({
      fit: "inside",
      height: maxEdge,
      width: maxEdge,
      withoutEnlargement: true,
    })
    .webp({ effort: 4, quality })
    .toBuffer()
}
