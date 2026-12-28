export const ARCHIVE_DESKTOP_RELEASE_VERSION = "0.1.1"

export const ARCHIVE_DESKTOP_MAC_RELEASES = {
  "mac-arm64": {
    "architecture": "Apple silicon",
    "fileName": "PhotoView-Archive-0.1.1-mac-arm64.dmg",
    "objectPath": "releases/archive-desktop/0.1.1/PhotoView-Archive-0.1.1-mac-arm64.dmg",
    "sha256": "b02757fe82921fd49167246c396bf2978fbfae541cf8c99aabd16d3b3651ac14",
    "sha256Base64": "sCdX/oKSH9SRZyRsOWvyl4+/rlQc+Mmaq9FtOzZRrBQ=",
    "sizeBytes": 122042553
  },
  "mac-x64": {
    "architecture": "Intel",
    "fileName": "PhotoView-Archive-0.1.1-mac-x64.dmg",
    "objectPath": "releases/archive-desktop/0.1.1/PhotoView-Archive-0.1.1-mac-x64.dmg",
    "sha256": "b92f99c9cc01bb4c38a8d64a977699bef99bf9e5bd52739a0a3e71b7e136a441",
    "sha256Base64": "uS+ZycwBu0w4qNZKl3aZvvmb+eW9UnOaCj5xt+E2pEE=",
    "sizeBytes": 129326096
  }
} as const

export type ArchiveDesktopMacPlatform = keyof typeof ARCHIVE_DESKTOP_MAC_RELEASES

export function isArchiveDesktopMacPlatform(value: string): value is ArchiveDesktopMacPlatform {
  return Object.prototype.hasOwnProperty.call(ARCHIVE_DESKTOP_MAC_RELEASES, value)
}
