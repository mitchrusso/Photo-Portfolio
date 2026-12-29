export const ARCHIVE_DESKTOP_RELEASE_VERSION = "0.1.2"

export const ARCHIVE_DESKTOP_MAC_RELEASES = {
  "mac-arm64": {
    "architecture": "Apple silicon",
    "fileName": "PhotoView-Archive-0.1.2-mac-arm64.dmg",
    "objectPath": "releases/archive-desktop/0.1.2/PhotoView-Archive-0.1.2-mac-arm64.dmg",
    "sha256": "82448b3da51c3212d6df29c498d2956e02d33af5861f7a93d8447758cbb8bbcd",
    "sha256Base64": "gkSLPaUcMhLW3ynEmNKVbgLTOvWGH3qT2ER3WMu4u80=",
    "sizeBytes": 122039314
  },
  "mac-x64": {
    "architecture": "Intel",
    "fileName": "PhotoView-Archive-0.1.2-mac-x64.dmg",
    "objectPath": "releases/archive-desktop/0.1.2/PhotoView-Archive-0.1.2-mac-x64.dmg",
    "sha256": "ebe5422bce8e971d338f6d68f4fb362fe616c99c150e862dd802c0acf9d02840",
    "sha256Base64": "6+VCK86Olx0zj21o9Ps2L+YWyZwVDoYt2ALArPnQKEA=",
    "sizeBytes": 129327154
  }
} as const

export type ArchiveDesktopMacPlatform = keyof typeof ARCHIVE_DESKTOP_MAC_RELEASES

export function isArchiveDesktopMacPlatform(value: string): value is ArchiveDesktopMacPlatform {
  return Object.prototype.hasOwnProperty.call(ARCHIVE_DESKTOP_MAC_RELEASES, value)
}
