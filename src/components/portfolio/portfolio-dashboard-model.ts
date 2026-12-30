import type { PortfolioGallery, PortfolioPhoto } from "@/lib/gallery-utils"
import type { ShowcaseCategory } from "@/lib/showcase-utils"

type Gallery = PortfolioGallery

export type SettingsTab = "setup" | "account" | "websites" | "design" | "sharing" | "scheduler" | "gallery" | "imports" | "mobile" | "archive" | "storage"
export type LibraryFilter = "all" | "visible" | "hidden" | "untagged" | "uncaptioned"

export const starterGallery: Gallery = {
  allowDownloads: true,
  client: "Personal",
  cover: "/marketing-preview/sunset-panorama.png",
  description: "Your first portfolio is ready for uploads, curation, and sharing.",
  favorites: 0,
  id: "my-first-portfolio",
  images: 0,
  infoPaneDefaultOpen: false,
  infoPaneEnabled: false,
  name: "My First Portfolio",
  photoLabelMode: "none",
  photos: [],
  privacy: "Private link",
  revenue: "$0",
  showFileNames: false,
  status: "Draft",
}

const showcaseCategoryByGalleryKeyword: Array<[string, ShowcaseCategory]> = [
  ["sloss", "Architecture"],
  ["chicago", "Architecture"],
  ["slovenia", "Architecture"],
  ["greenland", "Landscape"],
  ["lofoten", "Landscape"],
  ["moab", "Fine Art"],
  ["brazil", "Black & White"],
  ["egypt", "Travel"],
  ["jordan", "Travel"],
  ["myanmar", "Travel"],
  ["bhutan", "Travel"],
]

export const settingsTabs: Array<{ id: SettingsTab; label: string; description: string; help: string; helpQuestion: string }> = [
  { id: "setup", label: "Social Settings", description: "Social profile links and sharing destinations", help: "Add the public social profiles you use to promote your work. Saved accounts become available throughout PhotoView.io sharing tools.", helpQuestion: "How do I add and manage my social profile links?" },
  { id: "account", label: "My Account", description: "Plan, usage, and billing", help: "Confirm the signed-in account, review plan and trial status, manage payment details, referrals, cancellation, and subscriber access.", helpQuestion: "How do I manage my PhotoView.io account, plan, and billing?" },
  { id: "websites", label: "My Websites", description: "Website names, activation, URLs, and domains", help: "Create and name unlimited website drafts for free. Edit, save, and preview a draft before activating it. A draft has no public URL. Under Activate this website, choose its PhotoView.io address and complete the $1.29 monthly-equivalent paid commitment; lifetime accounts choose monthly billing or the displayed prorated annual balance. After activation, the website receives its PhotoView.io URL and can connect one optional custom domain.", helpQuestion: "How do I create, activate, and manage more than one PhotoView website?" },
  { id: "design", label: "Design", description: "Homepage, templates, and layout", help: "Choose the portfolio used in the live preview, compare gallery templates, and tune the visual presentation of your work.", helpQuestion: "How do I choose and customize a gallery design?" },
  { id: "sharing", label: "Sharing", description: "Links, embeds, social previews, and QR codes", help: "Use PhotoView.io as the central image dashboard for consumer, business, partner, and Shopify sites. Reuse one live iframe across sites that should match, or save separate embed profiles for placements that need different selections.", helpQuestion: "How do I manage several live embeds across external and Shopify websites?" },
  { id: "scheduler", label: "Scheduler", description: "Designed, paced social campaigns", help: "Build a campaign, select photographs and connected accounts, control timing, review every prepared post, and activate only when ready.", helpQuestion: "How do I build, review, and activate a social media campaign?" },
  { id: "gallery", label: "Portfolio", description: "Access, covers, downloads, and watermarking", help: "Choose the active portfolio, then expand the section you need: access, Right-Click Capture/Downloads, Visitor favorites, Client proofing and selections, Photo appearance and captions, or Watermark. Favorites are personal bookmarks; proofing sends choices and comments to you.", helpQuestion: "How do I control portfolio access, downloads, covers, and watermarks?" },
  { id: "imports", label: "Imports", description: "Lightroom, Adobe Bridge, Phone, Smart Folders, SmugMug, and direct upload", help: "Choose one focused import page across the top. Publish selected finished photographs from Lightroom or Adobe Bridge, or use Smart Folders to create up to 12 publishing lanes into separate portfolios.", helpQuestion: "How do I publish finished images from Lightroom, Adobe Bridge, or Smart Folders?" },
  { id: "mobile", label: "Mobile", description: "Companion link and install guide", help: "Choose the portfolios, send the Mobile Companion link, and add it to a phone home screen. Tap a portfolio to open its first photograph, use swipe or arrows, and return with the upper-left control. Changing the included selection produces a new link; update saved shortcuts.", helpQuestion: "How do I create, send, and install a mobile companion link?" },
  { id: "archive", label: "Archive", description: "Private source-file storage and restoration", help: "PhotoView Archive keeps RAW files, TIFF and PSD masters, and sidecars separate from published work. Select Files or Select Folders checks your selection locally; choose Upload to start copying, then wait for Upload Complete and Available files. Desktop folder sync is a separate Mac beta; Windows remains in validation. Restore a copy without removing the archived original, choose how changed files are handled, recover deletions for 30 days, or use secure verified permanent deletion when you need to free space; capacity is released after storage deletion succeeds. Archive has a one-time $19.97 setup fee and no monthly Archive, per-file, restore, or separate storage fees. Files use the storage already included with the PhotoView plan.", helpQuestion: "How do I use PhotoView Archive and restore an original?" },
  { id: "storage", label: "Storage", description: "Usage, file counts, and plan capacity", help: "See how much capacity is used, understand which files count toward storage, and learn what happens as the account approaches its limit.", helpQuestion: "What counts toward storage and what happens when I approach my limit?" },
]

export const libraryFilterOptions: Array<{ id: LibraryFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "visible", label: "Visible" },
  { id: "hidden", label: "Hidden" },
  { id: "untagged", label: "Untagged" },
  { id: "uncaptioned", label: "No caption" },
]

export type AccountSummary = {
  billingCycle: "MONTHLY" | "ANNUAL" | null
  cancelAtPeriodEnd: boolean
  currentPeriodEnd: string | null
  planName: string
  planSlug: string
  referral: {
    convertedCount: number
    earnedStorageBytes: number
    pendingCount: number
    referralCode: string
    referralUrl: string
    rewardDescription: string
  }
  status: string
  storageLimitBytes: number
  storagePercent: number
  storageUsedBytes: number
  stripeCustomerId: string | null
  trialEndsAt: string | null
  workspaceName: string
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

export function normalizeGalleryUrl(url?: string) {
  if (!url) return ""

  try {
    const parsedUrl = new URL(url)
    parsedUrl.hash = ""
    parsedUrl.search = ""
    return parsedUrl.toString().replace(/\/$/, "")
  } catch {
    return url.replace(/\/$/, "")
  }
}

export function inferShowcaseCategory(gallery: Gallery): ShowcaseCategory {
  const haystack = `${gallery.id} ${gallery.name}`.toLowerCase()
  const match = showcaseCategoryByGalleryKeyword.find(([keyword]) => haystack.includes(keyword))
  return match?.[1] ?? "Travel"
}

export function buildShowcaseTags(galleryName: string, category: ShowcaseCategory, title: string) {
  const words = `${galleryName} ${title}`
    .split(/[^a-z0-9]+/i)
    .filter((word) => word.length > 4)
    .slice(0, 3)
    .map((word) => word.toLowerCase())

  return Array.from(new Set([category.toLowerCase(), galleryName.toLowerCase(), ...words])).slice(0, 5)
}

export function dedupeImportedGalleries(incoming: Gallery[], current: Gallery[]) {
  const existingUrls = new Set(current.map((gallery) => normalizeGalleryUrl(gallery.url)).filter(Boolean))
  const existingIds = new Set(current.map((gallery) => gallery.id))
  const added: Gallery[] = []
  let skipped = 0

  for (const gallery of incoming) {
    const galleryUrl = normalizeGalleryUrl(gallery.url)

    if (galleryUrl && existingUrls.has(galleryUrl)) {
      skipped += 1
      continue
    }

    let id = gallery.id
    if (existingIds.has(id)) {
      id = `${id}-${Date.now()}-${added.length + 1}`
    }

    existingIds.add(id)
    if (galleryUrl) existingUrls.add(galleryUrl)
    added.push({ ...gallery, id })
  }

  return { galleries: [...added, ...current], added, skipped }
}

export type ImportResult = {
  source: string
  found: number
  added: number
  skipped: number
}
export type ActivePanel = "photos" | "library" | "settings" | "website"
export type ShowcaseSubmitStatus = "idle" | "submitted" | "duplicate" | "removed"
export type LibraryPhotoItem = {
  gallery: Gallery
  key: string
  photo: PortfolioPhoto
}
export type AiPortfolioSuggestion = {
  captionUpdates: Array<{
    caption: string
    photoId: string
    tags: string[]
  }>
  coverPhotoId: string
  coverReason: string
  duplicateGroups: Array<{
    photoIds: string[]
    reason: string
  }>
  intro: string
  orderReason: string
  orderedPhotoIds: string[]
  socialPosts: {
    email: string
    facebook: string
    instagram: string
    linkedin: string
    pinterest: string
    x: string
  }
  titleIdeas: string[]
}
export type AiPortfolioAction = "curate" | "social"
export type MobileImportPreview = {
  file: File
  id: string
  isVideo: boolean
  selected: boolean
  url: string
}
export type WebsiteWorkPhotoItem = {
  displayLabel: string
  height: number | null
  id: string
  source: string
  title: string
  width: number | null
}
export type WebsiteTripEntry = {
  body: string
  galleryId?: string
  id: string
  imageAlt?: string
  imageCaption?: string
  imageGalleryId?: string
  imagePhotoId?: string
  imageUrl?: string
  linkLabel: string
  linkUrl: string
  meta: string
  title: string
}

export type WebsiteArticleEntry = {
  body: string
  id: string
  imageAlt?: string
  imageGalleryId?: string
  imagePhotoId?: string
  imageUrl?: string
  summary: string
  title: string
  visible: boolean
}
