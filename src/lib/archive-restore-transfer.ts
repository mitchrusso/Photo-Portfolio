export type ArchiveRestoreTransferPhase = "verifying" | "transferring" | "saving" | "complete"

export type ArchiveRestoreTransferProgress = {
  loadedBytes: number
  percent: number
  phase: ArchiveRestoreTransferPhase
  totalBytes: number
}

type RestoreTransferRequest = Pick<XMLHttpRequest,
  "abort" | "getResponseHeader" | "open" | "response" | "responseType" | "send" | "status"
> & {
  onabort: ((event: ProgressEvent) => void) | null
  onerror: ((event: ProgressEvent) => void) | null
  onload: ((event: ProgressEvent) => void) | null
  onloadstart: ((event: ProgressEvent) => void) | null
  onprogress: ((event: ProgressEvent) => void) | null
  onreadystatechange: (() => void) | null
  readyState: number
}

export function archiveRestoreTransferPercent(loadedBytes: number, totalBytes: number) {
  if (totalBytes <= 0) return 12
  const fraction = Math.max(0, Math.min(1, loadedBytes / totalBytes))
  return Math.min(96, 12 + Math.round(fraction * 84))
}

export function archiveRestoreDestinationLabel(fileName: string, folderName = "Downloads") {
  return `${folderName.replace(/[\\/]+$/g, "") || "Downloads"} / ${fileName}`
}

export function startArchiveBrowserRestore(input: {
  expectedBytes: number
  fileName: string
  onProgress: (progress: ArchiveRestoreTransferProgress) => void
  requestFactory?: () => RestoreTransferRequest
  saveBlob: (blob: Blob, fileName: string) => void
  url: string
}) {
  const request = input.requestFactory?.() ?? new XMLHttpRequest()
  let settled = false

  const promise = new Promise<{ downloadedBytes: number }>((resolve, reject) => {
    const fail = (message: string) => {
      if (settled) return
      settled = true
      reject(new Error(message))
    }

    input.onProgress({ loadedBytes: 0, percent: 4, phase: "verifying", totalBytes: input.expectedBytes })
    request.open("GET", input.url)
    request.responseType = "blob"
    request.onloadstart = () => input.onProgress({ loadedBytes: 0, percent: 8, phase: "verifying", totalBytes: input.expectedBytes })
    request.onreadystatechange = () => {
      if (request.readyState >= 2 && !settled) {
        input.onProgress({ loadedBytes: 0, percent: 12, phase: "transferring", totalBytes: input.expectedBytes })
      }
    }
    request.onprogress = (event) => {
      const totalBytes = event.lengthComputable && event.total > 0 ? event.total : input.expectedBytes
      input.onProgress({
        loadedBytes: Math.min(event.loaded, totalBytes || event.loaded),
        percent: archiveRestoreTransferPercent(event.loaded, totalBytes),
        phase: "transferring",
        totalBytes,
      })
    }
    request.onerror = () => fail("The verified copy could not be transferred. Check the connection and try again.")
    request.onabort = () => fail("Recovery canceled. The archived original remains safely stored.")
    request.onload = () => {
      if (settled) return
      if (request.status < 200 || request.status >= 300 || !(request.response instanceof Blob)) {
        fail("PhotoView could not prepare this verified recovery. Try again or use the standard browser download.")
        return
      }
      const downloadedBytes = request.response.size
      if (input.expectedBytes > 0 && downloadedBytes !== input.expectedBytes) {
        fail(`The restored copy was incomplete (${downloadedBytes} of ${input.expectedBytes} bytes). Nothing was saved.`)
        return
      }
      input.onProgress({ loadedBytes: downloadedBytes, percent: 98, phase: "saving", totalBytes: input.expectedBytes || downloadedBytes })
      input.saveBlob(request.response, input.fileName)
      input.onProgress({ loadedBytes: downloadedBytes, percent: 100, phase: "complete", totalBytes: input.expectedBytes || downloadedBytes })
      settled = true
      resolve({ downloadedBytes })
    }
    request.send()
  })

  return { abort: () => request.abort(), promise }
}
