import { isArchiveFileName } from "./archive-storage.ts"

export type ArchiveSelectionFile = {
  lastModified: number
  name: string
  relativePath?: string
  size: number
}
export type ArchiveSelectionReview<T extends ArchiveSelectionFile> = {
  accepted: T[]
  duplicateFiles: number
  oversizedFiles: number
  selectedBytes: number
  skipped: Array<{
    file: T
    reason: "duplicate" | "oversized" | "unsupported"
  }>
  unsupportedFiles: number
}

export function reviewArchiveSelection<T extends ArchiveSelectionFile>(files: T[], maxFileBytes: number): ArchiveSelectionReview<T> {
  const accepted: T[] = []
  const skipped: ArchiveSelectionReview<T>["skipped"] = []
  const seen = new Set<string>()
  let duplicateFiles = 0
  let oversizedFiles = 0
  let unsupportedFiles = 0

  for (const file of files) {
    if (!isArchiveFileName(file.name)) {
      unsupportedFiles += 1
      skipped.push({ file, reason: "unsupported" })
      continue
    }
    if (file.size > maxFileBytes) {
      oversizedFiles += 1
      skipped.push({ file, reason: "oversized" })
      continue
    }
    const key = `${file.relativePath || file.name}\0${file.size}\0${file.lastModified}`
    if (seen.has(key)) {
      duplicateFiles += 1
      skipped.push({ file, reason: "duplicate" })
      continue
    }
    seen.add(key)
    accepted.push(file)
  }

  return {
    accepted,
    duplicateFiles,
    oversizedFiles,
    selectedBytes: accepted.reduce((total, file) => total + file.size, 0),
    skipped,
    unsupportedFiles,
  }
}
