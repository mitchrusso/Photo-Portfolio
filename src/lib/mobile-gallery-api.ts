import type { PortfolioGallery, PortfolioPhoto } from "./gallery-utils.ts"
import { getAppUrl } from "./app-url.ts"
import { secureSharePath } from "./secure-share-links.ts"

function absoluteUrl(value: string | undefined, baseUrl: string) {
  if (!value) return null
  try {
    return new URL(value, `${baseUrl}/`).toString()
  } catch {
    return null
  }
}

function mobilePhoto(photo: PortfolioPhoto, baseUrl: string) {
  return {
    caption: photo.caption ?? null,
    displayUrl: absoluteUrl(photo.displayUrl || photo.deliveryUrl || photo.blobUrl, baseUrl),
    fileName: photo.fileName,
    height: photo.height ?? null,
    id: photo.id,
    kind: photo.kind === "Video" ? "video" as const : "image" as const,
    thumbnailUrl: absoluteUrl(photo.thumbnailUrl || photo.displayUrl || photo.deliveryUrl, baseUrl),
    title: photo.title,
    width: photo.width ?? null,
  }
}

export function mobileGalleryResponse(input: {
  gallery: PortfolioGallery
  request?: Request
  shareToken: string
}) {
  const baseUrl = getAppUrl(input.request)
  return {
    allowDownloads: input.gallery.allowDownloads ?? true,
    coverUrl: absoluteUrl(input.gallery.cover, baseUrl),
    description: input.gallery.description,
    id: input.gallery.id,
    imageCount: input.gallery.images,
    name: input.gallery.name,
    photos: (input.gallery.photos ?? []).map((photo) => mobilePhoto(photo, baseUrl)),
    privacy: input.gallery.privacy,
    shareUrl: `${baseUrl}${secureSharePath(input.shareToken)}`,
  }
}
