export const ARCHIVE_MAX_FILE_BYTES = 5 * 1024 ** 3
export const ARCHIVE_DELETED_RETENTION_DAYS = 30
export const ARCHIVE_PROVISIONING_FEE_CENTS = 1995
export const ARCHIVE_PROVISIONING_FEE_LABEL = "$19.95"

export function archiveProvisioningIsActive(status: string | null | undefined) {
  return status === "ACTIVE" || status === "WAIVED"
}

const ARCHIVE_CONTENT_TYPES: Record<string, string> = {
  arw: "image/x-sony-arw",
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
  heic: "image/heic",
  heif: "image/heif",
  icm: "application/vnd.iccprofile",
  iiq: "image/x-phaseone-iiq",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  mos: "image/x-leaf-mos",
  mrw: "image/x-minolta-mrw",
  nef: "image/x-nikon-nef",
  nrw: "image/x-nikon-nrw",
  on1: "application/octet-stream",
  orf: "image/x-olympus-orf",
  pef: "image/x-pentax-pef",
  pp3: "application/octet-stream",
  psd: "image/vnd.adobe.photoshop",
  raf: "image/x-fuji-raf",
  raw: "image/x-raw",
  rw2: "image/x-panasonic-rw2",
  rwl: "image/x-leica-rwl",
  sr2: "image/x-sony-sr2",
  srw: "image/x-samsung-srw",
  tif: "image/tiff",
  tiff: "image/tiff",
  x3f: "image/x-sigma-x3f",
  xmp: "application/rdf+xml",
}

export const ARCHIVE_ACCEPT = Object.keys(ARCHIVE_CONTENT_TYPES).map((extension) => `.${extension}`).join(",")
export const ARCHIVE_FORMATS_LABEL = "common camera RAW files, TIFF, PSD, HEIC, JPEG, and editing sidecars such as XMP"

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

export function isArchiveSha256(value: string | null | undefined) {
  return Boolean(value && /^[a-f0-9]{64}$/i.test(value))
}

export function archivePurgeAfter(deletedAt: Date) {
  return new Date(deletedAt.getTime() + ARCHIVE_DELETED_RETENTION_DAYS * 24 * 60 * 60 * 1000)
}

export function archiveObjectPath(workspaceId: string, assetId: string, fileName: string) {
  const safeName = safeArchiveFileName(fileName).replace(/[^a-zA-Z0-9._-]+/g, "-")
  return `archive/${workspaceId}/${assetId}/${safeName}`
}
