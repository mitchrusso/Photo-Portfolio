export const MAX_FILE_BYTES = 5 * 1024 ** 3

export const SUPPORTED_EXTENSIONS = new Set(
  "3fr arw avif bmp cof comask cop cos cot cr2 cr3 crw dcr dng dop erf fff heic heif icc icm iiq jpeg jpg jxl kdc mef mfw mos mrw nef nrw on1 orf pef png pp3 psb psd ptx raf raw rw2 rwl sr2 srw tif tiff webp x3f xmp".split(" "),
)

export const DEFAULT_EXCLUDED_NAMES = [
  ".DS_Store",
  ".Spotlight-V100",
  ".TemporaryItems",
  ".Trashes",
  "$RECYCLE.BIN",
  "System Volume Information",
  "Thumbs.db",
  "desktop.ini",
  "node_modules",
]

const CONTENT_TYPES = {
  avif: "image/avif",
  bmp: "image/bmp",
  heic: "image/heic",
  heif: "image/heif",
  icc: "application/vnd.iccprofile",
  icm: "application/vnd.iccprofile",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  jxl: "image/jxl",
  png: "image/png",
  psb: "image/vnd.adobe.photoshop",
  psd: "image/vnd.adobe.photoshop",
  tif: "image/tiff",
  tiff: "image/tiff",
  webp: "image/webp",
  xmp: "application/rdf+xml",
}

export function extensionOf(fileName) {
  const index = fileName.lastIndexOf(".")
  return index >= 0 ? fileName.slice(index + 1).trim().toLowerCase() : ""
}

export function contentTypeFor(fileName) {
  return CONTENT_TYPES[extensionOf(fileName)] || "application/octet-stream"
}

export function isSupportedFile(fileName, excludedExtensions = []) {
  const extension = extensionOf(fileName)
  return SUPPORTED_EXTENSIONS.has(extension) && !new Set(excludedExtensions.map((value) => value.toLowerCase().replace(/^\./, ""))).has(extension)
}

export function shouldExcludeName(name, excludedNames = []) {
  const names = new Set([...DEFAULT_EXCLUDED_NAMES, ...excludedNames].map((value) => value.toLowerCase()))
  return names.has(name.toLowerCase())
}
