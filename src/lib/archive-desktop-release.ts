export const ARCHIVE_DESKTOP_RELEASE_VERSION = "0.1.0"

export const ARCHIVE_DESKTOP_MAC_RELEASES = {
  "mac-arm64": {
    architecture: "Apple silicon",
    fileName: "PhotoView-Archive-0.1.0-mac-arm64.dmg",
    objectPath: "releases/archive-desktop/0.1.0/PhotoView-Archive-0.1.0-mac-arm64.dmg",
    sha256: "fcddd8dceda487512c7e0793b353ddc3ad1bc03f611c1a55e9b1513577c5d2dc",
    sha256Base64: "/N3Y3O2kh1EsfgeTs1Pdw60bwD9hHBpV6bFRNXfF0tw=",
    sizeBytes: 122_040_803,
  },
  "mac-x64": {
    architecture: "Intel",
    fileName: "PhotoView-Archive-0.1.0-mac-x64.dmg",
    objectPath: "releases/archive-desktop/0.1.0/PhotoView-Archive-0.1.0-mac-x64.dmg",
    sha256: "1f659978a2047a9a5b57b3aaf191f37c2e477be0c5e926635ea45361b391e3f4",
    sha256Base64: "H2WZeKIEeppbV7Oq8ZHzfC5He+DF6SZjXqRTYbOR4/Q=",
    sizeBytes: 129_313_566,
  },
} as const

export type ArchiveDesktopMacPlatform = keyof typeof ARCHIVE_DESKTOP_MAC_RELEASES

export function isArchiveDesktopMacPlatform(value: string): value is ArchiveDesktopMacPlatform {
  return Object.prototype.hasOwnProperty.call(ARCHIVE_DESKTOP_MAC_RELEASES, value)
}
