export type PhotoDisplayField = "caption" | "title" | "file-name"

export type GalleryPresentationDefaults = {
  captionAlignment: "left" | "center" | "right"
  captionSize: "small" | "medium" | "large"
  photoLabelFields: PhotoDisplayField[]
  portfolioOpenMode: "viewer" | "thumbnail-grid"
  viewerThumbnailSize: "small" | "medium" | "large"
}

export type GalleryPresentationMode = "custom" | "inherit"

export type GalleryPresentationUndo = GalleryPresentationDefaults & {
  galleryPresentationMode: GalleryPresentationMode
}

export const defaultGalleryPresentationDefaults: GalleryPresentationDefaults = {
  captionAlignment: "left",
  captionSize: "medium",
  photoLabelFields: ["file-name"],
  portfolioOpenMode: "viewer",
  viewerThumbnailSize: "medium",
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {}
}

export function normalizeGalleryPresentationDefaults(value: unknown): GalleryPresentationDefaults {
  const record = asRecord(value)
  const storedPhotoLabelFields = Array.isArray(record.photoLabelFields) ? record.photoLabelFields : null
  const photoLabelFields: PhotoDisplayField[] = storedPhotoLabelFields
    ? (["title", "caption", "file-name"] as const).filter((field) => storedPhotoLabelFields.includes(field))
    : record.photoLabelMode === "none" || record.showFileNames === false
      ? []
      : record.photoLabelMode === "caption" || record.photoLabelMode === "title" || record.photoLabelMode === "file-name"
        ? [record.photoLabelMode]
        : defaultGalleryPresentationDefaults.photoLabelFields

  return {
    captionAlignment: record.captionAlignment === "center" || record.captionAlignment === "right"
      ? record.captionAlignment
      : "left",
    captionSize: record.captionSize === "small" || record.captionSize === "large"
      ? record.captionSize
      : "medium",
    photoLabelFields,
    portfolioOpenMode: record.portfolioOpenMode === "thumbnail-grid" ? "thumbnail-grid" : "viewer",
    viewerThumbnailSize: record.viewerThumbnailSize === "small" || record.viewerThumbnailSize === "large"
      ? record.viewerThumbnailSize
      : "medium",
  }
}

export function getGalleryPresentationMode(value: unknown): GalleryPresentationMode {
  return asRecord(value).galleryPresentationMode === "inherit" ? "inherit" : "custom"
}

export function getGalleryPresentationUndo(value: unknown): GalleryPresentationUndo | null {
  const record = asRecord(value)
  const undo = asRecord(record.galleryPresentationPrevious)
  if (Object.keys(undo).length === 0) return null
  return {
    ...normalizeGalleryPresentationDefaults(undo),
    galleryPresentationMode: undo.galleryPresentationMode === "inherit" ? "inherit" : "custom",
  }
}

export function withGalleryPresentation(
  value: unknown,
  defaults: GalleryPresentationDefaults,
  options: { captureUndo?: boolean; mode?: GalleryPresentationMode } = {},
) {
  const record = asRecord(value)
  const existingUndo = getGalleryPresentationUndo(record)
  const undo = options.captureUndo && !existingUndo
    ? {
        ...normalizeGalleryPresentationDefaults(record),
        galleryPresentationMode: getGalleryPresentationMode(record),
      }
    : existingUndo

  return {
    ...record,
    captionAlignment: defaults.captionAlignment,
    captionSize: defaults.captionSize,
    galleryPresentationMode: options.mode ?? "inherit",
    ...(undo ? { galleryPresentationPrevious: undo } : {}),
    photoLabelFields: defaults.photoLabelFields,
    photoLabelMode: defaults.photoLabelFields[0] ?? "none",
    portfolioOpenMode: defaults.portfolioOpenMode,
    showFileNames: defaults.photoLabelFields.length > 0,
    viewerThumbnailSize: defaults.viewerThumbnailSize,
  }
}

export function restoreGalleryPresentation(value: unknown) {
  const record = asRecord(value)
  const undo = getGalleryPresentationUndo(record)
  if (!undo) return null
  const withoutUndo = { ...record }
  delete withoutUndo.galleryPresentationPrevious
  return withGalleryPresentation(withoutUndo, undo, {
    mode: undo.galleryPresentationMode,
  })
}

export function hasGalleryPresentationUndo(value: unknown) {
  return getGalleryPresentationUndo(value) !== null
}

export function portfolioMatchesPresentationGroup(
  settings: Record<string, unknown>,
  groupId: string,
  groupName: string,
) {
  const galleryName = typeof settings.galleryName === "string" ? settings.galleryName.trim() : ""
  return groupId === "default" ? !galleryName : galleryName === groupName
}
