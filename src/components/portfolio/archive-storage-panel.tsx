"use client"

import { Crc64NvmeJs } from "@aws-sdk/checksums/crc"
import { Hash } from "fast-sha256"
import { AlertTriangle, CheckCircle2, Cloud, CloudUpload, Download, FileDown, FileImage, Folder, FolderUp, HardDrive, Loader2, LockKeyhole, RefreshCcw, Search, ShieldCheck, Trash2, X } from "lucide-react"
import Link from "next/link"
import { useCallback, useEffect, useRef, useState, type InputHTMLAttributes } from "react"

import { formatBytes } from "@/components/portfolio/account-controls"
import { ArchiveFileTypePolicy, ArchiveFolderSyncPreview, ArchiveInformationPanel, ArchiveStorageDials } from "@/components/portfolio/archive-overview"
import { ArchiveRecoveryRoute } from "@/components/portfolio/archive-recovery-route"
import { archiveRestoreDestinationLabel, startArchiveBrowserRestore, type ArchiveRestoreTransferPhase } from "@/lib/archive-restore-transfer"
import { recentArchiveUploadAssets } from "@/lib/archive-recent-upload"
import { ARCHIVE_ACCEPT, ARCHIVE_FORMATS_LABEL, ARCHIVE_PLAN_USAGE_SUMMARY, ARCHIVE_PRICING_SUMMARY } from "@/lib/archive-storage"
import { reviewArchiveSelection, reviewArchiveSelectionWithProgress } from "@/lib/archive-upload-selection"
import { safeStripeCheckoutUrl } from "@/lib/stripe-checkout-url"

type ArchiveAsset = {
  checksumSha256: string
  checksumVerifiedAt: string | null
  contentType: string
  createdAt: string
  deletedAt: string | null
  extension: string
  fileName: string
  id: string
  lastError: string | null
  lastIntegrityAt: string | null
  lastRestoredAt: string | null
  protectionTier: "STANDARD" | "PROTECT"
  purgeAfter: string | null
  relativePath: string | null
  restoreCount: number
  source: { id: string; kind: string; label: string; lastSeenAt: string | null; status: string } | null
  sourceModifiedAt: string | null
  supersedesAssetId: string | null
  sizeBytes: number
  status: "UPLOADING" | "VERIFYING" | "AVAILABLE" | "FAILED"
  versionNumber: number
}

type ArchiveSource = { id: string; kind: string; label: string; lastSeenAt: string | null; lastSuccessfulAt: string | null; status: string }

type ArchiveResponse = {
  access: {
    activationAvailable: boolean
    launchWaiverEndsAt?: string | null
    planSlug: string
    provisioningFeeCents: number
    provisioningStatus: "REQUIRED" | "CHECKOUT_PENDING" | "ACTIVE" | "WAIVED"
    storageConfigured: boolean
    storageLimitBytes: number
    storageUsedBytes: number
    uploadEnabled: boolean
    writeEnabled: boolean
  }
  assets: ArchiveAsset[]
  maxFileBytes: number
  retentionDays: number
  sources: ArchiveSource[]
  summary: {
    activeBytes: number
    bytes: number
    byType: Record<string, { bytes: number; files: number }>
    byFolder: Record<string, { bytes: number; files: number }>
    bySource: Record<string, { bytes: number; files: number; label: string }>
    files: number
    pendingPurgeBytes: number
    recoverableBytes: number
    recoverableFiles: number
    verified: number
  }
}

type UploadState = { current: number; fileName: string; message: string; overallPercent: number; percent: number; total: number; totalBytes: number; transferredBytes: number } | null
type SelectionReviewState = { message: string; percent: number; processed: number; status: "waiting" | "reviewing" | "complete"; total: number } | null
type SkippedArchiveFile = { name: string; reason: "duplicate" | "oversized" | "unsupported"; size: number }
type PendingArchiveSelection = {
  acceptedFiles: FolderFile[]
  canUpload: boolean
  selectedBytes: number
  skippedCount: number
  totalChosen: number
}
type ArchiveUploadReceipt = {
  assetIds: string[]
  archivedBytes: number
  archivedFiles: number
  existingSkipped: number
  skippedFiles: number
}
type ArchiveView = "active" | "trash"
type DuplicateAction = "keep_both" | "replace" | "skip"
type FolderFile = File & { webkitRelativePath?: string }

type DestructiveConfirmation = {
  assetIds: string[]
  challenge: string
  emailHint: string
  fileCount: number
  phrase: string
  retainedBytes: number
  scope: "all" | "selected"
}

type PreparedRestore = {
  id: string
  manifest: Array<{ checksumSha256: string; downloadPath: string; fileName: string; relativePath: string | null; sizeBytes: number; versionNumber: number }>
  requestedBytes: number
  requestedFiles: number
}

type RestoreDestination = "BROWSER_DOWNLOAD" | "ORIGINAL_LOCATION" | "NEW_LOCATION"
type RestoreConflictPolicy = "KEEP_BOTH" | "SKIP_EXISTING"
type RestoreDialogPhase = "ready" | "failed" | "canceled" | ArchiveRestoreTransferPhase
type RestoreDialogState = {
  assetId: string
  error: string
  fileName: string
  loadedBytes: number
  percent: number
  phase: RestoreDialogPhase
  totalBytes: number
}

function saveRestoredBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.style.display = "none"
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

async function archiveChecksums(file: File, onProgress: (percent: number) => void, signal: AbortSignal) {
  const sha256 = new Hash()
  const crc64Nvme = new Crc64NvmeJs()
  const chunkBytes = 8 * 1024 * 1024
  for (let offset = 0; offset < file.size; offset += chunkBytes) {
    if (signal.aborted) throw new DOMException("Upload canceled", "AbortError")
    const chunk = new Uint8Array(await file.slice(offset, offset + chunkBytes).arrayBuffer())
    sha256.update(chunk)
    crc64Nvme.update(chunk)
    onProgress(Math.min(100, Math.round(((offset + chunkBytes) / file.size) * 100)))
  }
  const checksumSha256 = Array.from(sha256.digest()).map((byte) => byte.toString(16).padStart(2, "0")).join("")
  const checksumCrc64NvmeBase64 = btoa(String.fromCharCode(...await crc64Nvme.digest()))
  return { checksumCrc64NvmeBase64, checksumSha256 }
}

function putArchiveFile(input: { contentType: string; file: File; onProgress: (percent: number) => void; signal: AbortSignal; uploadUrl: string }) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest()
    const abort = () => request.abort()
    request.open("PUT", input.uploadUrl)
    request.setRequestHeader("Content-Type", input.contentType)
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) input.onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)))
    }
    request.onload = () => {
      input.signal.removeEventListener("abort", abort)
      if (request.status >= 200 && request.status < 300) resolve()
      else reject(new Error(`${input.file.name} did not finish uploading. Please try it again.`))
    }
    request.onerror = () => {
      input.signal.removeEventListener("abort", abort)
      reject(new Error(`${input.file.name} lost its connection before the upload finished.`))
    }
    request.onabort = () => {
      input.signal.removeEventListener("abort", abort)
      reject(new DOMException("Upload canceled", "AbortError"))
    }
    input.signal.addEventListener("abort", abort, { once: true })
    request.send(input.file)
  })
}

export function ArchiveStoragePanel({ isDark }: { isDark: boolean }) {
  const [data, setData] = useState<ArchiveResponse | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [activating, setActivating] = useState(false)
  const [upload, setUpload] = useState<UploadState>(null)
  const [selectionReview, setSelectionReview] = useState<SelectionReviewState>(null)
  const [notice, setNotice] = useState("")
  const [skippedFiles, setSkippedFiles] = useState<SkippedArchiveFile[]>([])
  const [pendingSelection, setPendingSelection] = useState<PendingArchiveSelection | null>(null)
  const [uploadReceipt, setUploadReceipt] = useState<ArchiveUploadReceipt | null>(null)
  const [view, setView] = useState<ArchiveView>("active")
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [duplicateAction, setDuplicateAction] = useState<DuplicateAction>("keep_both")
  const [query, setQuery] = useState("")
  const [typeFilter, setTypeFilter] = useState("")
  const [sourceFilter, setSourceFilter] = useState("")
  const [sort, setSort] = useState<"date" | "name" | "size">("date")
  const [direction, setDirection] = useState<"asc" | "desc">("desc")
  const [destructiveConfirmation, setDestructiveConfirmation] = useState<DestructiveConfirmation | null>(null)
  const [destructiveCode, setDestructiveCode] = useState("")
  const [destructivePhrase, setDestructivePhrase] = useState("")
  const [destructiveBusy, setDestructiveBusy] = useState(false)
  const [restoreBusy, setRestoreBusy] = useState(false)
  const [integrityBusy, setIntegrityBusy] = useState(false)
  const [preparedRestore, setPreparedRestore] = useState<PreparedRestore | null>(null)
  const [restoreDialog, setRestoreDialog] = useState<RestoreDialogState | null>(null)
  const [restoreDestination, setRestoreDestination] = useState<RestoreDestination>("BROWSER_DOWNLOAD")
  const [restoreConflictPolicy, setRestoreConflictPolicy] = useState<RestoreConflictPolicy>("KEEP_BOTH")
  const [restoreTargetSourceId, setRestoreTargetSourceId] = useState("")
  const [restoreDestinationPath, setRestoreDestinationPath] = useState("")
  const [pairingBusy, setPairingBusy] = useState(false)
  const [pairingDeviceName, setPairingDeviceName] = useState("")
  const [pairingLabel, setPairingLabel] = useState("")
  const [pairedToken, setPairedToken] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)
  const uploadAbortRef = useRef<AbortController | null>(null)
  const restoreAbortRef = useRef<(() => void) | null>(null)
  const archiveInventoryRef = useRef<HTMLElement>(null)

  const surface = isDark ? "border-white/15 bg-white/5" : "border-[#e5ded2] bg-white"
  const muted = isDark ? "text-white/65" : "text-[#6f685d]"
  const successText = isDark ? "text-emerald-300" : "text-emerald-700"
  const warningText = isDark ? "text-amber-300" : "text-amber-700"
  const dangerText = isDark ? "text-red-300" : "text-red-600"

  const refresh = useCallback(async (nextView: ArchiveView = view) => {
    const params = new URLSearchParams()
    if (nextView === "trash") params.set("view", "trash")
    if (query.trim()) params.set("q", query.trim())
    if (typeFilter) params.set("type", typeFilter)
    if (sourceFilter) params.set("source", sourceFilter)
    params.set("sort", sort)
    params.set("direction", direction)
    const response = await fetch(`/api/archive/assets?${params.toString()}`, { cache: "no-store" })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(payload.error || "PhotoView could not load archival storage.")
    setData(payload as ArchiveResponse)
    setSelectedIds([])
  }, [direction, query, sort, sourceFilter, typeFilter, view])

  useEffect(() => {
    void refresh().catch((loadError) => setError(loadError instanceof Error ? loadError.message : "PhotoView could not load archival storage."))
      .finally(() => setLoading(false))
  }, [refresh])

  async function reviewFilesLocally(files: FolderFile[]) {
    setError("")
    setNotice("")
    setPendingSelection(null)
    setUploadReceipt(null)
    const reviewFiles = files.map((file) => ({ file, lastModified: file.lastModified, name: file.name, relativePath: file.webkitRelativePath, size: file.size }))
    setSelectionReview({ message: `Reading ${files.length.toLocaleString()} selected file${files.length === 1 ? "" : "s"}`, percent: 0, processed: 0, status: "reviewing", total: files.length })
    const review = await reviewArchiveSelectionWithProgress(reviewFiles, data?.maxFileBytes ?? 0, {
      onProgress: ({ processed, total }) => setSelectionReview({
        message: processed === total ? "Local folder review complete" : "Checking formats, sizes, duplicates, and folder paths",
        percent: total ? Math.round((processed / total) * 100) : 100,
        processed,
        status: processed === total ? "complete" : "reviewing",
        total,
      }),
    })
    const acceptedFiles = review.accepted.map((entry) => entry.file)
    const skippedCount = review.duplicateFiles + review.oversizedFiles + review.unsupportedFiles
    setSkippedFiles(review.skipped.map(({ file, reason }) => ({ name: file.name, reason, size: file.size })))

    if (!data || acceptedFiles.length === 0) {
      setPendingSelection(null)
      setSelectionReview({ message: "Review complete — no supported files are ready to upload", percent: 100, processed: files.length, status: "complete", total: files.length })
      setError(`Local review found no supported files within the ${formatBytes(data?.maxFileBytes ?? 0)} browser limit. Nothing was uploaded.`)
      return
    }

    const availableBytes = Math.max(0, data.access.storageLimitBytes - data.access.storageUsedBytes)
    setPendingSelection({
      acceptedFiles,
      canUpload: review.selectedBytes <= availableBytes,
      selectedBytes: review.selectedBytes,
      skippedCount,
      totalChosen: files.length,
    })
    setSelectionReview({ message: `Review complete — ${acceptedFiles.length.toLocaleString()} supported file${acceptedFiles.length === 1 ? " is" : "s are"} ready`, percent: 100, processed: files.length, status: "complete", total: files.length })
    if (review.selectedBytes > availableBytes) {
      setError(`Local review complete, but this selection needs ${formatBytes(review.selectedBytes)} and the account has ${formatBytes(availableBytes)} available. Nothing was uploaded. Choose fewer files or use Review plan & storage to upgrade.`)
    }
  }

  function clearPendingSelection() {
    setPendingSelection(null)
    setUploadReceipt(null)
    setSkippedFiles([])
    setError("")
    setNotice("")
    setSelectionReview(null)
    if (fileInputRef.current) fileInputRef.current.value = ""
    if (folderInputRef.current) folderInputRef.current.value = ""
  }

  async function uploadFiles(files: FolderFile[]) {
    if (!data?.access.uploadEnabled || files.length === 0) return
    setError("")
    setNotice("")
    setUploadReceipt(null)
    const review = reviewArchiveSelection(files.map((file) => ({ file, lastModified: file.lastModified, name: file.name, relativePath: file.webkitRelativePath, size: file.size })), data.maxFileBytes)
    const accepted = review.accepted.map((entry) => entry.file)
    const { selectedBytes } = review
    const skipped = skippedFiles.length
    if (accepted.length === 0) {
      setError(`No supported files within the ${formatBytes(data.maxFileBytes)} browser limit were selected.`)
      return
    }
    const availableBytes = Math.max(0, data.access.storageLimitBytes - data.access.storageUsedBytes)
    if (selectedBytes > availableBytes) {
      setError(`This selection needs ${formatBytes(selectedBytes)}, but the account has ${formatBytes(availableBytes)} available. Choose fewer files or use Review plan & storage to upgrade.`)
      return
    }
    const abortController = new AbortController()
    uploadAbortRef.current = abortController
    let existingSkipped = 0
    let existingSkippedBytes = 0
    let completedBytes = 0
    const uploadedAssetIds: string[] = []
    try {
      for (const [index, file] of accepted.entries()) {
        const progress = (message: string, percent: number, fileFraction: number) => setUpload({
          current: index + 1,
          fileName: file.name,
          message,
          overallPercent: selectedBytes ? Math.min(100, Math.round(((completedBytes + file.size * fileFraction) / selectedBytes) * 100)) : 100,
          percent,
          total: accepted.length,
          totalBytes: selectedBytes,
          transferredBytes: Math.min(selectedBytes, Math.round(completedBytes + file.size * fileFraction)),
        })
        progress("Calculating integrity fingerprint", 0, 0)
        const { checksumCrc64NvmeBase64, checksumSha256 } = await archiveChecksums(file, (percent) => progress("Calculating integrity fingerprint", percent, (percent / 100) * 0.15), abortController.signal)
        progress("Reserving private archive space", 100, 0.15)
        const initiation = await fetch("/api/archive/assets", {
          body: JSON.stringify({ checksumCrc64NvmeBase64, checksumSha256, duplicateAction, fileName: file.name, fileSize: file.size, fileType: file.type, relativePath: file.webkitRelativePath, sourceModifiedAt: file.lastModified }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
          signal: abortController.signal,
        })
        const slot = await initiation.json().catch(() => ({}))
        if (!initiation.ok) throw new Error(slot.error || `PhotoView could not prepare ${file.name}.`)
        if (slot.skipped) {
          existingSkipped += 1
          existingSkippedBytes += file.size
          completedBytes += file.size
          continue
        }

        progress("Uploading original", 0, 0.15)
        await putArchiveFile({
          contentType: slot.contentType || file.type || "application/octet-stream",
          file,
          onProgress: (percent) => progress("Uploading original", percent, 0.15 + (percent / 100) * 0.75),
          signal: abortController.signal,
          uploadUrl: slot.uploadUrl,
        })

        progress("Verifying stored copy", 100, 0.95)
        const completion = await fetch("/api/archive/assets", {
          body: JSON.stringify({ assetId: slot.assetId, replaceAssetId: slot.replaceAssetId }),
          headers: { "Content-Type": "application/json" },
          method: "PUT",
          signal: abortController.signal,
        })
        const completed = await completion.json().catch(() => ({}))
        if (!completion.ok && completion.status !== 202) throw new Error(completed.error || `${file.name} could not be verified.`)
        if (typeof slot.assetId === "string") uploadedAssetIds.push(slot.assetId)
        completedBytes += file.size
        progress("Stored copy verified", 100, 1)
        await refresh("active")
      }
      const unsupportedFiles = skippedFiles.filter((file) => file.reason === "unsupported").length
      const oversizedFiles = skippedFiles.filter((file) => file.reason === "oversized").length
      const duplicateFiles = skippedFiles.filter((file) => file.reason === "duplicate").length
      const reasons = [unsupportedFiles ? `${unsupportedFiles} unsupported` : "", oversizedFiles ? `${oversizedFiles} oversized` : "", duplicateFiles ? `${duplicateFiles} duplicate` : ""].filter(Boolean).join(", ")
      const added = accepted.length - existingSkipped
      const archivedBytes = Math.max(0, selectedBytes - existingSkippedBytes)
      const existingNote = existingSkipped ? `${existingSkipped} existing file${existingSkipped === 1 ? " was" : "s were"} skipped by your version setting.` : ""
      setNotice(`Archived: ${added} private ${added === 1 ? "copy was" : "copies were"} uploaded and integrity checked. The originals remain on your computer.${skipped ? ` Skipped: ${reasons}. Expand the skipped-file report below for filenames and reasons.` : ""}${existingNote ? ` ${existingNote}` : ""}`)
      setUploadReceipt({ assetIds: uploadedAssetIds, archivedBytes, archivedFiles: added, existingSkipped, skippedFiles: skipped })
      setSelectionReview(null)
      setPendingSelection(null)
    } catch (uploadError) {
      if (uploadError instanceof DOMException && uploadError.name === "AbortError") setNotice("Upload canceled. Completed files remain safely archived. If the current file had already transferred, it may still finish verification; refresh Archive before selecting it again.")
      else setError(uploadError instanceof Error ? uploadError.message : "The archive upload did not finish.")
      await refresh().catch(() => undefined)
    } finally {
      uploadAbortRef.current = null
      setUpload(null)
      if (fileInputRef.current) fileInputRef.current.value = ""
      if (folderInputRef.current) folderInputRef.current.value = ""
    }
  }

  async function changeAsset(assetId: string, method: "DELETE" | "PATCH") {
    setError("")
    setNotice("")
    const response = await fetch(`/api/archive/assets/${assetId}`, { method })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      setError(payload.error || "PhotoView could not update the archive file.")
      return
    }
    setNotice(method === "DELETE" ? `Moved to Recently deleted. It remains recoverable for ${data?.retentionDays ?? 30} days.` : "File recovered to the active Archive.")
    await refresh(view)
  }

  async function updateSource(sourceId: string, action: "pause" | "resume" | "revoke") {
    setError("")
    setNotice("")
    const response = await fetch(`/api/archive/sources/${sourceId}`, { body: JSON.stringify({ action }), headers: { "Content-Type": "application/json" }, method: "PATCH" })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) return setError(payload.error || "PhotoView could not update this Archive source.")
    setNotice(action === "pause" ? "Automatic protection is paused for this source." : action === "resume" ? "This Archive source is active again." : "This device source was revoked. Its archived files remain protected.")
    await refresh(view)
  }

  async function pairDesktopSource() {
    if (!pairingDeviceName.trim() || !pairingLabel.trim()) return setError("Enter a computer name and protected folder label.")
    setPairingBusy(true)
    setError("")
    setPairedToken("")
    try {
      const response = await fetch("/api/archive/sources", {
        body: JSON.stringify({ deviceIdentifier: crypto.randomUUID(), deviceName: pairingDeviceName.trim(), kind: "DESKTOP_FOLDER", label: pairingLabel.trim() }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error || "PhotoView could not pair this Archive source.")
      setPairedToken(payload.token)
      setNotice("Copy this connection code into the PhotoView Archive app on your computer. It connects the app to your private Archive. Keep it private; it will not be shown again.")
      await refresh(view)
    } catch (pairError) {
      setError(pairError instanceof Error ? pairError.message : "PhotoView could not pair this Archive source.")
    } finally {
      setPairingBusy(false)
    }
  }

  function toggleSelected(assetId: string) {
    setSelectedIds((current) => current.includes(assetId) ? current.filter((id) => id !== assetId) : [...current, assetId])
  }

  async function changeSelected(method: "DELETE" | "PATCH") {
    if (selectedIds.length === 0) return
    setError("")
    setNotice("")
    const results = await Promise.all(selectedIds.map(async (assetId) => {
      const response = await fetch(`/api/archive/assets/${assetId}`, { method })
      return { ok: response.ok, payload: await response.json().catch(() => ({})) }
    }))
    const failed = results.filter((result) => !result.ok)
    if (failed.length) setError(failed[0]?.payload?.error || `${failed.length} selected file${failed.length === 1 ? "" : "s"} could not be updated.`)
    const changed = results.length - failed.length
    if (changed) setNotice(method === "DELETE"
      ? `${changed} file${changed === 1 ? "" : "s"} moved to Recently deleted. Storage remains counted during the ${data?.retentionDays ?? 30}-day recovery period.`
      : `${changed} file${changed === 1 ? "" : "s"} recovered to the active Archive.`)
    await refresh(view)
  }

  async function requestPermanentDeletion(scope: "all" | "selected") {
    const assetIds = scope === "selected" ? selectedIds : []
    if (scope === "selected" && assetIds.length === 0) return
    setDestructiveBusy(true)
    setError("")
    setNotice("")
    try {
      const response = await fetch("/api/archive/destructive", {
        body: JSON.stringify({ action: "request", assetIds, scope }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error || "PhotoView could not send the Archive verification code.")
      setDestructiveConfirmation({
        assetIds,
        challenge: payload.challenge,
        emailHint: payload.emailHint,
        fileCount: payload.fileCount,
        phrase: payload.phrase,
        retainedBytes: payload.retainedBytes,
        scope,
      })
      setDestructiveCode("")
      setDestructivePhrase("")
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "PhotoView could not send the Archive verification code.")
    } finally {
      setDestructiveBusy(false)
    }
  }

  async function prepareSelectedRestore() {
    if (!selectedIds.length) return
    setRestoreBusy(true)
    setError("")
    setNotice("")
    setPreparedRestore(null)
    try {
      const response = await fetch("/api/archive/restores", {
        body: JSON.stringify({
          assetIds: selectedIds,
          conflictPolicy: restoreConflictPolicy,
          destination: restoreDestination,
          destinationPath: restoreDestination === "BROWSER_DOWNLOAD" ? undefined : restoreDestinationPath.trim(),
          scope: selectedIds.length === 1 ? "FILE" : "SELECTION",
          targetSourceId: restoreDestination === "BROWSER_DOWNLOAD" ? undefined : restoreTargetSourceId,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error || "PhotoView could not prepare this recovery.")
      setPreparedRestore(payload.job as PreparedRestore)
      setNotice(restoreDestination === "BROWSER_DOWNLOAD"
        ? `Recovery prepared for ${payload.job.requestedFiles} file${payload.job.requestedFiles === 1 ? "" : "s"}. Each file is verified again before its download begins.`
        : `Recovery queued for ${payload.job.requestedFiles} file${payload.job.requestedFiles === 1 ? "" : "s"}. The paired desktop will verify and place each file when it next checks in.`)
    } catch (restoreError) {
      setError(restoreError instanceof Error ? restoreError.message : "PhotoView could not prepare this recovery.")
    } finally {
      setRestoreBusy(false)
    }
  }

  function openRestoreDialog(asset: ArchiveAsset) {
    setError("")
    setRestoreDialog({
      assetId: asset.id,
      error: "",
      fileName: asset.fileName,
      loadedBytes: 0,
      percent: 0,
      phase: "ready",
      totalBytes: asset.sizeBytes,
    })
  }

  async function beginSingleRestore() {
    if (!restoreDialog || restoreAbortRef.current) return
    const target = restoreDialog
    setRestoreDialog({ ...target, error: "", loadedBytes: 0, percent: 4, phase: "verifying" })
    const transfer = startArchiveBrowserRestore({
      expectedBytes: target.totalBytes,
      fileName: target.fileName,
      onProgress: (progress) => setRestoreDialog((current) => current?.assetId === target.assetId
        ? { ...current, ...progress, error: "" }
        : current),
      saveBlob: saveRestoredBlob,
      url: `/api/archive/assets/${target.assetId}/download?transport=stream`,
    })
    restoreAbortRef.current = transfer.abort
    try {
      await transfer.promise
      setNotice(`Restored a verified copy of ${target.fileName} to your Downloads folder. The archived original remains safely stored and unchanged.`)
      await refresh("active")
    } catch (restoreError) {
      const message = restoreError instanceof Error ? restoreError.message : "The archived copy could not be restored."
      setRestoreDialog((current) => current?.assetId === target.assetId
        ? { ...current, error: message, phase: message.startsWith("Recovery canceled") ? "canceled" : "failed" }
        : current)
    } finally {
      restoreAbortRef.current = null
    }
  }

  async function checkSelectedIntegrity() {
    if (!selectedIds.length) return
    setIntegrityBusy(true)
    setError("")
    setNotice("")
    try {
      const response = await fetch("/api/archive/integrity", { body: JSON.stringify({ assetIds: selectedIds.slice(0, 100) }), headers: { "Content-Type": "application/json" }, method: "POST" })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error || "PhotoView could not verify the selected files.")
      setNotice(payload.failed ? `${payload.checked} files checked; ${payload.failed} failed and PhotoView operations was alerted.` : `${payload.checked} selected file${payload.checked === 1 ? "" : "s"} passed a fresh storage integrity check.`)
      await refresh(view)
    } catch (integrityError) {
      setError(integrityError instanceof Error ? integrityError.message : "PhotoView could not verify the selected files.")
    } finally {
      setIntegrityBusy(false)
    }
  }

  async function executePermanentDeletion() {
    if (!destructiveConfirmation) return
    setDestructiveBusy(true)
    setError("")
    try {
      const assetIds = destructiveConfirmation.assetIds
      const response = await fetch("/api/archive/destructive", {
        body: JSON.stringify({
          action: "execute",
          assetIds,
          challenge: destructiveConfirmation.challenge,
          code: destructiveCode,
          phrase: destructivePhrase,
          scope: destructiveConfirmation.scope,
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok && response.status !== 202) throw new Error(payload.error || "PhotoView could not permanently delete the Archive files.")
      setNotice(payload.pending
        ? `${payload.completed} file${payload.completed === 1 ? "" : "s"} permanently deleted. ${payload.pending} more queued for secure removal.`
        : `${payload.fileCount} file${payload.fileCount === 1 ? "" : "s"} permanently deleted. ${formatBytes(payload.releasedBytes)} released from storage.`)
      setDestructiveConfirmation(null)
      setDestructiveCode("")
      setDestructivePhrase("")
      await refresh(view)
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "PhotoView could not permanently delete the Archive files.")
    } finally {
      setDestructiveBusy(false)
    }
  }

  async function activateArchive() {
    setActivating(true)
    setError("")
    try {
      const response = await fetch("/api/archive/provisioning/checkout", { method: "POST" })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error || "Archive activation could not be started.")
      if (payload.alreadyActive) {
        setActivating(false)
        setNotice("Archive is enabled. You can now select files or connect your computer.")
        return void await refresh()
      }
      const checkoutUrl = safeStripeCheckoutUrl(payload.checkoutUrl)
      if (!checkoutUrl) throw new Error("Stripe returned an invalid archive activation link.")
      window.location.assign(checkoutUrl)
    } catch (activationError) {
      setError(activationError instanceof Error ? activationError.message : "Archive activation could not be started.")
      setActivating(false)
    }
  }

  if (loading) return <div className={`flex min-h-52 items-center justify-center rounded-md border ${surface}`}><Loader2 className="size-6 animate-spin text-[#b17a1a]" /></div>
  if (!data) return <div className={`rounded-md border p-5 ${surface}`}><p className="text-sm text-red-600">{error}</p></div>

  const needsProvisioning = !new Set(["ACTIVE", "WAIVED"]).has(data.access.provisioningStatus)
  const desktopSources = data.sources.filter((source) => source.kind === "DESKTOP_FOLDER" || source.kind === "DESKTOP_DRIVE").filter((source) => source.status === "ACTIVE")
  const lastUploadedAssets = uploadReceipt ? uploadReceipt.assetIds.map((assetId) => data.assets.find((asset) => asset.id === assetId)).filter((asset): asset is ArchiveAsset => Boolean(asset)) : []
  const durableRecentUploadAssets = recentArchiveUploadAssets(data.assets)
  const completedUploadAssets = uploadReceipt ? lastUploadedAssets : durableRecentUploadAssets
  const completedUploadFiles = uploadReceipt?.archivedFiles ?? durableRecentUploadAssets.length
  const completedUploadBytes = uploadReceipt?.archivedBytes ?? durableRecentUploadAssets.reduce((total, asset) => total + asset.sizeBytes, 0)
  const hasCompletedUpload = completedUploadAssets.length > 0
  const uploadStatus = uploadReceipt ? "Upload complete" : upload ? "Uploading" : pendingSelection ? "Ready to upload" : selectionReview ? "Checking selection" : hasCompletedUpload ? "Last upload verified" : "Waiting for selection"
  const restoreIsBusy = Boolean(restoreDialog && ["verifying", "transferring", "saving"].includes(restoreDialog.phase))
  const restorePhaseLabel = restoreDialog?.phase === "ready" ? "Ready to restore"
    : restoreDialog?.phase === "verifying" ? "Verifying archived original"
      : restoreDialog?.phase === "transferring" ? "Copying from PhotoView cloud"
        : restoreDialog?.phase === "saving" ? "Saving verified copy"
          : restoreDialog?.phase === "complete" ? "Recovery complete"
            : restoreDialog?.phase === "canceled" ? "Recovery canceled"
              : "Recovery needs attention"

  return (
    <div className="space-y-4">
      <ArchiveFolderSyncPreview desktopDownloadsEnabled isDark={isDark} />
      <ArchiveInformationPanel isDark={isDark} retentionDays={data.retentionDays} />
      <ArchiveFileTypePolicy isDark={isDark} />

      <section className={`rounded-md border p-5 shadow-sm ${surface}`} id="archive-upload-workflow">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b17a1a]">Private source-file storage</p>
            <h2 className="mt-2 text-2xl font-semibold">PhotoView Archive</h2>
            <p className={`mt-3 text-sm leading-6 ${muted}`}>Keep camera originals, finished masters, and sidecars apart from published work. PhotoView accepts {ARCHIVE_FORMATS_LABEL}, verifies every upload with SHA-256, and preserves folder names when you upload a folder.</p>
            <p className={`mt-2 text-xs leading-5 ${muted}`}>Standard Archive stores one logical cloud copy with provider-managed redundancy. It is not an independently managed second backup.</p>
            <p className={`mt-2 text-xs font-semibold leading-5 ${muted}`}>{ARCHIVE_PRICING_SUMMARY} {ARCHIVE_PLAN_USAGE_SUMMARY}</p>
          </div>
          <div className={`min-w-72 rounded-md border p-4 ${surface}`}>
            <ArchiveStorageDials archiveBytes={data.summary.bytes} limitBytes={data.access.storageLimitBytes} usedBytes={data.access.storageUsedBytes} />
            <p className={`mt-3 text-center text-xs ${muted}`}>{formatBytes(data.access.storageLimitBytes)} plan capacity · {data.summary.files} active · {data.summary.recoverableFiles} recently deleted{data.summary.pendingPurgeBytes ? ` · ${formatBytes(data.summary.pendingPurgeBytes)} pending permanent removal` : ""}</p>
            <Link className={`mt-3 flex h-10 items-center justify-center rounded-md border px-3 text-xs font-semibold ${surface}`} href="/account">Review plan &amp; storage</Link>
          </div>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-3">
          {[
            [ShieldCheck, "Integrity checked", "Every upload receives a SHA-256 fingerprint and is rechecked before download."],
            [RefreshCcw, "30-day recovery", `Deleted files remain recoverable for ${data.retentionDays} days before permanent removal.`],
            [FileImage, "Separate from portfolios", "Archive files stay private and never appear in a gallery unless you separately add finished work to the Library."],
          ].map(([Icon, title, copy]) => {
            const FeatureIcon = Icon as typeof ShieldCheck
            return <div className={`rounded-md border p-4 ${surface}`} key={title as string}><FeatureIcon className="size-5 text-[#b17a1a]" /><p className="mt-2 text-sm font-semibold">{title as string}</p><p className={`mt-1 text-xs leading-5 ${muted}`}>{copy as string}</p></div>
          })}
        </div>

        {!data.access.uploadEnabled ? (
          <div className={`mt-5 rounded-md border p-4 ${isDark ? "border-[#d8a84f]/40 bg-[#d8a84f]/10" : "border-[#e1c27f] bg-[#fff8e8]"}`}>
            <p className="text-sm font-semibold">{!data.access.storageConfigured ? "Archive storage is not configured." : needsProvisioning ? data.access.activationAvailable ? data.access.launchWaiverEndsAt ? "Enable Archive now with no setup fee during our launch offer. Files use the storage already included in your plan." : "Enable Archive with a one-time $19.97 setup fee. Files use your existing plan storage; no additional monthly Archive or restore fees." : "Archive setup is not enabled for this account yet. Approved accounts can be enabled by PhotoView while self-service activation is being prepared." : "Archive upload is unavailable while this account is read-only."}</p>
            {needsProvisioning && data.access.activationAvailable && data.access.writeEnabled ? <button className="mt-3 inline-flex h-10 items-center gap-2 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-70" disabled={activating} onClick={() => void activateArchive()} type="button">{activating ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}Activate Archive</button> : null}
          </div>
        ) : (
          <div className={`mt-5 overflow-hidden rounded-md border ${surface}`}>
            <div className={`flex flex-col gap-2 border-b px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${isDark ? "border-white/15" : "border-[#e5ded2]"}`}>
              <div>
                <h3 className="text-lg font-semibold">Add files to Archive</h3>
                <p className={`mt-1 text-xs leading-5 ${muted}`}>Select files or a folder, confirm the selection, then start the upload.</p>
              </div>
              <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${uploadReceipt ? "bg-emerald-100 text-emerald-800" : pendingSelection ? "bg-[#fff1cf] text-[#755016]" : isDark ? "bg-white/10 text-white/75" : "bg-black/5 text-[#6f685d]"}`}>{uploadStatus}</span>
            </div>

            <div className="space-y-3 p-4">
              <div className={`rounded-md border p-4 ${surface}`}>
                <div className="flex items-start gap-3"><span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${pendingSelection || upload || uploadReceipt ? "bg-emerald-100 text-emerald-700" : "bg-[#f5e7c8] text-[#755016]"}`}>{pendingSelection || upload || uploadReceipt ? <CheckCircle2 className="size-4" /> : "1"}</span><div className="min-w-0 flex-1"><h4 className="font-semibold">Step One: Select Files to Archive</h4><p className={`mt-1 text-xs leading-5 ${muted}`}>Choose individual files or an entire folder. PhotoView checks the selection locally before anything uploads.</p></div></div>
                <div className="mt-3 flex flex-wrap gap-2 pl-0 sm:pl-10">
                  <input accept={ARCHIVE_ACCEPT} className="sr-only" disabled={Boolean(upload)} multiple onChange={(event) => void reviewFilesLocally(Array.from(event.target.files ?? []))} ref={fileInputRef} type="file" />
                  <input accept={ARCHIVE_ACCEPT} className="sr-only" disabled={Boolean(upload)} multiple onChange={(event) => void reviewFilesLocally(Array.from(event.target.files ?? []))} ref={folderInputRef} type="file" {...({ webkitdirectory: "" } as InputHTMLAttributes<HTMLInputElement>)} />
                  <button className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-50" disabled={Boolean(upload)} onClick={() => { if (fileInputRef.current) { fileInputRef.current.value = ""; fileInputRef.current.click() } }} type="button"><FileImage className="size-4" />Select Files</button>
                  <button className={`inline-flex h-11 items-center gap-2 rounded-md border px-5 text-sm font-semibold disabled:opacity-50 ${surface}`} disabled={Boolean(upload)} onClick={() => { if (folderInputRef.current) { folderInputRef.current.value = ""; folderInputRef.current.click() } }} type="button"><FolderUp className="size-4" />Select Folders</button>
                </div>
                {selectionReview ? <div aria-live="polite" className={`ml-0 mt-4 rounded-md border p-4 sm:ml-10 ${surface}`} role="status"><div className="flex items-center justify-between gap-3 text-sm font-semibold"><span>{selectionReview.status === "complete" ? "Selection checked" : "Checking your selection"}</span><span className="shrink-0">{selectionReview.percent}%</span></div><div aria-label="File selection check progress" aria-valuemax={100} aria-valuemin={0} aria-valuenow={selectionReview.percent} className="mt-2 h-3 overflow-hidden rounded-full bg-black/10" role="progressbar"><div className="h-full rounded-full bg-[#d8a84f] transition-[width]" style={{ width: `${selectionReview.percent}%` }} /></div>{selectionReview.total > 0 ? <p className={`mt-2 text-xs ${muted}`}>{selectionReview.processed.toLocaleString()} of {selectionReview.total.toLocaleString()} files checked. Nothing has been uploaded.</p> : null}</div> : null}
              </div>

              <div className={`rounded-md border p-4 ${surface}`}>
                <div className="flex items-start gap-3"><span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${uploadReceipt ? "bg-emerald-100 text-emerald-700" : upload || pendingSelection ? "bg-[#f5e7c8] text-[#755016]" : "bg-black/5 text-current"}`}>{uploadReceipt ? <CheckCircle2 className="size-4" /> : "2"}</span><div className="min-w-0 flex-1"><h4 className="font-semibold">Step Two: Begin Upload</h4>{!pendingSelection && !uploadReceipt ? <p className={`mt-1 text-xs leading-5 ${muted}`}>Select files in Step One. The upload button and live progress appear here.</p> : null}{uploadReceipt ? <p className={`mt-1 text-xs leading-5 ${muted}`}>Transfer and verification finished successfully.</p> : null}</div></div>
                {!pendingSelection && !upload && !uploadReceipt ? <div className={`ml-0 mt-4 flex items-center gap-3 rounded-md border border-dashed p-4 sm:ml-10 ${surface}`}><CloudUpload className="size-6 shrink-0 text-[#b17a1a]" /><div><p className="text-sm font-semibold">Waiting for your selection</p><p className={`mt-1 text-xs leading-5 ${muted}`}>After you choose files or a folder in Step One, this panel shows the upload button, duplicate handling, and live transfer progress.</p></div></div> : null}
                {pendingSelection ? <div className={`ml-0 mt-4 rounded-md border p-4 sm:ml-10 ${pendingSelection.canUpload ? isDark ? "border-[#d8a84f]/40 bg-[#d8a84f]/10" : "border-[#e1c27f] bg-[#fff8e8]" : isDark ? "border-red-300/30 bg-red-300/10" : "border-red-300 bg-red-50"}`}>
                  <div className="flex items-start gap-3"><CheckCircle2 className={`mt-0.5 size-5 shrink-0 ${pendingSelection.canUpload ? "text-[#b17a1a]" : dangerText}`} /><div><h5 className="font-semibold">{pendingSelection.canUpload ? "Ready to upload" : "More storage is needed"}</h5><p className={`mt-1 text-sm leading-6 ${muted}`}><strong>{pendingSelection.acceptedFiles.length.toLocaleString()} supported file{pendingSelection.acceptedFiles.length === 1 ? "" : "s"}</strong> · {formatBytes(pendingSelection.selectedBytes)} selected{pendingSelection.skippedCount ? ` · ${pendingSelection.skippedCount.toLocaleString()} skipped` : ""}.</p></div></div>
                  <label className={`mt-4 flex min-h-11 w-fit max-w-full flex-wrap items-center gap-2 rounded-md border px-3 text-xs font-semibold ${surface}`}>If the same file and folder already exist<select className={`rounded border px-2 py-1.5 text-xs ${surface}`} disabled={Boolean(upload)} onChange={(event) => setDuplicateAction(event.target.value as DuplicateAction)} value={duplicateAction}><option value="keep_both">Keep both</option><option value="replace">Replace the archived copy</option><option value="skip">Skip the selected file</option></select></label>
                  <div className="mt-4 flex flex-wrap items-center gap-2"><button className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50" disabled={Boolean(upload) || !pendingSelection.canUpload} onClick={() => void uploadFiles(pendingSelection.acceptedFiles)} type="button">{upload ? <Loader2 className="size-4 animate-spin" /> : <CloudUpload className="size-4" />}{upload ? `Uploading ${upload.current} of ${upload.total}` : `Upload ${pendingSelection.acceptedFiles.length.toLocaleString()} file${pendingSelection.acceptedFiles.length === 1 ? "" : "s"} — ${formatBytes(pendingSelection.selectedBytes)}`}</button>{!upload ? <button className={`h-11 rounded-md border px-4 text-sm font-semibold ${surface}`} onClick={clearPendingSelection} type="button">Choose a different selection</button> : <button className={`inline-flex h-11 items-center gap-2 rounded-md border px-4 text-sm font-semibold ${surface}`} onClick={() => uploadAbortRef.current?.abort()} type="button"><X className="size-4" />Cancel upload</button>}</div>
                  <p className={`mt-3 text-xs leading-5 ${muted}`}>Browser uploads accept up to {formatBytes(data.maxFileBytes)} per file. Keep this tab open while PhotoView uploads and verifies the copies.</p>
                </div> : null}
                {upload ? <div aria-live="polite" className={`ml-0 mt-4 rounded-md border p-4 sm:ml-10 ${surface}`} role="status"><div className="flex items-center justify-between gap-3 text-sm font-semibold"><span>Uploading and verifying</span><span className="shrink-0">{upload.overallPercent}% overall</span></div><div aria-label="Overall Archive upload progress" aria-valuemax={100} aria-valuemin={0} aria-valuenow={upload.overallPercent} className="mt-2 h-4 overflow-hidden rounded-full bg-black/10" role="progressbar"><div className="h-full rounded-full bg-[#d8a84f] transition-[width]" style={{ width: `${upload.overallPercent}%` }} /></div><div className="mt-3 flex items-center justify-between gap-3 text-xs font-semibold"><span className="min-w-0 truncate">File {upload.current} of {upload.total}: {upload.fileName} · {upload.message}</span><span className="shrink-0">{upload.percent}% this step</span></div><p className={`mt-2 text-xs ${muted}`}>{formatBytes(upload.transferredBytes)} of {formatBytes(upload.totalBytes)} processed. Keep this tab open until verification finishes.</p></div> : null}
              </div>

              <div className={`rounded-md border p-4 ${hasCompletedUpload ? isDark ? "border-emerald-300/30 bg-emerald-300/10" : "border-emerald-300 bg-emerald-50" : surface}`}>
                <div className="flex items-start gap-3"><span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${hasCompletedUpload ? "bg-emerald-100 text-emerald-700" : "bg-black/5 text-current"}`}>{hasCompletedUpload ? <CheckCircle2 className="size-4" /> : "3"}</span><div className="min-w-0 flex-1"><h4 className="font-semibold">Step Three: Upload Complete</h4>{!hasCompletedUpload ? <p className={`mt-1 text-xs leading-5 ${muted}`}>Your verified file list will appear here after the upload finishes.</p> : <><p className={`mt-1 text-sm leading-6 ${muted}`}><strong>{completedUploadFiles.toLocaleString()} file{completedUploadFiles === 1 ? "" : "s"}</strong> · {formatBytes(completedUploadBytes)} copied to your private Archive and integrity checked.</p><p className={`mt-1 text-sm leading-6 ${muted}`}>{uploadReceipt ? "Your originals are still on your computer. PhotoView copied them; nothing was moved or deleted." : "This is the most recent verified upload recorded in your Archive. The archived copies remain protected after a refresh."}</p></>}</div></div>
                {!hasCompletedUpload ? <div className={`ml-0 mt-4 flex items-center gap-3 rounded-md border border-dashed p-4 sm:ml-10 ${surface}`}><FileImage className="size-6 shrink-0 text-[#b17a1a]" /><div><p className="text-sm font-semibold">No completed upload yet</p><p className={`mt-1 text-xs leading-5 ${muted}`}>Complete Steps One and Two. This panel will then keep the most recent verified file list visible, including after a refresh.</p></div></div> : null}
                {hasCompletedUpload ? <div className="ml-0 mt-4 sm:ml-10"><div className={`max-h-64 overflow-y-auto rounded-md border ${surface}`}><div className={`sticky top-0 grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-b px-3 py-2 text-xs font-semibold ${isDark ? "border-white/15 bg-[#242821]" : "border-[#e5ded2] bg-[#fbfaf7]"}`}><span>{uploadReceipt ? "Files from this upload" : "Most recent verified files"}</span><span>Status</span></div>{completedUploadAssets.map((asset) => <div className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b px-3 py-2 last:border-b-0 ${isDark ? "border-white/10" : "border-[#eee5d2]"}`} key={asset.id}><div className="min-w-0"><p className="truncate text-xs font-semibold">{asset.fileName}</p><p className={`mt-0.5 text-[11px] ${muted}`}>{formatBytes(asset.sizeBytes)}{asset.relativePath ? ` · ${asset.relativePath}` : ""}</p></div><span className={`text-xs font-semibold ${asset.status === "AVAILABLE" ? successText : asset.status === "FAILED" ? dangerText : warningText}`}>{asset.status === "AVAILABLE" ? "Verified" : asset.status.toLowerCase()}</span></div>)}</div>{uploadReceipt && (uploadReceipt.skippedFiles || uploadReceipt.existingSkipped) ? <p className={`mt-2 text-xs leading-5 ${muted}`}>{uploadReceipt.skippedFiles ? `${uploadReceipt.skippedFiles.toLocaleString()} unsupported, oversized, or duplicate file${uploadReceipt.skippedFiles === 1 ? " was" : "s were"} skipped. ` : ""}{uploadReceipt.existingSkipped ? `${uploadReceipt.existingSkipped.toLocaleString()} existing Archive file${uploadReceipt.existingSkipped === 1 ? " was" : "s were"} handled by your duplicate setting.` : ""}</p> : null}<div className="mt-4 flex flex-wrap gap-2"><button className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white" onClick={() => { setView("active"); archiveInventoryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }) }} type="button"><CheckCircle2 className="size-4" />View all archived files</button><button className={`inline-flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-semibold ${surface}`} onClick={clearPendingSelection} type="button"><CloudUpload className="size-4" />Archive more files</button></div></div> : null}
              </div>
            </div>
          </div>
        )}
        {error && <p className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {notice && !uploadReceipt && <p className="mt-4 rounded-md border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800" role="status">{notice}</p>}
        {skippedFiles.length ? <details className={`mt-3 rounded-md border p-3 ${isDark ? "border-amber-300/40 bg-amber-300/10" : "border-[#e6c98e] bg-[#fff8e8]"}`}><summary className={`cursor-pointer text-sm font-semibold ${warningText}`}>Show {skippedFiles.length} skipped file{skippedFiles.length === 1 ? "" : "s"}</summary><div className={`mt-3 max-h-72 overflow-auto rounded border ${surface}`}><table className="w-full text-left text-xs"><thead className={isDark ? "sticky top-0 bg-[#242821]" : "sticky top-0 bg-[#f8f1df]"}><tr><th className="px-3 py-2">File</th><th className="px-3 py-2">Size</th><th className="px-3 py-2">Reason</th></tr></thead><tbody>{skippedFiles.map((file, index) => <tr className={isDark ? "border-t border-white/10" : "border-t border-[#eee5d2]"} key={`${file.name}-${index}`}><td className="break-all px-3 py-2 font-medium">{file.name}</td><td className="whitespace-nowrap px-3 py-2">{formatBytes(file.size)}</td><td className="px-3 py-2">{file.reason === "unsupported" ? "Unsupported file type" : file.reason === "oversized" ? `Exceeds ${formatBytes(data.maxFileBytes)} browser limit` : "Duplicate in this selection"}</td></tr>)}</tbody></table></div></details> : null}
      </section>

      <section className={`scroll-mt-6 rounded-md border p-5 shadow-sm ${surface}`} ref={archiveInventoryRef}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#b17a1a]">Archive inventory</p><h3 className="mt-1 text-lg font-semibold">Where your protected files came from</h3><p className={`mt-1 text-sm ${muted}`}>Counts include active and recoverable files that still use plan storage.</p></div>
          <div className="flex gap-2"><a className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-xs font-semibold ${surface}`} href="/api/archive/export?format=csv"><FileDown className="size-3.5" />CSV inventory</a><a className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-xs font-semibold ${surface}`} href="/api/archive/export?format=json"><FileDown className="size-3.5" />JSON inventory</a></div>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className={`rounded-md border p-4 ${surface}`}><p className="text-sm font-semibold">By source or device</p><div className="mt-3 space-y-2">{Object.entries(data.summary.bySource).length ? Object.entries(data.summary.bySource).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 8).map(([id, item]) => <div className="flex items-center justify-between gap-4 text-xs" key={id}><span className="min-w-0 truncate">{item.label}</span><span className={`shrink-0 ${muted}`}>{item.files} files · {formatBytes(item.bytes)}</span></div>) : <p className={`text-xs ${muted}`}>Source attribution will appear after the first verified upload.</p>}</div></div>
          <div className={`rounded-md border p-4 ${surface}`}><p className="text-sm font-semibold">By top-level folder</p><div className="mt-3 space-y-2">{Object.entries(data.summary.byFolder).length ? Object.entries(data.summary.byFolder).sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 8).map(([label, item]) => <div className="flex items-center justify-between gap-4 text-xs" key={label}><span className="min-w-0 truncate">{label}</span><span className={`shrink-0 ${muted}`}>{item.files} files · {formatBytes(item.bytes)}</span></div>) : <p className={`text-xs ${muted}`}>Folder totals appear when files are uploaded with their folder structure.</p>}</div></div>
        </div>
        {data.sources.length ? <div className={`mt-4 rounded-md border p-4 ${surface}`}><p className="text-sm font-semibold">Connected sources</p><div className="mt-3 divide-y divide-current/10">{data.sources.map((source) => <div className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between" key={source.id}><div><p className="text-sm font-semibold">{source.label}</p><p className={`mt-1 text-xs ${muted}`}>{source.kind.replaceAll("_", " ").toLowerCase()} · {source.status.toLowerCase()}{source.lastSuccessfulAt ? ` · Last protected ${new Date(source.lastSuccessfulAt).toLocaleString()}` : source.lastSeenAt ? ` · Last seen ${new Date(source.lastSeenAt).toLocaleString()}` : ""}</p></div>{source.kind !== "BROWSER" && source.status !== "REVOKED" ? <div className="flex gap-2">{source.status === "PAUSED" ? <button className={`h-9 rounded-md border px-3 text-xs font-semibold ${surface}`} onClick={() => void updateSource(source.id, "resume")} type="button">Resume</button> : <button className={`h-9 rounded-md border px-3 text-xs font-semibold ${surface}`} onClick={() => void updateSource(source.id, "pause")} type="button">Pause</button>}<button className="h-9 rounded-md border border-red-300 px-3 text-xs font-semibold text-red-600" onClick={() => void updateSource(source.id, "revoke")} type="button">Revoke device</button></div> : null}</div>)}</div></div> : null}
        <div className={`mt-4 rounded-md border p-4 ${surface}`}>
          <p className="text-sm font-semibold">Connect your computer</p>
          <p className={`mt-1 text-xs leading-5 ${muted}`}>Name your computer and give its archive a label below. Create a connection code, copy it into the PhotoView Archive app, then choose folders and click Start backing up. You can disconnect the computer at any time. Interrupted uploads restart the file; keep your computer awake for large uploads.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
            <input className={`h-10 rounded-md border px-3 text-sm ${surface}`} onChange={(event) => setPairingDeviceName(event.target.value)} placeholder="Computer name, e.g. Studio Mac" value={pairingDeviceName} />
            <input className={`h-10 rounded-md border px-3 text-sm ${surface}`} onChange={(event) => setPairingLabel(event.target.value)} placeholder="Folder label, e.g. Photo Archive" value={pairingLabel} />
            <button className="h-10 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white disabled:opacity-60" disabled={pairingBusy} onClick={() => void pairDesktopSource()} type="button">{pairingBusy ? "Creating code…" : "Create connection code"}</button>
          </div>
          {pairedToken ? <div className={`mt-3 rounded-md border p-3 ${surface}`}><p className="text-xs font-semibold">Your connection code</p><code className="mt-2 block break-all rounded bg-black/5 p-2 text-xs select-all">{pairedToken}</code><p className={`mt-2 text-xs ${muted}`}>Paste this code into the PhotoView Archive app. Keep it private. Creating a replacement code disconnects the app using the old code.</p></div> : null}
        </div>
      </section>

      <section className={`rounded-md border p-5 shadow-sm ${surface}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="text-lg font-semibold">{view === "active" ? "Archived files" : "Recently deleted"}</h3><p className={`mt-1 text-sm ${muted}`}>{data.assets.length} file{data.assets.length === 1 ? "" : "s"}{view === "trash" && data.summary.recoverableBytes ? ` · ${formatBytes(data.summary.recoverableBytes)} still counts toward storage until permanent removal` : ""}</p>{view === "active" ? <p className={`mt-1 text-xs ${muted}`}>Restore a copy downloads a verified file. The archived original remains safely stored and unchanged.</p> : <p className={`mt-1 text-xs ${muted}`}>Recover during the 30-day window, or permanently delete selected files after secure email verification to release space now.</p>}</div>
          <div aria-label="Archive file view" className="flex flex-wrap items-center gap-2" role="group"><span className={`text-xs font-semibold ${muted}`}>View:</span><button aria-pressed={view === "active"} className={`rounded-md border px-3 py-2 text-xs font-semibold ${view === "active" ? "bg-[#1d2b22] text-white" : surface}`} onClick={() => setView("active")} type="button">Active files ({data.summary.files})</button><button aria-pressed={view === "trash"} className={`rounded-md border px-3 py-2 text-xs font-semibold ${view === "trash" ? "bg-[#1d2b22] text-white" : surface}`} onClick={() => setView("trash")} type="button">Recently deleted ({data.summary.recoverableFiles})</button></div>
        </div>
        <div className={`mt-4 grid gap-2 rounded-md border p-3 md:grid-cols-[minmax(12rem,1fr)_auto_auto_auto_auto] ${surface}`}>
          <label className="relative"><span className="sr-only">Search archived files</span><Search className={`pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 ${muted}`} /><input className={`h-10 w-full rounded-md border pl-9 pr-3 text-sm ${surface}`} onChange={(event) => setQuery(event.target.value)} placeholder="Search file or folder" type="search" value={query} /></label>
          <select aria-label="Filter by file type" className={`h-10 rounded-md border px-3 text-sm ${surface}`} onChange={(event) => setTypeFilter(event.target.value)} value={typeFilter}><option value="">All file types</option>{Object.keys(data.summary.byType).sort().map((type) => <option key={type} value={type.toLowerCase()}>{type}</option>)}</select>
          <select aria-label="Filter by source" className={`h-10 rounded-md border px-3 text-sm ${surface}`} onChange={(event) => setSourceFilter(event.target.value)} value={sourceFilter}><option value="">All sources</option>{data.sources.map((source) => <option key={source.id} value={source.id}>{source.label}</option>)}</select>
          <select aria-label="Sort archived files" className={`h-10 rounded-md border px-3 text-sm ${surface}`} onChange={(event) => setSort(event.target.value as typeof sort)} value={sort}><option value="date">Date</option><option value="name">Name</option><option value="size">Size</option></select>
          <button className={`h-10 rounded-md border px-3 text-sm font-semibold ${surface}`} onClick={() => setDirection((current) => current === "desc" ? "asc" : "desc")} type="button">{direction === "desc" ? "Newest / largest" : "Oldest / smallest"}</button>
        </div>
        {data.assets.length ? <><div className={`mt-4 grid gap-2 rounded-md border p-3 md:grid-cols-[auto_auto_minmax(12rem,1fr)_minmax(12rem,1fr)] ${surface}`}>
          <select aria-label="Recovery destination" className={`h-10 rounded-md border px-3 text-sm ${surface}`} onChange={(event) => setRestoreDestination(event.target.value as RestoreDestination)} value={restoreDestination}><option value="BROWSER_DOWNLOAD">Download in browser</option><option value="ORIGINAL_LOCATION">Restore to original source</option><option value="NEW_LOCATION">Restore to a new folder</option></select>
          <select aria-label="Recovery conflict policy" className={`h-10 rounded-md border px-3 text-sm ${surface}`} onChange={(event) => setRestoreConflictPolicy(event.target.value as RestoreConflictPolicy)} value={restoreConflictPolicy}><option value="KEEP_BOTH">Keep both if a file exists</option><option value="SKIP_EXISTING">Skip files that already exist</option></select>
          {restoreDestination !== "BROWSER_DOWNLOAD" ? <select aria-label="Recovery desktop" className={`h-10 rounded-md border px-3 text-sm ${surface}`} onChange={(event) => setRestoreTargetSourceId(event.target.value)} value={restoreTargetSourceId}><option value="">Choose connected desktop</option>{desktopSources.map((source) => <option key={source.id} value={source.id}>{source.label}</option>)}</select> : <span className={`flex items-center text-xs ${muted}`}>Each download is reverified before release.</span>}
          {restoreDestination === "NEW_LOCATION" ? <input className={`h-10 rounded-md border px-3 text-sm ${surface}`} onChange={(event) => setRestoreDestinationPath(event.target.value)} placeholder="Destination path on that computer" value={restoreDestinationPath} /> : restoreDestination === "ORIGINAL_LOCATION" ? <span className={`flex items-center text-xs ${muted}`}>The paired agent restores beneath its protected source root.</span> : <span className={`flex items-center text-xs ${muted}`}>The Archive copy remains stored after recovery.</span>}
        </div><div className={`mt-3 flex flex-wrap items-center gap-2 rounded-md border p-3 ${surface}`}>
          <label className="inline-flex items-center gap-2 text-xs font-semibold"><input checked={Boolean(data.assets.filter((asset) => asset.status === "AVAILABLE").length) && selectedIds.length === data.assets.filter((asset) => asset.status === "AVAILABLE").length} className="size-4 accent-[#b17a1a]" onChange={(event) => setSelectedIds(event.target.checked ? data.assets.filter((asset) => asset.status === "AVAILABLE").map((asset) => asset.id) : [])} type="checkbox" />Select all available</label>
          <span className={`text-xs ${muted}`}>{selectedIds.length} selected</span>
          {view === "active" ? <><button className={`ml-auto inline-flex h-9 items-center gap-2 rounded-md border px-3 text-xs font-semibold disabled:opacity-50 ${surface}`} disabled={!selectedIds.length || restoreBusy || (restoreDestination !== "BROWSER_DOWNLOAD" && !restoreTargetSourceId) || (restoreDestination === "NEW_LOCATION" && !restoreDestinationPath.trim())} onClick={() => void prepareSelectedRestore()} type="button">{restoreBusy ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />}Prepare selected recovery</button><button className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-xs font-semibold disabled:opacity-50 ${surface}`} disabled={!selectedIds.length || integrityBusy || selectedIds.length > 100} onClick={() => void checkSelectedIntegrity()} title={selectedIds.length > 100 ? "Check up to 100 files at a time" : undefined} type="button">{integrityBusy ? <Loader2 className="size-3.5 animate-spin" /> : <ShieldCheck className="size-3.5" />}Verify selected</button><button className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-xs font-semibold disabled:opacity-50 ${surface}`} disabled={!selectedIds.length} onClick={() => void changeSelected("DELETE")} type="button"><Trash2 className="size-3.5" />Move selected to Recently deleted</button></> : <>
            <button className={`ml-auto inline-flex h-9 items-center gap-2 rounded-md border px-3 text-xs font-semibold disabled:opacity-50 ${surface}`} disabled={!selectedIds.length} onClick={() => void changeSelected("PATCH")} type="button"><RefreshCcw className="size-3.5" />Recover selected</button>
            <button className="inline-flex h-9 items-center gap-2 rounded-md border border-red-300 bg-red-50 px-3 text-xs font-semibold text-red-700 disabled:opacity-50" disabled={!selectedIds.length || destructiveBusy} onClick={() => void requestPermanentDeletion("selected")} type="button"><LockKeyhole className="size-3.5" />Permanently delete selected</button>
          </>}
        </div></> : null}
        {preparedRestore ? <div className={`mt-4 rounded-md border p-4 ${surface}`}><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold">Verified recovery manifest</p><p className={`mt-1 text-xs ${muted}`}>{preparedRestore.requestedFiles} file{preparedRestore.requestedFiles === 1 ? "" : "s"} · {formatBytes(preparedRestore.requestedBytes)} · {restoreConflictPolicy === "KEEP_BOTH" ? "Keep-both" : "Skip-existing"} recovery</p></div><a className={`inline-flex h-9 items-center gap-2 rounded-md border px-3 text-xs font-semibold ${surface}`} href={`/api/archive/restores/${preparedRestore.id}?download=1`}><FileDown className="size-3.5" />Download manifest</a></div>{restoreDestination === "BROWSER_DOWNLOAD" ? <div className="mt-3 grid gap-2 sm:grid-cols-2">{preparedRestore.manifest.slice(0, 20).map((item) => <a className={`flex min-w-0 items-center justify-between gap-3 rounded-md border px-3 py-2 text-xs ${surface}`} href={item.downloadPath} key={`${item.downloadPath}-${item.versionNumber}`}><span className="min-w-0 truncate font-semibold">{item.fileName}</span><span className={`shrink-0 ${muted}`}>Restore</span></a>)}</div> : <p className={`mt-3 text-xs ${muted}`}>Queued for the selected paired desktop. Progress will update after the agent checks in.</p>}{preparedRestore.manifest.length > 20 ? <p className={`mt-3 text-xs ${muted}`}>The downloadable manifest contains all {preparedRestore.manifest.length} files. The first 20 are shown here.</p> : null}</div> : null}
        {data.assets.length === 0 ? <div className={`mt-4 rounded-md border border-dashed p-8 text-center ${surface}`}><FileImage className="mx-auto size-7 text-[#b17a1a]" /><p className="mt-3 text-sm font-semibold">{view === "active" ? "No archived files yet" : "Nothing is waiting for deletion"}</p></div> : (
          <div className="mt-4 divide-y divide-current/10">{data.assets.map((asset) => <div className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center" key={asset.id}>
            <div className="flex min-w-0 items-start gap-3"><input aria-label={`Select ${asset.fileName}`} checked={selectedIds.includes(asset.id)} className="mt-0.5 size-4 shrink-0 accent-[#b17a1a] disabled:opacity-40" disabled={asset.status !== "AVAILABLE"} onChange={() => toggleSelected(asset.id)} type="checkbox" /><div className="min-w-0"><div className="flex items-center gap-2">{asset.status === "AVAILABLE" ? <CheckCircle2 className={`size-4 shrink-0 ${successText}`} /> : <Loader2 className={`size-4 shrink-0 ${asset.status === "VERIFYING" ? "animate-spin text-[#d8a84f]" : dangerText}`} />}<p className="truncate text-sm font-semibold">{asset.fileName}</p></div>
              <p className={`mt-1 text-xs ${muted}`}>{formatBytes(asset.sizeBytes)} · {asset.extension.toUpperCase()} · Version {asset.versionNumber} · {asset.checksumVerifiedAt ? "SHA-256 verified" : asset.status.toLowerCase()}</p>
              {asset.lastIntegrityAt && <p className={`mt-1 text-xs ${successText}`}>Storage rechecked {new Date(asset.lastIntegrityAt).toLocaleString()}</p>}
              {asset.source && <p className={`mt-1 text-xs ${muted}`}>Source: {asset.source.label}{asset.sourceModifiedAt ? ` · Modified ${new Date(asset.sourceModifiedAt).toLocaleString()}` : ""}</p>}
              {asset.relativePath && <p className={`mt-1 truncate text-xs ${muted}`}>{asset.relativePath}</p>}
              {asset.lastRestoredAt && <p className={`mt-1 text-xs ${successText}`}>Last restoration prepared {new Date(asset.lastRestoredAt).toLocaleString()} · {asset.restoreCount} verified link{asset.restoreCount === 1 ? "" : "s"} issued</p>}
              {asset.purgeAfter && <p className={`mt-1 text-xs ${warningText}`}>Recoverable until {new Date(asset.purgeAfter).toLocaleString()}</p>}
              {asset.lastError && <p className={`mt-1 text-xs ${dangerText}`}>{asset.lastError}</p>}
            </div></div>
            <div className="flex flex-wrap gap-2">{view === "active" && asset.status === "AVAILABLE" ? <><button className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold ${surface}`} onClick={() => openRestoreDialog(asset)} type="button"><Download className="size-4" />Restore a copy</button><button aria-label={`Move ${asset.fileName} to Recently deleted`} className={`inline-flex size-10 items-center justify-center rounded-md border ${surface}`} onClick={() => void changeAsset(asset.id, "DELETE")} title="Move to Recently deleted" type="button"><Trash2 className="size-4" /></button></> : null}{view === "trash" ? <button className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold ${surface}`} onClick={() => void changeAsset(asset.id, "PATCH")} type="button"><RefreshCcw className="size-4" />Recover</button> : null}</div>
          </div>)}</div>
        )}
        {restoreDialog ? <div aria-labelledby="archive-restore-title" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-6" role="dialog">
          <div className={`max-h-[calc(100vh-1.5rem)] w-full max-w-3xl overflow-y-auto rounded-xl border shadow-2xl sm:max-h-[calc(100vh-3rem)] ${isDark ? "border-white/20 bg-[#171b17] text-white" : "border-[#d9cbaa] bg-[#fbfaf7] text-[#1f211e]"}`}>
            <div className={`flex items-start justify-between gap-4 border-b px-5 py-4 sm:px-7 ${isDark ? "border-white/15" : "border-[#e5ded2]"}`}>
              <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b17a1a]">Archive recovery</p><h3 className="mt-1 text-xl font-semibold" id="archive-restore-title">Restore a verified copy</h3><p className={`mt-1 break-all text-sm ${muted}`}>{restoreDialog.fileName}</p></div>
              <button aria-label="Close recovery window" className={`inline-flex size-10 shrink-0 items-center justify-center rounded-md border disabled:cursor-not-allowed disabled:opacity-40 ${surface}`} disabled={restoreIsBusy} onClick={() => setRestoreDialog(null)} type="button"><X className="size-4" /></button>
            </div>

            <div className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
              <div className={`rounded-lg border p-4 sm:p-5 ${isDark ? "border-[#d8a84f]/35 bg-[#d8a84f]/8" : "border-[#e2c98f] bg-[#fff8e8]"}`}>
                <div className="mx-auto flex max-w-xl items-end justify-between gap-3">
                  <div className="flex w-24 shrink-0 flex-col items-center text-center"><span className="flex size-16 items-center justify-center rounded-full bg-[#1d2b22] text-[#f0bd54] shadow-lg"><Cloud className="size-8" /></span><span className="mt-2 text-xs font-semibold">PhotoView cloud</span></div>
                  <div className="mb-8 min-w-24 flex-1"><ArchiveRecoveryRoute isDark={isDark} /></div>
                  <div className="flex w-32 shrink-0 flex-col items-center text-center"><span className="relative flex size-16 items-center justify-center rounded-lg bg-[#1d2b22] text-[#f0bd54] shadow-lg"><HardDrive className="size-8" /><Folder className="absolute -bottom-1 -right-1 size-7 rounded bg-[#f0bd54] p-1 text-[#1d2b22]" /></span><span className="mt-2 text-xs font-semibold">This computer</span><span className={`mt-0.5 max-w-full truncate text-[11px] ${muted}`}>Downloads</span></div>
                </div>
                <div className={`mx-auto mt-4 flex max-w-xl items-center gap-3 rounded-md border px-3 py-2 ${surface}`}><Folder className="size-4 shrink-0 text-[#b17a1a]" /><div className="min-w-0"><p className={`text-[10px] font-semibold uppercase tracking-[0.14em] ${muted}`}>Destination folder</p><p className="truncate text-sm font-semibold">{archiveRestoreDestinationLabel(restoreDialog.fileName)}</p></div></div>
              </div>

              <div aria-live="polite" className={`grid gap-4 rounded-lg border p-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:p-5 ${surface}`} role="status">
                <div className="rounded-md bg-[#162019] p-4 text-center text-[#f0bd54] shadow-inner">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f0bd54]/70">Recovery meter</p>
                  <p className="mt-2 font-mono text-4xl font-bold tabular-nums tracking-[0.08em]" data-testid="archive-restore-meter">{String(restoreDialog.percent).padStart(3, "0")}%</p>
                  <p className="mt-2 font-mono text-[11px] tabular-nums text-[#f5deb0]">{formatBytes(restoreDialog.loadedBytes)} / {formatBytes(restoreDialog.totalBytes)}</p>
                </div>
                <div className="min-w-0">
                  <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold">{restorePhaseLabel}</p><p className={`mt-1 text-xs leading-5 ${muted}`}>{restoreDialog.phase === "ready" ? "PhotoView will verify the archived original before transferring a copy." : restoreDialog.phase === "complete" ? "The restored copy is in Downloads. The archived original is still protected in PhotoView." : restoreDialog.phase === "failed" || restoreDialog.phase === "canceled" ? restoreDialog.error : "Keep this window open while PhotoView verifies and transfers the file."}</p></div>{restoreDialog.phase === "complete" ? <CheckCircle2 className="size-6 shrink-0 text-emerald-600" /> : restoreIsBusy ? <Loader2 className="size-5 shrink-0 animate-spin text-[#b17a1a]" /> : null}</div>
                  <div aria-label="Archive recovery progress" aria-valuemax={100} aria-valuemin={0} aria-valuenow={restoreDialog.percent} className="mt-4 h-4 overflow-hidden rounded-full bg-black/10" role="progressbar"><div className={`h-full rounded-full transition-[width] duration-300 ${restoreDialog.phase === "failed" ? "bg-red-500" : restoreDialog.phase === "complete" ? "bg-emerald-600" : "bg-[#d8a84f]"}`} style={{ width: `${restoreDialog.percent}%` }} /></div>
                  <div className="mt-4 grid grid-cols-4 gap-1 text-center text-[10px] font-semibold"><span className={restoreDialog.percent >= 4 ? successText : muted}>Verify</span><span className={restoreDialog.percent >= 12 ? successText : muted}>Transfer</span><span className={restoreDialog.percent >= 98 ? successText : muted}>Save</span><span className={restoreDialog.percent === 100 ? successText : muted}>Complete</span></div>
                </div>
              </div>

              {restoreDialog.error && restoreDialog.phase !== "canceled" ? <p className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">{restoreDialog.error}</p> : null}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={`max-w-xl text-xs leading-5 ${muted}`}>This recovery creates a local copy. It does not remove, move, or change the file stored in PhotoView Archive.</p>
                <div className="flex flex-wrap gap-2">
                  {restoreDialog.phase === "ready" || restoreDialog.phase === "failed" || restoreDialog.phase === "canceled" ? <button className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white" onClick={() => void beginSingleRestore()} type="button"><Download className="size-4" />{restoreDialog.phase === "ready" ? "Begin recovery" : "Try again"}</button> : null}
                  {restoreIsBusy ? <button className={`inline-flex h-11 items-center gap-2 rounded-md border px-4 text-sm font-semibold ${surface}`} onClick={() => restoreAbortRef.current?.()} type="button"><X className="size-4" />Cancel</button> : null}
                  {restoreDialog.phase === "complete" ? <button className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white" onClick={() => setRestoreDialog(null)} type="button"><CheckCircle2 className="size-4" />Done</button> : null}
                  {restoreDialog.phase === "failed" ? <a className={`inline-flex h-11 items-center gap-2 rounded-md border px-4 text-sm font-semibold ${surface}`} href={`/api/archive/assets/${restoreDialog.assetId}/download`}><FileDown className="size-4" />Standard browser download</a> : null}
                </div>
              </div>
            </div>
          </div>
        </div> : null}
        {destructiveConfirmation ? <div aria-live="polite" className="mt-5 rounded-md border border-red-300 bg-red-50 p-4 text-red-950" role="region">
          <div className="flex items-start gap-3"><AlertTriangle className="mt-0.5 size-5 shrink-0 text-red-700" /><div><h4 className="font-semibold">Permanent deletion cannot be undone</h4><p className="mt-1 text-sm leading-6">A six-digit code was sent to {destructiveConfirmation.emailHint}. This will permanently delete {destructiveConfirmation.fileCount} file{destructiveConfirmation.fileCount === 1 ? "" : "s"} and release approximately {formatBytes(destructiveConfirmation.retainedBytes)} after provider deletion succeeds.</p></div></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-xs font-semibold">Email verification code<input autoComplete="one-time-code" className="mt-1 h-11 w-full rounded-md border border-red-200 bg-white px-3 text-base tracking-[0.2em] text-[#1f211e]" inputMode="numeric" maxLength={6} onChange={(event) => setDestructiveCode(event.target.value.replace(/\D/g, "").slice(0, 6))} value={destructiveCode} /></label>
            <label className="text-xs font-semibold">Type <span className="font-mono">{destructiveConfirmation.phrase}</span><input className="mt-1 h-11 w-full rounded-md border border-red-200 bg-white px-3 text-sm text-[#1f211e]" onChange={(event) => setDestructivePhrase(event.target.value)} value={destructivePhrase} /></label>
          </div>
          <div className="mt-4 flex flex-wrap gap-2"><button className="inline-flex h-10 items-center gap-2 rounded-md bg-red-700 px-4 text-sm font-semibold text-white disabled:opacity-50" disabled={destructiveBusy || destructiveCode.length !== 6 || destructivePhrase !== destructiveConfirmation.phrase} onClick={() => void executePermanentDeletion()} type="button">{destructiveBusy ? <Loader2 className="size-4 animate-spin" /> : <LockKeyhole className="size-4" />}Permanently delete</button><button className="h-10 rounded-md border border-red-200 bg-white px-4 text-sm font-semibold text-red-800" disabled={destructiveBusy} onClick={() => setDestructiveConfirmation(null)} type="button">Cancel</button></div>
        </div> : null}
        {data.summary.bytes > 0 ? <div className={`mt-5 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between ${isDark ? "border-white/15" : "border-[#e5ded2]"}`}><div><p className="text-sm font-semibold">Delete the complete Archive</p><p className={`mt-1 text-xs leading-5 ${muted}`}>Deletes active and recently deleted Archive files. A fresh email code and the phrase DELETE MY ARCHIVE are required.</p></div><button className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-md border border-red-300 px-4 text-sm font-semibold text-red-600 disabled:opacity-50" disabled={destructiveBusy} onClick={() => void requestPermanentDeletion("all")} type="button"><LockKeyhole className="size-4" />Delete entire Archive</button></div> : null}
      </section>
    </div>
  )
}
