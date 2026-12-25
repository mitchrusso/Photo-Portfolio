"use client"

import { Hash } from "fast-sha256"
import { CheckCircle2, CloudUpload, Download, FileImage, FolderUp, Loader2, RefreshCcw, ShieldCheck, Trash2 } from "lucide-react"
import { useCallback, useEffect, useRef, useState, type InputHTMLAttributes } from "react"

import { formatBytes } from "@/components/portfolio/account-controls"
import { ARCHIVE_ACCEPT, ARCHIVE_FORMATS_LABEL } from "@/lib/archive-storage"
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
  lastRestoredAt: string | null
  protectionTier: "STANDARD" | "PROTECT"
  purgeAfter: string | null
  relativePath: string | null
  restoreCount: number
  sizeBytes: number
  status: "UPLOADING" | "VERIFYING" | "AVAILABLE" | "FAILED"
}

type ArchiveResponse = {
  access: {
    activationAvailable: boolean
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
  summary: {
    bytes: number
    byType: Record<string, { bytes: number; files: number }>
    files: number
    verified: number
  }
}

type UploadState = { fileName: string; message: string } | null
type ArchiveView = "active" | "trash"
type FolderFile = File & { webkitRelativePath?: string }

async function sha256File(file: File) {
  const hash = new Hash()
  const chunkBytes = 8 * 1024 * 1024
  for (let offset = 0; offset < file.size; offset += chunkBytes) {
    hash.update(new Uint8Array(await file.slice(offset, offset + chunkBytes).arrayBuffer()))
  }
  return Array.from(hash.digest()).map((byte) => byte.toString(16).padStart(2, "0")).join("")
}

export function ArchiveStoragePanel({ isDark }: { isDark: boolean }) {
  const [data, setData] = useState<ArchiveResponse | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const [activating, setActivating] = useState(false)
  const [upload, setUpload] = useState<UploadState>(null)
  const [view, setView] = useState<ArchiveView>("active")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const folderInputRef = useRef<HTMLInputElement>(null)

  const surface = isDark ? "border-white/15 bg-white/5" : "border-[#e5ded2] bg-white"
  const muted = isDark ? "text-white/65" : "text-[#6f685d]"

  const refresh = useCallback(async (nextView: ArchiveView = view) => {
    const response = await fetch(`/api/archive/assets${nextView === "trash" ? "?view=trash" : ""}`, { cache: "no-store" })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) throw new Error(payload.error || "PhotoView could not load archival storage.")
    setData(payload as ArchiveResponse)
  }, [view])

  useEffect(() => {
    void refresh().catch((loadError) => setError(loadError instanceof Error ? loadError.message : "PhotoView could not load archival storage."))
      .finally(() => setLoading(false))
  }, [refresh])

  async function uploadFiles(files: FolderFile[]) {
    if (!data?.access.uploadEnabled || files.length === 0) return
    setError("")
    try {
      for (const file of files) {
        setUpload({ fileName: file.name, message: "Calculating its integrity fingerprint…" })
        const checksumSha256 = await sha256File(file)
        setUpload({ fileName: file.name, message: "Reserving private archive space…" })
        const initiation = await fetch("/api/archive/assets", {
          body: JSON.stringify({ checksumSha256, fileName: file.name, fileSize: file.size, fileType: file.type, relativePath: file.webkitRelativePath }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
        })
        const slot = await initiation.json().catch(() => ({}))
        if (!initiation.ok) throw new Error(slot.error || `PhotoView could not prepare ${file.name}.`)

        setUpload({ fileName: file.name, message: "Uploading the original…" })
        const transfer = await fetch(slot.uploadUrl, {
          body: file,
          headers: {
            "Content-Type": slot.contentType || file.type || "application/octet-stream",
            "x-amz-checksum-sha256": slot.checksumSha256Base64,
          },
          method: "PUT",
        })
        if (!transfer.ok) throw new Error(`${file.name} did not finish uploading. Please try it again.`)

        setUpload({ fileName: file.name, message: "Verifying SHA-256 integrity…" })
        const completion = await fetch("/api/archive/assets", {
          body: JSON.stringify({ assetId: slot.assetId }),
          headers: { "Content-Type": "application/json" },
          method: "PUT",
        })
        const completed = await completion.json().catch(() => ({}))
        if (!completion.ok && completion.status !== 202) throw new Error(completed.error || `${file.name} could not be verified.`)
        await refresh("active")
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "The archive upload did not finish.")
      await refresh().catch(() => undefined)
    } finally {
      setUpload(null)
      if (fileInputRef.current) fileInputRef.current.value = ""
      if (folderInputRef.current) folderInputRef.current.value = ""
    }
  }

  async function changeAsset(assetId: string, method: "DELETE" | "PATCH") {
    setError("")
    const response = await fetch(`/api/archive/assets/${assetId}`, { method })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      setError(payload.error || "PhotoView could not update the archive file.")
      return
    }
    await refresh(view)
  }

  async function activateArchive() {
    setActivating(true)
    setError("")
    try {
      const response = await fetch("/api/archive/provisioning/checkout", { method: "POST" })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.error || "Archive activation could not be started.")
      if (payload.alreadyActive) return void await refresh()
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

  const usagePercent = data.access.storageLimitBytes > 0 ? Math.min(100, Math.round((data.access.storageUsedBytes / data.access.storageLimitBytes) * 100)) : 0
  const needsProvisioning = !new Set(["ACTIVE", "WAIVED"]).has(data.access.provisioningStatus)

  return (
    <div className="space-y-4">
      <section className={`rounded-md border p-5 shadow-sm ${surface}`}>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b17a1a]">Private source-file storage</p>
            <h2 className="mt-2 text-2xl font-semibold">PhotoView Archive</h2>
            <p className={`mt-3 text-sm leading-6 ${muted}`}>Keep camera originals, finished masters, and sidecars apart from published work. PhotoView accepts {ARCHIVE_FORMATS_LABEL}, verifies every upload with SHA-256, and preserves folder names when you upload a folder.</p>
            <p className={`mt-2 text-xs leading-5 ${muted}`}>Standard Archive stores one logical cloud copy with provider-managed redundancy. It is not an independently managed second backup. Pricing is still under review, so new activation is limited to approved pilots.</p>
          </div>
          <div className={`min-w-64 rounded-md border p-4 ${surface}`}>
            <div className="flex items-center justify-between gap-3 text-sm font-semibold"><span>Account storage</span><span>{usagePercent}%</span></div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full bg-[#d8a84f]" style={{ width: `${usagePercent}%` }} /></div>
            <p className={`mt-2 text-xs ${muted}`}>{formatBytes(data.access.storageUsedBytes)} of {formatBytes(data.access.storageLimitBytes)} used</p>
            <p className={`mt-1 text-xs ${muted}`}>{formatBytes(data.summary.bytes)} across {data.summary.files} active archive file{data.summary.files === 1 ? "" : "s"}.</p>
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
            <p className="text-sm font-semibold">{!data.access.storageConfigured ? "Archive storage is not configured." : needsProvisioning ? "Archive pricing is being finalized. Approved pilot accounts can be enabled without checkout." : "Archive upload is unavailable while this account is read-only."}</p>
            {needsProvisioning && data.access.activationAvailable && data.access.writeEnabled ? <button className="mt-3 inline-flex h-10 items-center gap-2 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-70" disabled={activating} onClick={() => void activateArchive()} type="button">{activating ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}Activate Archive</button> : null}
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap gap-3">
            <input accept={ARCHIVE_ACCEPT} className="sr-only" disabled={Boolean(upload)} multiple onChange={(event) => void uploadFiles(Array.from(event.target.files ?? []))} ref={fileInputRef} type="file" />
            <input accept={ARCHIVE_ACCEPT} className="sr-only" disabled={Boolean(upload)} multiple onChange={(event) => void uploadFiles(Array.from(event.target.files ?? []))} ref={folderInputRef} type="file" {...({ webkitdirectory: "" } as InputHTMLAttributes<HTMLInputElement>)} />
            <button className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-70" disabled={Boolean(upload)} onClick={() => fileInputRef.current?.click()} type="button">{upload ? <Loader2 className="size-4 animate-spin" /> : <CloudUpload className="size-4" />}{upload ? `${upload.fileName}: ${upload.message}` : "Choose files"}</button>
            <button className={`inline-flex h-11 items-center gap-2 rounded-md border px-4 text-sm font-semibold ${surface}`} disabled={Boolean(upload)} onClick={() => folderInputRef.current?.click()} type="button"><FolderUp className="size-4" />Choose a folder</button>
            <p className={`w-full text-xs ${muted}`}>Up to {formatBytes(data.maxFileBytes)} per file. Files count once toward your plan allowance.</p>
          </div>
        )}
        {error && <p className="mt-4 rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      </section>

      <section className={`rounded-md border p-5 shadow-sm ${surface}`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="text-lg font-semibold">{view === "active" ? "Archived files" : "Recently deleted"}</h3><p className={`mt-1 text-sm ${muted}`}>{data.assets.length} file{data.assets.length === 1 ? "" : "s"}</p></div>
          <div className="flex gap-2"><button className={`rounded-md border px-3 py-2 text-xs font-semibold ${view === "active" ? "bg-[#1d2b22] text-white" : surface}`} onClick={() => setView("active")} type="button">Archive</button><button className={`rounded-md border px-3 py-2 text-xs font-semibold ${view === "trash" ? "bg-[#1d2b22] text-white" : surface}`} onClick={() => setView("trash")} type="button">Recently deleted</button></div>
        </div>
        {data.assets.length === 0 ? <div className={`mt-4 rounded-md border border-dashed p-8 text-center ${surface}`}><FileImage className="mx-auto size-7 text-[#b17a1a]" /><p className="mt-3 text-sm font-semibold">{view === "active" ? "No archived files yet" : "Nothing is waiting for deletion"}</p></div> : (
          <div className="mt-4 divide-y divide-current/10">{data.assets.map((asset) => <div className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center" key={asset.id}>
            <div className="min-w-0"><div className="flex items-center gap-2">{asset.status === "AVAILABLE" ? <CheckCircle2 className="size-4 shrink-0 text-emerald-600" /> : <Loader2 className={`size-4 shrink-0 ${asset.status === "VERIFYING" ? "animate-spin text-[#b17a1a]" : "text-red-600"}`} />}<p className="truncate text-sm font-semibold">{asset.fileName}</p></div>
              <p className={`mt-1 text-xs ${muted}`}>{formatBytes(asset.sizeBytes)} · {asset.extension.toUpperCase()} · {asset.checksumVerifiedAt ? "SHA-256 verified" : asset.status.toLowerCase()}</p>
              {asset.relativePath && <p className={`mt-1 truncate text-xs ${muted}`}>{asset.relativePath}</p>}
              {asset.lastRestoredAt && <p className="mt-1 text-xs text-emerald-700">Last downloaded {new Date(asset.lastRestoredAt).toLocaleString()} · {asset.restoreCount} restoration{asset.restoreCount === 1 ? "" : "s"}</p>}
              {asset.purgeAfter && <p className="mt-1 text-xs text-amber-700">Recoverable until {new Date(asset.purgeAfter).toLocaleString()}</p>}
              {asset.lastError && <p className="mt-1 text-xs text-red-600">{asset.lastError}</p>}
            </div>
            <div className="flex flex-wrap gap-2">{view === "active" && asset.status === "AVAILABLE" ? <><a className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold ${surface}`} href={`/api/archive/assets/${asset.id}/download`}><Download className="size-4" />Download</a><button aria-label={`Delete ${asset.fileName}`} className={`inline-flex size-10 items-center justify-center rounded-md border ${surface}`} onClick={() => void changeAsset(asset.id, "DELETE")} type="button"><Trash2 className="size-4" /></button></> : null}{view === "trash" ? <button className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border px-3 text-sm font-semibold ${surface}`} onClick={() => void changeAsset(asset.id, "PATCH")} type="button"><RefreshCcw className="size-4" />Recover</button> : null}</div>
          </div>)}</div>
        )}
      </section>
    </div>
  )
}
