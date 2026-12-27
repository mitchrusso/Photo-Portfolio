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

type ArchiveSelectionReviewProgress = {
  processed: number
  total: number
}

type ArchiveSelectionReviewOptions = {
  batchSize?: number
  onProgress?: (progress: ArchiveSelectionReviewProgress) => void
  yieldControl?: () => Promise<void>
}

function createReviewAccumulator<T extends ArchiveSelectionFile>() {
  return {
    accepted: [] as T[],
    duplicateFiles: 0,
    oversizedFiles: 0,
    selectedBytes: 0,
    seen: new Set<string>(),
    skipped: [] as ArchiveSelectionReview<T>["skipped"],
    unsupportedFiles: 0,
  }
}

function reviewFile<T extends ArchiveSelectionFile>(file: T, maxFileBytes: number, review: ReturnType<typeof createReviewAccumulator<T>>) {
  if (!isArchiveFileName(file.name)) {
    review.unsupportedFiles += 1
    review.skipped.push({ file, reason: "unsupported" })
    return
  }
  if (file.size > maxFileBytes) {
    review.oversizedFiles += 1
    review.skipped.push({ file, reason: "oversized" })
    return
  }
  const key = `${file.relativePath || file.name}\0${file.size}\0${file.lastModified}`
  if (review.seen.has(key)) {
    review.duplicateFiles += 1
    review.skipped.push({ file, reason: "duplicate" })
    return
  }
  review.seen.add(key)
  review.accepted.push(file)
  review.selectedBytes += file.size
}

function finishReview<T extends ArchiveSelectionFile>(review: ReturnType<typeof createReviewAccumulator<T>>): ArchiveSelectionReview<T> {
  return {
    accepted: review.accepted,
    duplicateFiles: review.duplicateFiles,
    oversizedFiles: review.oversizedFiles,
    selectedBytes: review.selectedBytes,
    skipped: review.skipped,
    unsupportedFiles: review.unsupportedFiles,
  }
}

export function reviewArchiveSelection<T extends ArchiveSelectionFile>(files: T[], maxFileBytes: number): ArchiveSelectionReview<T> {
  const review = createReviewAccumulator<T>()
  for (const file of files) {
    reviewFile(file, maxFileBytes, review)
  }
  return finishReview(review)
}

export async function reviewArchiveSelectionWithProgress<T extends ArchiveSelectionFile>(
  files: T[],
  maxFileBytes: number,
  options: ArchiveSelectionReviewOptions = {},
): Promise<ArchiveSelectionReview<T>> {
  const batchSize = Math.max(1, options.batchSize ?? 200)
  const yieldControl = options.yieldControl ?? (() => new Promise<void>((resolve) => setTimeout(resolve, 0)))
  const review = createReviewAccumulator<T>()
  options.onProgress?.({ processed: 0, total: files.length })

  for (let index = 0; index < files.length; index += 1) {
    reviewFile(files[index], maxFileBytes, review)
    const processed = index + 1
    if (processed % batchSize === 0 || processed === files.length) {
      options.onProgress?.({ processed, total: files.length })
      if (processed < files.length) await yieldControl()
    }
  }

  return finishReview(review)
}
