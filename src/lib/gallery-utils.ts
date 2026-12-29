import type { MigratedPhoto } from "@/data/migrated-galleries"
import type { SocialSchedule } from "@/lib/social-scheduler"
import type { WatermarkFont, WatermarkPosition } from "@/lib/watermark-style"

export const LOCAL_GALLERY_STORAGE_KEY = "photo-portfolio-galleries-v6"
export const SITE_SETTINGS_STORAGE_KEY = "photo-portfolio-site-settings-v1"

export type SiteCoverMode = "rotate" | "static"
export type SiteAccentColor = "gold" | "emerald" | "blue" | "white"
export type SiteBackgroundStyle = "black" | "soft-black" | "white"
export type SiteDesignScope = "entire-site" | "homepage" | "all-galleries"
export type SiteGalleryDensity = "immersive" | "balanced" | "compact"
export type SiteTemplate =
  | "black-white"
  | "cinematic"
  | "commercial"
  | "editorial"
  | "embedded"
  | "event"
  | "fine-art"
  | "fullscreen"
  | "masonry"
  | "minimal"
  | "portrait"
  | "real-estate"
  | "sidecar"
  | "sports"
  | "travel-journal"
  | "wedding-story"
export type SiteTileShape = "square" | "soft"
export type SiteWidth = "full" | "wide" | "contained"
export type EmbedScope = "all" | "one" | "multiple" | "images"
export type EmbedProfile = {
  galleryIds: string[]
  id: string
  name: string
  photoKeys: string[]
  scope: EmbedScope
  singleGalleryId: string
}
export type SmartFolderProfile = {
  clientName: string
  galleryName: string
  id: string
  name: string
  recursive: boolean
  watchFolder: string
}

export type SiteSettings = {
  allowVisitorCopy: boolean
  allowVisitorDownloads: boolean
  designScope: SiteDesignScope
  embedProfiles: EmbedProfile[]
  galleryDensity: SiteGalleryDensity
  homeContentBlocks: {
    comparison: boolean
    lightroomWorkflow: boolean
    mobileShowcase: boolean
    productPreview: boolean
    roadmap: boolean
  }
  homeCoverDimEnabled: boolean
  homeCoverDimPercent: number
  homeCoverImage?: string
  homeCoverMode: SiteCoverMode
  lightroomImport: {
    apiBaseUrl: string
    apiKey: string
    defaultClientName: string
    defaultGalleryName: string
    enabled: boolean
    makePublicDefault: boolean
  }
  desktopUploader: {
    clientName: string
    enabled: boolean
    galleryName: string
    profiles: SmartFolderProfile[]
    recursive: boolean
    watchFolder: string
  }
  pageWidth: SiteWidth
  preferHdrDisplay: boolean
  publicBackground: SiteBackgroundStyle
  showBreadcrumbs: boolean
  showGalleryImageCounts: boolean
  showGalleryLabels: boolean
  showSiteMenu: boolean
  showSocialLinks: boolean
  socialAccounts: {
    facebook: string
    instagram: string
    linkedin: string
    pinterest: string
    tiktok: string
    x: string
    youtube: string
  }
  siteAccentColor: SiteAccentColor
  siteTemplate: SiteTemplate
  tileShape: SiteTileShape
}

export const defaultSiteSettings: SiteSettings = {
  allowVisitorCopy: false,
  allowVisitorDownloads: false,
  designScope: "entire-site",
  embedProfiles: [
    {
      galleryIds: [],
      id: "embed-1",
      name: "Embed 1",
      photoKeys: [],
      scope: "all",
      singleGalleryId: "",
    },
  ],
  galleryDensity: "immersive",
  homeContentBlocks: {
    comparison: true,
    lightroomWorkflow: true,
    mobileShowcase: true,
    productPreview: true,
    roadmap: true,
  },
  homeCoverDimEnabled: true,
  homeCoverDimPercent: 25,
  homeCoverMode: "rotate",
  lightroomImport: {
    apiBaseUrl: "",
    apiKey: "",
    defaultClientName: "",
    defaultGalleryName: "Lightroom Portfolio",
    enabled: false,
    makePublicDefault: false,
  },
  desktopUploader: {
    clientName: "",
    enabled: false,
    galleryName: "Desktop Uploads",
    profiles: [
      {
        clientName: "",
        galleryName: "Desktop Uploads",
        id: "smart-folder-1",
        name: "Smart Folder 1",
        recursive: false,
        watchFolder: "$HOME/Pictures/PhotoView-Exports",
      },
    ],
    recursive: false,
    watchFolder: "$HOME/Pictures/PhotoView-Exports",
  },
  pageWidth: "full",
  preferHdrDisplay: false,
  publicBackground: "black",
  showBreadcrumbs: false,
  showGalleryImageCounts: true,
  showGalleryLabels: true,
  showSiteMenu: true,
  showSocialLinks: true,
  socialAccounts: {
    facebook: "",
    instagram: "",
    linkedin: "",
    pinterest: "",
    tiktok: "",
    x: "",
    youtube: "",
  },
  siteAccentColor: "gold",
  siteTemplate: "cinematic",
  tileShape: "square",
}

export const siteTemplatePresets: Record<SiteTemplate, {
  accent: SiteAccentColor
  description: string
  galleryDensity: SiteGalleryDensity
  label: string
  pageWidth: SiteWidth
  publicBackground: SiteBackgroundStyle
  showBreadcrumbs: boolean
  showGalleryImageCounts: boolean
  showGalleryLabels: boolean
  showSiteMenu: boolean
  tileShape: SiteTileShape
  useCase: string
}> = {
  cinematic: {
    accent: "gold",
    description: "Large dark covers, restrained chrome, and a gallery-first presentation for landscape, travel, and fine art.",
    galleryDensity: "immersive",
    label: "Cinematic dark",
    pageWidth: "full",
    publicBackground: "black",
    showBreadcrumbs: false,
    showGalleryImageCounts: true,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "square",
    useCase: "Travel, landscape, fine art",
  },
  editorial: {
    accent: "gold",
    description: "A lighter portfolio layout with cleaner spacing for photographers who want a magazine-like feel.",
    galleryDensity: "balanced",
    label: "Editorial light",
    pageWidth: "wide",
    publicBackground: "white",
    showBreadcrumbs: true,
    showGalleryImageCounts: true,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "soft",
    useCase: "Portraits, people, creative series",
  },
  minimal: {
    accent: "white",
    description: "Quiet labels, compact navigation, and square covers for portfolios that should feel like a clean index.",
    galleryDensity: "compact",
    label: "Minimal grid",
    pageWidth: "contained",
    publicBackground: "soft-black",
    showBreadcrumbs: false,
    showGalleryImageCounts: false,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "square",
    useCase: "Fine art, personal collections",
  },
  sidecar: {
    accent: "blue",
    description: "A left-nav inspired structure for larger portfolios where browsing many galleries matters.",
    galleryDensity: "balanced",
    label: "Sidecar browse",
    pageWidth: "wide",
    publicBackground: "black",
    showBreadcrumbs: true,
    showGalleryImageCounts: true,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "soft",
    useCase: "Travel collections, multi-year projects",
  },
  event: {
    accent: "emerald",
    description: "Bold, high-density covers for fast scanning and energetic personal collections.",
    galleryDensity: "compact",
    label: "Event wall",
    pageWidth: "full",
    publicBackground: "black",
    showBreadcrumbs: true,
    showGalleryImageCounts: true,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "soft",
    useCase: "Events, sports, schools",
  },
  "wedding-story": {
    accent: "gold",
    description: "Soft, story-led presentation with generous spacing and elegant cover cards for narrative portfolios.",
    galleryDensity: "balanced",
    label: "Story sequence",
    pageWidth: "wide",
    publicBackground: "white",
    showBreadcrumbs: true,
    showGalleryImageCounts: true,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "soft",
    useCase: "Trips, personal stories, life events",
  },
  portrait: {
    accent: "gold",
    description: "Portrait-forward covers with taller cards and quiet labels for people, character, and personal projects.",
    galleryDensity: "balanced",
    label: "Portrait series",
    pageWidth: "contained",
    publicBackground: "soft-black",
    showBreadcrumbs: false,
    showGalleryImageCounts: true,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "soft",
    useCase: "Portraits, people, personal projects",
  },
  commercial: {
    accent: "blue",
    description: "Polished project tiles for product, architecture, corporate, and brand photography portfolios.",
    galleryDensity: "balanced",
    label: "Commercial brand",
    pageWidth: "wide",
    publicBackground: "white",
    showBreadcrumbs: true,
    showGalleryImageCounts: false,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "square",
    useCase: "Commercial, brand, product",
  },
  "fine-art": {
    accent: "white",
    description: "Museum-like spacing, minimal labels, and a restrained black viewing environment for art series.",
    galleryDensity: "immersive",
    label: "Fine art collector",
    pageWidth: "contained",
    publicBackground: "black",
    showBreadcrumbs: false,
    showGalleryImageCounts: false,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "square",
    useCase: "Fine art, editions, collections",
  },
  "travel-journal": {
    accent: "gold",
    description: "Location-led covers with generous cards for destination galleries and visual travel journals.",
    galleryDensity: "immersive",
    label: "Travel journal",
    pageWidth: "full",
    publicBackground: "soft-black",
    showBreadcrumbs: true,
    showGalleryImageCounts: true,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "soft",
    useCase: "Travel, documentary, places",
  },
  sports: {
    accent: "emerald",
    description: "Fast, high-contrast browsing for action galleries where people need to scan many images quickly.",
    galleryDensity: "compact",
    label: "Sports action",
    pageWidth: "full",
    publicBackground: "black",
    showBreadcrumbs: true,
    showGalleryImageCounts: true,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "square",
    useCase: "Sports, races, tournaments",
  },
  "real-estate": {
    accent: "blue",
    description: "Wide, clean gallery cards that favor interiors, architecture, hospitality, and property tours.",
    galleryDensity: "balanced",
    label: "Real estate",
    pageWidth: "wide",
    publicBackground: "white",
    showBreadcrumbs: true,
    showGalleryImageCounts: true,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "soft",
    useCase: "Real estate, architecture, venues",
  },
  "black-white": {
    accent: "white",
    description: "A monochrome-first presentation with high contrast and reduced color noise around the images.",
    galleryDensity: "balanced",
    label: "Black and white",
    pageWidth: "wide",
    publicBackground: "black",
    showBreadcrumbs: false,
    showGalleryImageCounts: false,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "square",
    useCase: "Monochrome, street, documentary",
  },
  masonry: {
    accent: "gold",
    description: "Mixed card proportions for portfolios that combine portrait, landscape, and square imagery.",
    galleryDensity: "compact",
    label: "Masonry portfolio",
    pageWidth: "wide",
    publicBackground: "soft-black",
    showBreadcrumbs: true,
    showGalleryImageCounts: true,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "soft",
    useCase: "Mixed orientation portfolios",
  },
  fullscreen: {
    accent: "white",
    description: "A showcase-first layout with large, nearly full-screen cover cards and very restrained labels.",
    galleryDensity: "immersive",
    label: "Fullscreen showcase",
    pageWidth: "full",
    publicBackground: "black",
    showBreadcrumbs: false,
    showGalleryImageCounts: false,
    showGalleryLabels: true,
    showSiteMenu: true,
    tileShape: "square",
    useCase: "Hero portfolios, presentations",
  },
  embedded: {
    accent: "gold",
    description: "A compact, low-chrome template designed to drop cleanly into an existing photographer website.",
    galleryDensity: "compact",
    label: "Embedded minimal",
    pageWidth: "contained",
    publicBackground: "black",
    showBreadcrumbs: false,
    showGalleryImageCounts: false,
    showGalleryLabels: true,
    showSiteMenu: false,
    tileShape: "soft",
    useCase: "Embeds, portfolio modules",
  },
}

export function getSiteTemplatePreset(template: SiteTemplate) {
  return siteTemplatePresets[template] ?? siteTemplatePresets.cinematic
}

export function mergeSiteSettings(settings?: Partial<SiteSettings>): SiteSettings {
  const embedProfiles = Array.isArray(settings?.embedProfiles) && settings.embedProfiles.length > 0
    ? settings.embedProfiles.map((profile, index) => ({
        galleryIds: Array.isArray(profile.galleryIds) ? profile.galleryIds.filter((id): id is string => typeof id === "string") : [],
        id: typeof profile.id === "string" && profile.id.trim() ? profile.id : `embed-${index + 1}`,
        name: typeof profile.name === "string" && profile.name.trim() ? profile.name : `Embed ${index + 1}`,
        photoKeys: Array.isArray(profile.photoKeys) ? profile.photoKeys.filter((key): key is string => typeof key === "string") : [],
        scope: ["all", "one", "multiple", "images"].includes(profile.scope) ? profile.scope : "all",
        singleGalleryId: typeof profile.singleGalleryId === "string" ? profile.singleGalleryId : "",
      }))
    : defaultSiteSettings.embedProfiles
  const legacyDesktopUploader = {
    clientName: typeof settings?.desktopUploader?.clientName === "string"
      ? settings.desktopUploader.clientName
      : defaultSiteSettings.desktopUploader.clientName,
    galleryName: typeof settings?.desktopUploader?.galleryName === "string" && settings.desktopUploader.galleryName.trim()
      ? settings.desktopUploader.galleryName
      : defaultSiteSettings.desktopUploader.galleryName,
    recursive: Boolean(settings?.desktopUploader?.recursive),
    watchFolder: typeof settings?.desktopUploader?.watchFolder === "string" && settings.desktopUploader.watchFolder.trim()
      ? settings.desktopUploader.watchFolder
      : defaultSiteSettings.desktopUploader.watchFolder,
  }
  const smartFolderProfiles = Array.isArray(settings?.desktopUploader?.profiles) && settings.desktopUploader.profiles.length > 0
    ? settings.desktopUploader.profiles.slice(0, 12).map((profile, index) => ({
        clientName: typeof profile.clientName === "string" ? profile.clientName : "",
        galleryName: typeof profile.galleryName === "string" && profile.galleryName.trim()
          ? profile.galleryName
          : `Desktop Uploads ${index + 1}`,
        id: typeof profile.id === "string" && profile.id.trim() ? profile.id : `smart-folder-${index + 1}`,
        name: typeof profile.name === "string" && profile.name.trim() ? profile.name : `Smart Folder ${index + 1}`,
        recursive: Boolean(profile.recursive),
        watchFolder: typeof profile.watchFolder === "string" && profile.watchFolder.trim()
          ? profile.watchFolder
          : `$HOME/Pictures/PhotoView-Exports-${index + 1}`,
      }))
    : [{ ...legacyDesktopUploader, id: "smart-folder-1", name: "Smart Folder 1" }]

  return {
    ...defaultSiteSettings,
    ...settings,
    embedProfiles,
    homeContentBlocks: {
      ...defaultSiteSettings.homeContentBlocks,
      ...settings?.homeContentBlocks,
    },
    socialAccounts: {
      ...defaultSiteSettings.socialAccounts,
      ...settings?.socialAccounts,
    },
    lightroomImport: {
      ...defaultSiteSettings.lightroomImport,
      ...settings?.lightroomImport,
    },
    desktopUploader: {
      ...defaultSiteSettings.desktopUploader,
      ...settings?.desktopUploader,
      profiles: smartFolderProfiles,
    },
  }
}

export type PortfolioPhoto = MigratedPhoto & {
  camera?: string
  caption?: string
  category?: string
  capturedDate?: string
  hidden?: boolean
  lens?: string
  location?: string
  notes?: string
  story?: string
  tags?: string[]
  trip?: string
}

export type PortfolioGallerySettings = {
  clientSelectionsEnabled?: boolean
  clientSelectionNotesEnabled?: boolean
  allowFavorites?: boolean
  allowDownloads?: boolean
  allowSocialSharing?: boolean
  allowVisitorCopy?: boolean
  allowVisitorDownloads?: boolean
  embedEnabled?: boolean
  galleryName?: string
  infoDate?: string
  infoLocation?: string
  infoNotes?: string
  infoPaneDefaultOpen?: boolean
  infoPaneEnabled?: boolean
  infoTime?: string
  password?: string
  photoLabelFields?: PhotoLabelField[]
  photoLabelMode?: "caption" | "title" | "file-name" | "none"
  captionAlignment?: "left" | "center" | "right"
  captionSize?: "small" | "medium" | "large"
  canRevertPresentation?: boolean
  galleryPresentationMode?: "custom" | "inherit"
  galleryPresentationPrevious?: {
    captionAlignment: "left" | "center" | "right"
    captionSize: "small" | "medium" | "large"
    galleryPresentationMode: "custom" | "inherit"
    photoLabelFields: PhotoLabelField[]
    portfolioOpenMode: "viewer" | "thumbnail-grid"
    viewerThumbnailSize: "small" | "medium" | "large"
  }
  portfolioLabelMode?: "client" | "category" | "hidden"
  portfolioLabelText?: string
  portfolioOpenMode?: "viewer" | "thumbnail-grid"
  preferHdrDisplay?: boolean
  viewerThumbnailSize?: "small" | "medium" | "large"
  seoDescription?: string
  seoTitle?: string
  showFileNames?: boolean
  socialImageUrl?: string
  socialSchedule?: SocialSchedule
  twoFactorEnabled?: boolean
  watermarkEnabled?: boolean
  watermarkFont?: WatermarkFont
  watermarkImageUrl?: string
  watermarkMode?: "text" | "image" | "both"
  watermarkOpacity?: number
  watermarkPosition?: WatermarkPosition
  watermarkSize?: number
  watermarkColor?: string
  watermarkText?: string
}

export type PhotoLabelField = "caption" | "title" | "file-name"

export type PortfolioGallery = {
  accessId?: string
  portfolioGroupId?: string
  id: string
  name: string
  client: string
  status: "Draft" | "Proofing" | "For sale" | "Delivered"
  privacy: "Private link" | "Password" | "Client portal" | "Public"
  images: number
  favorites: number
  revenue: string
  cover: string
  coverPhotoId?: string
  description: string
  url?: string
  workspaceSlug?: string
  websiteSubdomain?: string
  parentGalleryProtection?: {
    id: string
    name: string
    twoFactorEnabled: boolean
  }
  photos?: PortfolioPhoto[]
} & PortfolioGallerySettings

export function isPublicPortfolioGallery(gallery: Pick<PortfolioGallery, "privacy">) {
  return gallery.privacy === "Public"
}

export function getPortfolioPhotoDisplayLabel(
  gallery: Pick<PortfolioGallery, "photoLabelFields" | "photoLabelMode" | "showFileNames">,
  photo?: PortfolioPhoto,
) {
  const explicitFields = gallery.photoLabelFields
  if (explicitFields) {
    return explicitFields
      .map((field) => {
        if (field === "caption") return photo?.caption?.trim() ?? ""
        if (field === "title") return photo?.title?.trim() ?? ""
        return photo?.fileName?.trim() ?? ""
      })
      .filter((value, index, values) => Boolean(value) && values.indexOf(value) === index)
      .join(" · ")
  }

  const mode = gallery.photoLabelMode ?? (gallery.showFileNames === false ? "none" : "file-name")

  if (mode === "caption") return photo?.caption?.trim() ?? ""
  if (mode === "title") return photo?.title?.trim() ?? ""
  if (mode === "file-name") return photo?.fileName?.trim() || photo?.title?.trim() || ""
  return ""
}

export function isRenderableImage(photo: MigratedPhoto) {
  if (photo.kind === "Video") return false
  return Boolean(photo.displayUrl || photo.thumbnailUrl) || /\.(jpe?g|png|webp|gif|heic|heif|tiff?)$/i.test(photo.fileName)
}

export function isVisibleRenderableImage(photo: PortfolioPhoto) {
  return !photo.hidden && isRenderableImage(photo)
}

export function isVideoAsset(photo: MigratedPhoto) {
  return photo.kind === "Video" || /\.(mp4|mov)$/i.test(photo.fileName)
}

export function isRenderableAsset(photo: MigratedPhoto) {
  return isVideoAsset(photo) || isRenderableImage(photo)
}

export function isVisibleRenderableAsset(photo: PortfolioPhoto) {
  return !photo.hidden && isRenderableAsset(photo)
}

export function getDisplayUrl(photo?: MigratedPhoto) {
  return getDeliveryVariantUrl(photo, "display") ?? photo?.displayUrl ?? photo?.blobUrl
}

export function getPreferredDisplayUrl(photo: MigratedPhoto | undefined, preferHdrDisplay: boolean) {
  if (!photo) return undefined

  return preferHdrDisplay
    ? getDeliveryVariantUrl(photo, "original") ?? photo.blobUrl ?? photo.displayUrl
    : getDisplayUrl(photo)
}

export function getPhotoCover(photo?: MigratedPhoto) {
  return photo ? getDisplayUrl(photo) ?? photo.thumbnailUrl ?? photo.blobUrl : undefined
}

export function getThumbnailUrl(photo: MigratedPhoto) {
  return getDeliveryVariantUrl(photo, "thumbnail") ?? photo.thumbnailUrl ?? photo.displayUrl ?? photo.blobUrl
}

export type MeteredAssetVariant = "display" | "download" | "original" | "thumbnail"

export function getMeteredPhotoUrl(galleryId: string, photo: MigratedPhoto | undefined, variant: MeteredAssetVariant = "display") {
  if (!photo?.id) return undefined

  return getDeliveryVariantUrl(photo, variant) ?? `/api/media/${encodeURIComponent(galleryId)}/${encodeURIComponent(photo.id)}?variant=${variant}`
}

function getDeliveryVariantUrl(photo: MigratedPhoto | undefined, variant: MeteredAssetVariant) {
  if (!photo?.deliveryUrl) return undefined
  const separator = photo.deliveryUrl.includes("?") ? "&" : "?"
  return `${photo.deliveryUrl}${separator}variant=${variant}`
}

export function getMeteredGalleryCoverUrl(gallery: Pick<PortfolioGallery, "cover" | "coverPhotoId" | "id" | "photos">) {
  const coverPhoto = (gallery.photos ?? []).find((photo) => photoMatchesCover(photo, gallery.cover, gallery.coverPhotoId))
  return getMeteredPhotoUrl(gallery.id, coverPhoto, "display") ?? gallery.cover
}

export function getPublicGalleryCoverUrl(gallery: Pick<PortfolioGallery, "cover" | "coverPhotoId" | "id" | "photos" | "workspaceSlug">) {
  return gallery.workspaceSlug ? getMeteredGalleryCoverUrl(gallery) : gallery.cover
}

export function getMeteredDisplayUrl(galleryId: string, photo: MigratedPhoto | undefined, preferHdrDisplay = false) {
  return getMeteredPhotoUrl(galleryId, photo, preferHdrDisplay ? "original" : "display")
}

export function getMeteredThumbnailUrl(galleryId: string, photo: MigratedPhoto) {
  return getMeteredPhotoUrl(galleryId, photo, "thumbnail") ?? getThumbnailUrl(photo)
}

export function getMeteredDownloadUrl(galleryId: string, photo: MigratedPhoto | undefined) {
  return getMeteredPhotoUrl(galleryId, photo, "download")
}

export function normalizeAssetUrl(url?: string) {
  if (!url) return ""

  try {
    const parsedUrl = new URL(url)
    parsedUrl.search = ""
    parsedUrl.hash = ""
    return parsedUrl.toString().toLowerCase()
  } catch {
    return url.split("?")[0].split("#")[0].toLowerCase()
  }
}

function photoDedupeKeys(photo: MigratedPhoto) {
  return [
    ...[
      photo.deliveryUrl,
      photo.blobUrl,
      photo.displayUrl,
      photo.thumbnailUrl,
      photo.sourceUrl,
    ].flatMap(assetIdentityKeys),
    photo.deliveryUrl,
    normalizeAssetUrl(photo.blobUrl),
    normalizeAssetUrl(photo.displayUrl),
    normalizeAssetUrl(photo.thumbnailUrl),
    normalizeAssetUrl(photo.sourceUrl),
    photo.id ? `id:${photo.id.toLowerCase()}` : "",
    `media:${photo.fileName.toLowerCase()}:${photo.width ?? ""}:${photo.height ?? ""}:${photo.bytes ?? ""}`,
  ].filter((key): key is string => Boolean(key))
}

export function assetIdentityKeys(url?: string | null) {
  if (!url) return []

  const normalized = normalizeAssetUrl(url)
  return normalized ? [`url:${normalized}`] : []
}

export function photoMatchesCover(photo: MigratedPhoto, cover: string, coverPhotoId?: string) {
  const normalizedCoverPhotoId = coverPhotoId?.trim().toLowerCase()
  if (normalizedCoverPhotoId && photo.id.trim().toLowerCase() === normalizedCoverPhotoId) return true

  const coverKeys = new Set(assetIdentityKeys(cover))
  const photoKeys = new Set([
    ...(photo.id ? [`id:${photo.id.trim().toLowerCase()}`] : []),
    ...[
      getDeliveryVariantUrl(photo, "display"),
      photo.blobUrl,
      photo.displayUrl,
      photo.thumbnailUrl,
      photo.sourceUrl,
    ].flatMap(assetIdentityKeys),
  ])

  return Array.from(photoKeys).some((key) => coverKeys.has(key))
}

export function uniqueGalleryPhotos(photos: PortfolioPhoto[], cover: string, coverPhotoId?: string) {
  const seen = new Set<string>()
  const normalizedCoverPhotoId = coverPhotoId?.trim().toLowerCase()

  return photos.filter((photo) => {
    if (
      !isVisibleRenderableAsset(photo) ||
      photoMatchesCover(photo, cover) ||
      (normalizedCoverPhotoId && photo.id.trim().toLowerCase() === normalizedCoverPhotoId)
    ) return false

    const keys = photoDedupeKeys(photo)
    if (keys.some((key) => seen.has(key))) return false

    keys.forEach((key) => seen.add(key))
    return true
  })
}

export function activeGalleryPhoto(
  photos: PortfolioPhoto[],
  publicSequence: PortfolioPhoto[],
  activeIndex: number,
  cover: string,
  coverPhotoId?: string,
) {
  if (activeIndex >= 0) return publicSequence[activeIndex]
  if (activeIndex !== -1) return undefined

  return photos.find((photo) => isVisibleRenderableAsset(photo) && photoMatchesCover(photo, cover, coverPhotoId))
}

export function publicGalleryPath(galleryId: string, workspaceSlug?: string) {
  return workspaceSlug
    ? `/g/${encodeURIComponent(workspaceSlug)}/${encodeURIComponent(galleryId)}`
    : `/g/${encodeURIComponent(galleryId)}`
}

export function publicGalleryPhotoPath(galleryId: string, photoId: string, workspaceSlug?: string) {
  const path = publicGalleryPath(galleryId, workspaceSlug)
  const normalizedPhotoId = photoId.trim()

  return normalizedPhotoId ? `${path}?photo=${encodeURIComponent(normalizedPhotoId)}` : path
}

export function requestedPublicGalleryPhotoId(search?: string) {
  if (!search) return ""
  const encodedPhotoId = search.match(/(?:^|[?&])photo=([^&]*)/)?.[1]
  if (!encodedPhotoId) return ""

  try {
    return decodeURIComponent(encodedPhotoId.replace(/\+/g, " ")).trim()
  } catch {
    return ""
  }
}

export function publicPortfolioPath(workspaceSlug?: string, galleryName?: string | null) {
  const normalizedWorkspaceSlug = workspaceSlug?.trim()
  const path = normalizedWorkspaceSlug
    ? `/portfolio/${encodeURIComponent(normalizedWorkspaceSlug)}`
    : "/portfolio"
  const normalizedGalleryName = galleryName?.trim()
  return normalizedGalleryName ? `${path}?gallery=${encodeURIComponent(normalizedGalleryName)}` : path
}

export function mobilePortfolioPath(workspaceSlug: string, galleryIds?: string[]) {
  const normalizedWorkspaceSlug = workspaceSlug.trim()
  if (!normalizedWorkspaceSlug) return "/portfolio?mobile=1"

  const path = `/mobile/${encodeURIComponent(normalizedWorkspaceSlug)}`
  if (galleryIds === undefined) return path

  const search = new URLSearchParams()
  search.set("galleries", Array.from(new Set(galleryIds.map((id) => id.trim()).filter(Boolean))).join(","))
  return `${path}?${search.toString()}`
}

export type EmbedPortfolioSelection = {
  galleryIds?: string[]
  photoKeys?: string[]
}

function normalizedEmbedSelection(values: string[] | undefined, limit: number) {
  return Array.from(new Set((values ?? []).map((value) => value.trim()).filter(Boolean))).slice(0, limit)
}

export function embedPhotoKey(galleryId: string, photoId: string) {
  return `${galleryId.trim()}::${photoId.trim()}`
}

export function parseEmbedPhotoKey(value: string) {
  const separatorIndex = value.indexOf("::")
  if (separatorIndex <= 0 || separatorIndex === value.length - 2) return null

  return {
    galleryId: value.slice(0, separatorIndex),
    photoId: value.slice(separatorIndex + 2),
  }
}

export function embedPortfolioPath(workspaceSlug?: string, selection: EmbedPortfolioSelection = {}) {
  const normalizedWorkspaceSlug = workspaceSlug?.trim()
  if (!normalizedWorkspaceSlug) return "/embed"

  const path = `/embed/${encodeURIComponent(normalizedWorkspaceSlug)}`
  const galleryIds = normalizedEmbedSelection(selection.galleryIds, 100)
  const photoKeys = normalizedEmbedSelection(selection.photoKeys, 50)
  const search = new URLSearchParams()

  if (photoKeys.length > 0) {
    search.set("photos", photoKeys.join(","))
  } else if (galleryIds.length > 0) {
    search.set("galleries", galleryIds.join(","))
  }

  const query = search.toString()
  return query ? `${path}?${query}` : path
}

export function embedGalleryPath(galleryId: string, workspaceSlug?: string) {
  return workspaceSlug
    ? `/embed/${encodeURIComponent(workspaceSlug)}/${encodeURIComponent(galleryId)}`
    : `/embed/${encodeURIComponent(galleryId)}`
}

export function galleryAccessPath(galleryId: string, workspaceSlug?: string) {
  return workspaceSlug
    ? `/api/gallery-access/${encodeURIComponent(workspaceSlug)}/${encodeURIComponent(galleryId)}`
    : `/api/gallery-access/${encodeURIComponent(galleryId)}`
}

export function resolvePublicGallerySegments(segments: string[]) {
  if (segments.length === 1 && segments[0]) {
    return {
      gallerySlug: segments[0],
      workspaceSlug: undefined,
    }
  }

  if (segments.length === 2 && segments[0] && segments[1]) {
    return {
      gallerySlug: segments[1],
      workspaceSlug: segments[0],
    }
  }

  return null
}
