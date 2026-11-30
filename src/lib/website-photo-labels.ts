import {
  getPortfolioPhotoDisplayLabel,
  type PortfolioGallery,
  type PortfolioPhoto,
} from "./gallery-utils.ts"

export function getWebsitePhotoDisplayLabel(
  gallery: Pick<PortfolioGallery, "photoLabelFields" | "photoLabelMode" | "showFileNames">,
  photo: PortfolioPhoto | undefined,
  hideWebsitePhotoFileNames: boolean,
) {
  if (!photo) return ""

  if (gallery.photoLabelFields) {
    return getPortfolioPhotoDisplayLabel({
      ...gallery,
      photoLabelFields: hideWebsitePhotoFileNames
        ? gallery.photoLabelFields.filter((field) => field !== "file-name")
        : gallery.photoLabelFields,
    }, photo)
  }

  const labelMode = gallery.photoLabelMode ?? (gallery.showFileNames === false ? "none" : "file-name")
  if (hideWebsitePhotoFileNames && labelMode === "file-name") return ""

  return getPortfolioPhotoDisplayLabel(gallery, photo)
}
