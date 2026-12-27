export const ARCHIVE_MAX_FILE_BYTES = 2 * 1024 ** 3
export const ARCHIVE_SYNC_MAX_FILE_BYTES = 5 * 1024 ** 3
export const ARCHIVE_DELETED_RETENTION_DAYS = 30
export const ARCHIVE_PROVISIONING_FEE_CENTS = 1997
export const ARCHIVE_PROVISIONING_FEE_LABEL = "$19.97"
export const ARCHIVE_PRICING_SUMMARY = `${ARCHIVE_PROVISIONING_FEE_LABEL} one-time setup fee. There are no monthly Archive fees, per-file fees, restore fees, or separate Archive storage charges.`
export const ARCHIVE_PLAN_USAGE_SUMMARY = "Archive uses the storage already included with your PhotoView plan. Upgrade your existing plan only if you need more capacity."

export function archiveProvisioningIsActive(status: string | null | undefined) {
  return status === "ACTIVE" || status === "WAIVED"
}

const ARCHIVE_CONTENT_TYPES: Record<string, string> = {
  "3fr": "image/x-hasselblad-3fr",
  arw: "image/x-sony-arw",
  avif: "image/avif",
  bmp: "image/bmp",
  cof: "application/octet-stream",
  comask: "application/octet-stream",
  cop: "application/octet-stream",
  cos: "application/octet-stream",
  cot: "application/octet-stream",
  cr2: "image/x-canon-cr2",
  cr3: "image/x-canon-cr3",
  crw: "image/x-canon-crw",
  dcr: "image/x-kodak-dcr",
  dng: "image/x-adobe-dng",
  dop: "application/octet-stream",
  erf: "image/x-epson-erf",
  fff: "image/x-hasselblad-fff",
  heic: "image/heic",
  heif: "image/heif",
  icm: "application/vnd.iccprofile",
  icc: "application/vnd.iccprofile",
  iiq: "image/x-phaseone-iiq",
  jpeg: "image/jpeg",
  jxl: "image/jxl",
  jpg: "image/jpeg",
  kdc: "image/x-kodak-kdc",
  mef: "image/x-mamiya-mef",
  mfw: "image/x-mamiya-mfw",
  mos: "image/x-leaf-mos",
  mrw: "image/x-minolta-mrw",
  nef: "image/x-nikon-nef",
  nrw: "image/x-nikon-nrw",
  on1: "application/octet-stream",
  orf: "image/x-olympus-orf",
  pef: "image/x-pentax-pef",
  pp3: "application/octet-stream",
  png: "image/png",
  psd: "image/vnd.adobe.photoshop",
  psb: "image/vnd.adobe.photoshop",
  ptx: "image/x-pentax-ptx",
  raf: "image/x-fuji-raf",
  raw: "image/x-raw",
  rw2: "image/x-panasonic-rw2",
  rwl: "image/x-leica-rwl",
  sr2: "image/x-sony-sr2",
  srw: "image/x-samsung-srw",
  tif: "image/tiff",
  tiff: "image/tiff",
  webp: "image/webp",
  x3f: "image/x-sigma-x3f",
  xmp: "application/rdf+xml",
}

export const ARCHIVE_ACCEPT = Object.keys(ARCHIVE_CONTENT_TYPES).map((extension) => `.${extension}`).join(",")
export const ARCHIVE_FORMATS_LABEL = "camera RAW files, TIFF, PSD/PSB, HEIC, JPEG, PNG, AVIF, WebP, JPEG XL, color profiles, and editing sidecars such as XMP"

export const ARCHIVE_FILE_TYPE_GROUPS = [
  { label: "Camera RAW", extensions: ["3FR", "ARW", "CR2", "CR3", "CRW", "DCR", "DNG", "ERF", "FFF", "IIQ", "KDC", "MEF", "MFW", "MOS", "MRW", "NEF", "NRW", "ORF", "PEF", "PTX", "RAF", "RAW", "RW2", "RWL", "SR2", "SRW", "X3F"] },
  { label: "Masters & finished images", extensions: ["AVIF", "BMP", "HEIC", "HEIF", "JPEG", "JPG", "JXL", "PNG", "PSD", "PSB", "TIF", "TIFF", "WebP"] },
  { label: "Sidecars & profiles", extensions: ["COF", "COMASK", "COP", "COS", "COT", "DOP", "ICC", "ICM", "ON1", "PP3", "XMP"] },
] as const

export const ARCHIVE_REJECTED_FILE_TYPES = [
  { label: "Video", examples: "MP4, MOV, M4V, AVI, MKV" },
  { label: "Compressed archives", examples: "ZIP, RAR, 7Z" },
  { label: "Documents", examples: "PDF, DOC, DOCX" },
  { label: "Application & catalog files", examples: "EXE, DMG, LRCAT, LRCAT-DATA" },
] as const

export function archiveExtension(fileName: string) {
  return fileName.split(".").pop()?.trim().toLowerCase() ?? ""
}

export function archiveContentType(fileName: string) {
  const extension = archiveExtension(fileName)
  const supported = ARCHIVE_CONTENT_TYPES[extension]
  if (!supported) return null
  return supported
}

export function isArchiveFileName(fileName: string) {
  return Boolean(ARCHIVE_CONTENT_TYPES[archiveExtension(fileName)])
}

export function safeArchiveFileName(fileName: string) {
  const normalized = fileName.normalize("NFKC").replace(/[\\/\0-\x1f\x7f]+/g, "-").trim()
  const compact = normalized.replace(/\s+/g, " ").slice(0, 240)
  return compact || "archived-photo"
}

export function safeArchiveRelativePath(relativePath: string | null | undefined) {
  if (!relativePath?.trim()) return null
  const normalized = relativePath.normalize("NFKC").replace(/\\/g, "/").replace(/[\0-\x1f\x7f]+/g, "-")
  const segments = normalized
    .split("/")
    .map((segment) => segment.trim())
    .filter((segment) => segment && segment !== "." && segment !== "..")
    .map((segment) => segment.slice(0, 240))
  if (segments.length <= 1) return null
  return segments.slice(0, -1).join("/").slice(0, 1000) || null
}

export function archiveFolderLabel(relativePath: string | null | undefined) {
  if (!relativePath) return "Root / individual files"
  const first = relativePath.split("/").filter(Boolean)[0]
  return first || "Root / individual files"
}

export function isArchiveSha256(value: string | null | undefined) {
  return Boolean(value && /^[a-f0-9]{64}$/i.test(value))
}

export function archivePurgeAfter(deletedAt: Date) {
  return new Date(deletedAt.getTime() + ARCHIVE_DELETED_RETENTION_DAYS * 24 * 60 * 60 * 1000)
}

export function safeArchiveObjectPrefix(value: string | null | undefined) {
  const segments = (value || "archive")
    .normalize("NFKC")
    .replace(/\\/g, "/")
    .split("/")
    .map((segment) => segment.trim().replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^\.+$/, ""))
    .filter(Boolean)
  return segments.join("/").slice(0, 240) || "archive"
}

export function archiveObjectPath(workspaceId: string, assetId: string, fileName: string, prefix = process.env.PHOTOVIEW_ARCHIVE_OBJECT_PREFIX) {
  const safeName = safeArchiveFileName(fileName).replace(/[^a-zA-Z0-9._-]+/g, "-")
  return `${safeArchiveObjectPrefix(prefix)}/${workspaceId}/${assetId}/${safeName}`
}

export function summarizeArchiveAssets(assets: Array<{
  checksumVerifiedAt: Date | null
  deletedAt: Date | null
  extension: string
  purgeAfter: Date | null
  sizeBytes: bigint | number
}>, now = new Date()) {
  const activeAssets = assets.filter((asset) => !asset.deletedAt)
  const recoverableAssets = assets.filter((asset) => asset.deletedAt && asset.purgeAfter && asset.purgeAfter > now)
  const pendingPurgeAssets = assets.filter((asset) => asset.deletedAt && (!asset.purgeAfter || asset.purgeAfter <= now))
  const bytes = (rows: typeof assets) => rows.reduce((total, asset) => total + Number(asset.sizeBytes), 0)
  const byType = activeAssets.reduce<Record<string, { bytes: number; files: number }>>((summary, asset) => {
    const key = asset.extension.toUpperCase()
    const current = summary[key] ?? { bytes: 0, files: 0 }
    summary[key] = { bytes: current.bytes + Number(asset.sizeBytes), files: current.files + 1 }
    return summary
  }, {})

  return {
    activeBytes: bytes(activeAssets),
    bytes: bytes(assets),
    byType,
    files: activeAssets.length,
    pendingPurgeBytes: bytes(pendingPurgeAssets),
    recoverableBytes: bytes(recoverableAssets),
    recoverableFiles: recoverableAssets.length,
    verified: assets.filter((asset) => asset.checksumVerifiedAt).length,
  }
}
