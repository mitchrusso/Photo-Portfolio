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
  return mobileGalleryPayload({
    allowDownloads: input.gallery.allowDownloads ?? true,
    baseUrl,
    gallery: input.gallery,
    shareUrl: `${baseUrl}${secureSharePath(input.shareToken)}`,
  })
}

export function mobileDemoGalleryResponse(input: {
  gallery: PortfolioGallery
  request?: Request
}) {
  const baseUrl = getAppUrl(input.request)
  return mobileGalleryPayload({
    allowDownloads: false,
    baseUrl,
    gallery: input.gallery,
    shareUrl: `${baseUrl}/demo/${encodeURIComponent(input.gallery.id)}`,
  })
}

function mobileGalleryPayload(input: {
  allowDownloads: boolean
  baseUrl: string
  gallery: PortfolioGallery
  shareUrl: string
}) {
  return {
    allowDownloads: input.allowDownloads,
    coverUrl: absoluteUrl(input.gallery.cover, input.baseUrl),
    description: input.gallery.description,
    id: input.gallery.id,
    imageCount: input.gallery.images,
    name: input.gallery.name,
    photos: (input.gallery.photos ?? []).map((photo) => mobilePhoto(photo, input.baseUrl)),
    privacy: input.gallery.privacy,
    shareUrl: input.shareUrl,
  }
}
