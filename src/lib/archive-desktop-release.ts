export const ARCHIVE_DESKTOP_RELEASE_VERSION = "0.1.3"

export const ARCHIVE_DESKTOP_MAC_RELEASES = {
  "mac-arm64": {
    "architecture": "Apple silicon",
    "fileName": "PhotoView-Archive-0.1.3-mac-arm64.dmg",
    "objectPath": "releases/archive-desktop/0.1.3/PhotoView-Archive-0.1.3-mac-arm64.dmg",
    "sha256": "07f8ae601b3f5b14b2bfea3ca11554ddb96761b637c97f54f49ab227e8ff14e4",
    "sha256Base64": "B/iuYBs/WxSyv+o8oRVU3blnYbY3yX9U9JqyJ+j/FOQ=",
    "sizeBytes": 122031433
  },
  "mac-x64": {
    "architecture": "Intel",
    "fileName": "PhotoView-Archive-0.1.3-mac-x64.dmg",
    "objectPath": "releases/archive-desktop/0.1.3/PhotoView-Archive-0.1.3-mac-x64.dmg",
    "sha256": "dba02bdc0f1ed4cfa19ab8353faa513ccf7ce755f212d68c8a53c511996563ec",
    "sha256Base64": "26Ar3A8e1M+hmrg1P6pRPM9851XyEtaMilPFEZllY+w=",
    "sizeBytes": 129339517
  }
} as const

export type ArchiveDesktopMacPlatform = keyof typeof ARCHIVE_DESKTOP_MAC_RELEASES

export function isArchiveDesktopMacPlatform(value: string): value is ArchiveDesktopMacPlatform {
  return Object.prototype.hasOwnProperty.call(ARCHIVE_DESKTOP_MAC_RELEASES, value)
}
