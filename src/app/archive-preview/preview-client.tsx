"use client"

import { CheckCircle2, Cloud, CloudUpload, Download, FileImage, Folder, FolderUp, HardDrive, LockKeyhole, RefreshCcw, ShieldCheck, Trash2, X } from "lucide-react"
import { useRef, useState, type InputHTMLAttributes, type ReactNode } from "react"

import { formatBytes } from "@/components/portfolio/account-controls"
import { ArchiveFileTypePolicy, ArchiveFolderSyncPreview, ArchiveInformationPanel, ArchiveStorageDials } from "@/components/portfolio/archive-overview"
import { ArchiveRecoveryRoute } from "@/components/portfolio/archive-recovery-route"
import { ARCHIVE_ACCEPT, ARCHIVE_MAX_FILE_BYTES } from "@/lib/archive-storage"
import { reviewArchiveSelectionWithProgress } from "@/lib/archive-upload-selection"

type PreviewFile = {
  deletedAt: string | null
  extension: string
  fileName: string
  id: string
  relativePath: string | null
  restored: number
  sizeBytes: number
  verifiedAt: string
}

const initialFiles: PreviewFile[] = [
  { deletedAt: null, extension: "CR3", fileName: "Monument-Valley-001.CR3", id: "raw-1", relativePath: "Photo Archive/2026/Utah/RAW", restored: 0, sizeBytes: 52_428_800, verifiedAt: "2026-12-25T15:42:00.000Z" },
  { deletedAt: null, extension: "TIFF", fileName: "Ponte-Vecchio-master.TIFF", id: "tiff-1", relativePath: "Photo Archive/Italy/Finished Masters", restored: 2, sizeBytes: 184_549_376, verifiedAt: "2026-12-24T19:18:00.000Z" },
  { deletedAt: null, extension: "XMP", fileName: "Ponte-Vecchio-master.xmp", id: "xmp-1", relativePath: "Photo Archive/Italy/Finished Masters", restored: 0, sizeBytes: 81_920, verifiedAt: "2026-12-24T19:18:00.000Z" },
  { deletedAt: "2026-12-25T18:00:00.000Z", extension: "PSD", fileName: "Boston-Harbor-working.psd", id: "psd-1", relativePath: "Photo Archive/Boston/Working Files", restored: 0, sizeBytes: 624_951_296, verifiedAt: "2026-12-20T13:05:00.000Z" },
]

export function ArchivePreviewClient() {
  const [files, setFiles] = useState(initialFiles)
  const [view, setView] = useState<"active" | "trash">("active")
  const [notice, setNotice] = useState("")
  const [localReview, setLocalReview] = useState<{ acceptedFiles: number; selectedBytes: number; skippedFiles: number; totalChosen: number } | null>(null)
  const [reviewProgress, setReviewProgress] = useState<{ message: string; percent: number; processed: number; status: "waiting" | "reviewing" | "complete"; total: number } | null>(null)
  const [skippedFiles, setSkippedFiles] = useState<Array<{ name: string; reason: "duplicate" | "oversized" | "unsupported"; size: number }>>([])
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [restorePreviewFile, setRestorePreviewFile] = useState<PreviewFile | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const folderInput = useRef<HTMLInputElement>(null)
  const visibleFiles = files.filter((file) => view === "trash" ? file.deletedAt : !file.deletedAt)
  const activeFiles = files.filter((file) => !file.deletedAt)
  const archiveBytes = activeFiles.reduce((total, file) => total + file.sizeBytes, 0)
  const byType = Object.entries(activeFiles.reduce<Record<string, number>>((counts, file) => {
    counts[file.extension] = (counts[file.extension] ?? 0) + 1
    return counts
  }, {}))

  async function addFiles(selected: FileList | null) {
    const chosen = Array.from(selected ?? [])
    setNotice("")
    setLocalReview(null)
    setReviewProgress({ message: `Reading ${chosen.length.toLocaleString()} selected file${chosen.length === 1 ? "" : "s"}`, percent: 0, processed: 0, status: "reviewing", total: chosen.length })
    const review = await reviewArchiveSelectionWithProgress(chosen.map((file) => ({
      file,
      lastModified: file.lastModified,
      name: file.name,
      relativePath: (file as File & { webkitRelativePath?: string }).webkitRelativePath,
      size: file.size,
    })), ARCHIVE_MAX_FILE_BYTES, {
      onProgress: ({ processed, total }) => setReviewProgress({
        message: processed === total ? "Local folder review complete" : "Checking formats, sizes, duplicates, and folder paths",
        percent: total ? Math.round((processed / total) * 100) : 100,
        processed,
        status: processed === total ? "complete" : "reviewing",
        total,
      }),
    })
    setSkippedFiles(review.skipped.map(({ file, reason }) => ({ name: file.name, reason, size: file.size })))
    setLocalReview({ acceptedFiles: review.accepted.length, selectedBytes: review.selectedBytes, skippedFiles: review.skipped.length, totalChosen: chosen.length })
    setReviewProgress({ message: `Review complete — ${review.accepted.length.toLocaleString()} supported file${review.accepted.length === 1 ? " is" : "s are"} ready`, percent: 100, processed: chosen.length, status: "complete", total: chosen.length })
    setNotice(`Local review complete. ${review.accepted.length} supported file${review.accepted.length === 1 ? " is" : "s are"} ready for upload${review.skipped.length ? ` and ${review.skipped.length} ${review.skipped.length === 1 ? "was" : "were"} skipped` : ""}. Nothing was uploaded or moved; every original remains on your computer.`)
  }

  function removeFile(id: string) {
    setFiles((current) => current.map((file) => file.id === id ? { ...file, deletedAt: new Date().toISOString() } : file))
    setNotice("Moved to Recently deleted. It remains recoverable for 30 days.")
  }

  function recoverFile(id: string) {
    setFiles((current) => current.map((file) => file.id === id ? { ...file, deletedAt: null } : file))
    setNotice("File recovered to the active Archive.")
  }

  function previewDownload(id: string) {
    setRestorePreviewFile(files.find((file) => file.id === id) ?? null)
  }

  return (
    <main className="min-h-screen bg-[#f5f2eb] px-5 py-8 text-[#1f211e] md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9a6815]">Private development preview</p><h1 className="mt-2 text-3xl font-semibold">PhotoView Archive</h1><p className="mt-2 text-sm text-[#6f685d]">Testing as mitchrusso@yahoo.com · Nothing here is public or uploaded</p></div>
          <span className="rounded-full border border-[#d9c28f] bg-[#fff8e8] px-3 py-1.5 text-xs font-semibold text-[#755016]">Pilot access enabled</span>
        </div>

        <div className="mb-4 space-y-3">
          <ArchiveFolderSyncPreview />
          <ArchiveInformationPanel />
          <ArchiveFileTypePolicy />
        </div>

        <section className="rounded-lg border border-[#ded6c9] bg-white p-6 shadow-sm" id="archive-upload-workflow">
          <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
            <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b17a1a]">Private source-file storage</p><h2 className="mt-2 text-2xl font-semibold">Archive originals separately from finished work</h2><p className="mt-3 max-w-3xl text-sm leading-6 text-[#6f685d]">Choose individual camera files or entire folders. PhotoView preserves folder names, verifies every file with SHA-256, and keeps Archive files out of your Library, portfolios, websites, and public galleries.</p></div>
            <div className="rounded-md border border-[#e5ded2] bg-[#fbfaf7] p-4"><ArchiveStorageDials archiveBytes={archiveBytes} limitBytes={150 * 1024 ** 3} usedBytes={5_476_000_000} /><p className="mt-3 text-center text-xs text-[#6f685d]">150 GB plan capacity</p></div>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-3">
            <Feature icon={ShieldCheck} title="Integrity checked" text="Every upload is fingerprinted and rechecked before download." />
            <Feature icon={RefreshCcw} title="30-day recovery" text="Deleted files remain recoverable before permanent removal." />
            <Feature icon={FileImage} title="Never published" text="Archive files stay separate from Library and portfolio publishing." />
          </div>

          <div className="mt-5 space-y-3">
            <div className="rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4">
              <div className="flex items-start gap-3"><span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${localReview ? "bg-emerald-100 text-emerald-700" : "bg-[#f5e7c8] text-[#755016]"}`}>{localReview ? <CheckCircle2 className="size-4" /> : "1"}</span><div><p className="text-sm font-semibold">Step One: Select Files to Archive</p><p className="mt-1 text-xs leading-5 text-[#6f685d]">Choose files or a folder. PhotoView checks the selection locally before anything uploads.</p></div></div>
              <div className="mt-3 flex flex-wrap gap-2 sm:pl-10">
                <input accept={ARCHIVE_ACCEPT} className="sr-only" multiple onChange={(event) => void addFiles(event.target.files)} ref={fileInput} type="file" />
                <input accept={ARCHIVE_ACCEPT} className="sr-only" multiple onChange={(event) => void addFiles(event.target.files)} ref={folderInput} type="file" {...({ webkitdirectory: "" } as InputHTMLAttributes<HTMLInputElement>)} />
                <button className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1d2b22] px-3 text-xs font-semibold text-white" onClick={() => { setReviewProgress({ message: "Waiting for file selection", percent: 0, processed: 0, status: "waiting", total: 0 }); if (fileInput.current) { fileInput.current.value = ""; fileInput.current.click() } }} type="button"><FileImage className="size-4" />Select Files</button>
                <button className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d7cec0] bg-white px-3 text-xs font-semibold" onClick={() => { setReviewProgress({ message: "Waiting for the selected folder to be read", percent: 0, processed: 0, status: "waiting", total: 0 }); if (folderInput.current) { folderInput.current.value = ""; folderInput.current.click() } }} type="button"><FolderUp className="size-4" />Select Folders</button>
              </div>
              {reviewProgress ? <div aria-live="polite" className="mt-4" role="status"><div className="flex items-center justify-between gap-3 text-xs font-semibold"><span>{reviewProgress.message}</span><span className="shrink-0">{reviewProgress.status === "waiting" ? "Preparing…" : `${reviewProgress.percent}%`}</span></div><div aria-label="Folder review progress" aria-valuemax={100} aria-valuemin={0} aria-valuenow={reviewProgress.status === "waiting" ? undefined : reviewProgress.percent} className="mt-2 h-3 overflow-hidden rounded-full bg-black/10" role="progressbar"><div className={`h-full rounded-full bg-[#d8a84f] transition-[width] ${reviewProgress.status === "waiting" ? "animate-pulse" : ""}`} style={{ width: reviewProgress.status === "waiting" ? "18%" : `${reviewProgress.percent}%` }} /></div>{reviewProgress.total > 0 ? <p className="mt-2 text-xs text-[#6f685d]">{reviewProgress.processed.toLocaleString()} of {reviewProgress.total.toLocaleString()} files reviewed</p> : <p className="mt-2 text-xs text-[#6f685d]">Large folders can take a moment for the browser to enumerate. Nothing has been uploaded.</p>}</div> : null}
            </div>
            <div className="rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4">
              <div className="flex items-start gap-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-black/5 text-xs font-bold">2</span><div><p className="text-sm font-semibold">Step Two: Begin Upload</p>{localReview ? <p className="mt-1 text-xs leading-5 text-[#6f685d]"><strong>{localReview.acceptedFiles} supported file{localReview.acceptedFiles === 1 ? "" : "s"}</strong> · {formatBytes(localReview.selectedBytes)} reviewed. Start the upload and watch file count, bytes, and verification progress here.</p> : <p className="mt-1 text-xs leading-5 text-[#6f685d]">Select files in Step One. The upload button and live progress appear here.</p>}</div></div>
              <a className={`mt-3 inline-flex h-10 items-center gap-2 rounded-md bg-[#1d2b22] px-3 text-xs font-semibold text-white ${localReview?.acceptedFiles ? "" : "pointer-events-none opacity-50"}`} href="/dashboard?panel=settings&settings=archive"><CloudUpload className="size-4" />Open signed-in upload</a>
            </div>
            <div className="rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4"><div className="flex items-start gap-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-black/5 text-xs font-bold">3</span><div><p className="text-sm font-semibold">Step Three: Upload Complete</p><p className="mt-1 text-xs leading-5 text-[#6f685d]">After verification, a scrolling list shows only the files from that upload. Your originals remain on your computer.</p></div></div></div>
          </div>
          <label className="mt-3 flex min-h-11 w-fit items-center gap-2 rounded-md border border-[#d7cec0] bg-white px-3 text-xs font-semibold">When a name and folder match<select className="rounded border border-[#d7cec0] px-2 py-1.5 text-xs" defaultValue="keep_both"><option value="keep_both">Keep both</option><option value="replace">Replace active copy</option><option value="skip">Skip existing file</option></select></label>
          {notice ? <p className="mt-4 rounded-md border border-[#b9d6c2] bg-[#eff8f1] p-3 text-sm text-[#245734]" role="status">{notice}</p> : null}
          {skippedFiles.length ? <details className="mt-3 rounded-md border border-[#e6c98e] bg-[#fff8e8] p-3"><summary className="cursor-pointer text-sm font-semibold text-[#755016]">Show {skippedFiles.length} skipped file{skippedFiles.length === 1 ? "" : "s"}</summary><div className="mt-3 max-h-72 overflow-auto rounded border border-[#eadbb9] bg-white"><table className="w-full text-left text-xs"><thead className="sticky top-0 bg-[#f8f1df]"><tr><th className="px-3 py-2">File</th><th className="px-3 py-2">Size</th><th className="px-3 py-2">Reason</th></tr></thead><tbody>{skippedFiles.map((file, index) => <tr className="border-t border-[#eee5d2]" key={`${file.name}-${index}`}><td className="break-all px-3 py-2 font-medium">{file.name}</td><td className="whitespace-nowrap px-3 py-2">{formatBytes(file.size)}</td><td className="px-3 py-2">{file.reason === "unsupported" ? "Unsupported file type" : file.reason === "oversized" ? `Exceeds ${formatBytes(ARCHIVE_MAX_FILE_BYTES)} browser limit` : "Duplicate in this selection"}</td></tr>)}</tbody></table></div></details> : null}
        </section>

        <section className="mt-4 rounded-lg border border-[#ded6c9] bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-semibold">{view === "active" ? "Archived files" : "Recently deleted"}</h2><p className="mt-1 text-sm text-[#6f685d]">{view === "active" ? `${activeFiles.length} verified files · ${byType.map(([type, count]) => `${count} ${type}`).join(" · ")}` : "Recover files before their 30-day deadline · deleted storage still counts"}</p><p className="mt-1 text-xs text-[#6f685d]">{view === "active" ? "Restore a copy downloads a verified file while the archived original remains stored." : "Select files to recover them or securely delete them now."}</p></div><div aria-label="Archive file view" className="flex flex-wrap items-center gap-2" role="group"><span className="text-xs font-semibold text-[#6f685d]">View:</span><ViewButton active={view === "active"} onClick={() => { setView("active"); setSelectedIds([]) }}>Active files ({activeFiles.length})</ViewButton><ViewButton active={view === "trash"} onClick={() => { setView("trash"); setSelectedIds([]) }}>Recently deleted ({files.length - activeFiles.length})</ViewButton></div></div>
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-md border border-[#e5ded2] bg-[#fbfaf7] p-3"><label className="inline-flex items-center gap-2 text-xs font-semibold"><input checked={visibleFiles.length > 0 && selectedIds.length === visibleFiles.length} className="size-4 accent-[#b17a1a]" onChange={(event) => setSelectedIds(event.target.checked ? visibleFiles.map((file) => file.id) : [])} type="checkbox" />Select all shown</label><span className="text-xs text-[#6f685d]">{selectedIds.length} selected</span>{view === "trash" ? <><button className="ml-auto inline-flex h-9 items-center gap-2 rounded-md border border-[#d7cec0] px-3 text-xs font-semibold" type="button"><RefreshCcw className="size-3.5" />Recover selected</button><button className="inline-flex h-9 items-center gap-2 rounded-md border border-red-300 bg-red-50 px-3 text-xs font-semibold text-red-700" onClick={() => setNotice("The live product now emails a six-digit verification code and requires the phrase PERMANENTLY DELETE.")} type="button"><LockKeyhole className="size-3.5" />Permanently delete selected</button></> : <button className="ml-auto inline-flex h-9 items-center gap-2 rounded-md border border-[#d7cec0] px-3 text-xs font-semibold" type="button"><Trash2 className="size-3.5" />Move selected to Recently deleted</button>}</div>
          <div className="mt-4 divide-y divide-[#eee7dc]">{visibleFiles.map((file) => <div className="grid gap-3 py-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center" key={file.id}><div className="flex min-w-0 items-start gap-3"><input aria-label={`Select ${file.fileName}`} checked={selectedIds.includes(file.id)} className="mt-0.5 size-4 accent-[#b17a1a]" onChange={() => setSelectedIds((current) => current.includes(file.id) ? current.filter((id) => id !== file.id) : [...current, file.id])} type="checkbox" /><div className="min-w-0"><div className="flex items-center gap-2"><CheckCircle2 className="size-4 shrink-0 text-emerald-600" /><p className="truncate text-sm font-semibold">{file.fileName}</p></div><p className="mt-1 text-xs text-[#6f685d]">{formatBytes(file.sizeBytes)} · {file.extension} · SHA-256 verified</p><p className="mt-1 truncate text-xs text-[#8a8072]">{file.relativePath}</p>{file.deletedAt ? <p className="mt-1 text-xs text-amber-700">Recoverable for 30 days from {new Date(file.deletedAt).toLocaleDateString()}</p> : null}{file.restored ? <p className="mt-1 text-xs text-emerald-700">{file.restored} verified restoration link{file.restored === 1 ? "" : "s"} prepared</p> : null}</div></div><div className="flex gap-2">{view === "active" ? <><button className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d7cec0] px-3 text-sm font-semibold" onClick={() => previewDownload(file.id)} type="button"><Download className="size-4" />Restore a copy</button><button aria-label={`Delete ${file.fileName}`} className="inline-flex size-10 items-center justify-center rounded-md border border-[#d7cec0]" onClick={() => removeFile(file.id)} type="button"><Trash2 className="size-4" /></button></> : <button className="inline-flex h-10 items-center gap-2 rounded-md border border-[#d7cec0] px-3 text-sm font-semibold" onClick={() => recoverFile(file.id)} type="button"><RefreshCcw className="size-4" />Recover</button>}</div></div>)}</div>
          <div className="mt-5 flex flex-col gap-3 border-t border-[#e5ded2] pt-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-semibold">Delete the complete Archive</p><p className="mt-1 text-xs text-[#6f685d]">Requires a fresh email code and the phrase DELETE MY ARCHIVE.</p></div><button className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-red-300 px-4 text-sm font-semibold text-red-600" onClick={() => setNotice("The live product now emails a six-digit verification code and requires the phrase DELETE MY ARCHIVE.")} type="button"><LockKeyhole className="size-4" />Delete entire Archive</button></div>
        </section>
        {restorePreviewFile ? <div aria-labelledby="archive-preview-restore-title" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 p-3 backdrop-blur-sm sm:p-6" role="dialog">
          <div className="w-full max-w-3xl rounded-xl border border-[#d9cbaa] bg-[#fbfaf7] text-[#1f211e] shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-[#e5ded2] px-5 py-4 sm:px-7">
              <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b17a1a]">Archive recovery</p><h3 className="mt-1 text-xl font-semibold" id="archive-preview-restore-title">Restore a verified copy</h3><p className="mt-1 break-all text-sm text-[#6f685d]">{restorePreviewFile.fileName}</p></div>
              <button aria-label="Close recovery window" className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-[#d7cec0] bg-white" onClick={() => setRestorePreviewFile(null)} type="button"><X className="size-4" /></button>
            </div>
            <div className="space-y-5 px-5 py-5 sm:px-7 sm:py-6">
              <div className="rounded-lg border border-[#e2c98f] bg-[#fff8e8] p-4 sm:p-5">
                <div className="mx-auto flex max-w-xl items-end justify-between gap-3">
                  <div className="flex w-24 shrink-0 flex-col items-center text-center"><span className="flex size-16 items-center justify-center rounded-full bg-[#1d2b22] text-[#f0bd54] shadow-lg"><Cloud className="size-8" /></span><span className="mt-2 text-xs font-semibold">PhotoView cloud</span></div>
                  <div className="mb-8 min-w-24 flex-1"><ArchiveRecoveryRoute /></div>
                  <div className="flex w-32 shrink-0 flex-col items-center text-center"><span className="relative flex size-16 items-center justify-center rounded-lg bg-[#1d2b22] text-[#f0bd54] shadow-lg"><HardDrive className="size-8" /><Folder className="absolute -bottom-1 -right-1 size-7 rounded bg-[#f0bd54] p-1 text-[#1d2b22]" /></span><span className="mt-2 text-xs font-semibold">This computer</span><span className="mt-0.5 text-[11px] text-[#6f685d]">Downloads</span></div>
                </div>
                <div className="mx-auto mt-4 flex max-w-xl items-center gap-3 rounded-md border border-[#d7cec0] bg-white px-3 py-2"><Folder className="size-4 shrink-0 text-[#b17a1a]" /><div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#6f685d]">Destination folder</p><p className="truncate text-sm font-semibold">Downloads / {restorePreviewFile.fileName}</p></div></div>
              </div>
              <div className="grid gap-4 rounded-lg border border-[#d7cec0] bg-white p-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:p-5">
                <div className="rounded-md bg-[#162019] p-4 text-center text-[#f0bd54] shadow-inner"><p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f0bd54]/70">Recovery meter</p><p className="mt-2 font-mono text-4xl font-bold tabular-nums tracking-[0.08em]">038%</p><p className="mt-2 font-mono text-[11px] tabular-nums text-[#f5deb0]">{formatBytes(Math.round(restorePreviewFile.sizeBytes * 0.38))} / {formatBytes(restorePreviewFile.sizeBytes)}</p></div>
                <div><p className="text-sm font-semibold">Transferring verified copy</p><p className="mt-1 text-xs leading-5 text-[#6f685d]">Keep this window open while PhotoView transfers the file to Downloads.</p><div aria-label="Archive recovery progress" aria-valuemax={100} aria-valuemin={0} aria-valuenow={38} className="mt-4 h-4 overflow-hidden rounded-full bg-black/10" role="progressbar"><div className="h-full w-[38%] rounded-full bg-[#d8a84f]" /></div></div>
              </div>
              <div className="flex items-center justify-between gap-3"><p className="max-w-xl text-xs leading-5 text-[#6f685d]">This creates a local copy. The archived original remains protected and unchanged.</p><button className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white" onClick={() => { setFiles((current) => current.map((file) => file.id === restorePreviewFile.id ? { ...file, restored: file.restored + 1 } : file)); setNotice("Recovery preview complete. The archived original remains stored and unchanged."); setRestorePreviewFile(null) }} type="button"><CheckCircle2 className="size-4" />Done</button></div>
            </div>
          </div>
        </div> : null}
      </div>
    </main>
  )
}

function Feature({ icon: Icon, text, title }: { icon: typeof ShieldCheck; text: string; title: string }) {
  return <div className="rounded-md border border-[#e5ded2] p-4"><Icon className="size-5 text-[#b17a1a]" /><p className="mt-2 text-sm font-semibold">{title}</p><p className="mt-1 text-xs leading-5 text-[#6f685d]">{text}</p></div>
}

function ViewButton({ active, children, onClick }: { active: boolean; children: ReactNode; onClick: () => void }) {
  return <button aria-pressed={active} className={`rounded-md border px-3 py-2 text-xs font-semibold ${active ? "border-[#1d2b22] bg-[#1d2b22] text-white" : "border-[#d7cec0] bg-white"}`} onClick={onClick} type="button">{children}</button>
}
