"use client"

import { Check, ChevronDown, Download, FolderSync, Info, LockKeyhole, UploadCloud, X } from "lucide-react"
import { useId, useState, type ReactNode } from "react"

import { ARCHIVE_DESKTOP_RELEASE_VERSION } from "@/lib/archive-desktop-release"

import { formatBytes } from "@/components/portfolio/account-controls"
import {
  ARCHIVE_FILE_TYPE_GROUPS,
  ARCHIVE_MAX_FILE_BYTES,
  ARCHIVE_PLAN_USAGE_SUMMARY,
  ARCHIVE_PRICING_SUMMARY,
  ARCHIVE_REJECTED_FILE_TYPES,
  ARCHIVE_SYNC_MAX_FILE_BYTES,
} from "@/lib/archive-storage"

function percent(part: number, whole: number) {
  return whole > 0 ? Math.min(100, Math.max(0, (part / whole) * 100)) : 0
}

function ArchiveDisclosure({ children, description, icon, isDark, title }: { children: ReactNode; description: string; icon: ReactNode; isDark: boolean; title: string }) {
  const [isOpen, setIsOpen] = useState(true)
  const contentId = useId()
  const panel = isDark ? "border-white/15 bg-white/5" : "border-[#e5ded2] bg-[#fbfaf7]"
  const muted = isDark ? "text-white/65" : "text-[#6f685d]"

  return (
    <section className={`rounded-md border ${panel}`}>
      <button aria-controls={contentId} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left" onClick={() => setIsOpen((current) => !current)} type="button">
        <span className="flex min-w-0 items-start gap-3">{icon}<span><span className="block text-sm font-semibold">{title}</span><span className={`mt-1 block text-xs leading-5 ${muted}`}>{description}</span></span></span>
        <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-[#9a6a19]"><span>{isOpen ? "Hide details" : "Show details"}</span><ChevronDown aria-hidden="true" className={`size-5 transition-transform ${isOpen ? "rotate-180" : ""}`} /></span>
      </button>
      <div className={isOpen ? "block" : "hidden"} id={contentId}>{children}</div>
    </section>
  )
}

function StorageDial({ label, percentValue, value }: { label: string; percentValue: number; value: string }) {
  const needleAngle = -90 + percentValue * 1.8
  return (
    <div className="grid min-w-0 grid-cols-[88px_minmax(0,1fr)] items-center gap-3 text-left min-[520px]:block min-[520px]:text-center">
      <svg aria-label={`${label}: ${value}`} className="h-auto w-[88px] min-[520px]:mx-auto min-[520px]:w-full min-[520px]:max-w-36" role="img" viewBox="0 0 140 88">
        <path d="M 18 70 A 52 52 0 0 1 122 70" fill="none" pathLength="100" stroke="currentColor" strokeOpacity="0.12" strokeWidth="9" />
        <path d="M 18 70 A 52 52 0 0 1 122 70" fill="none" pathLength="100" stroke="#d8a84f" strokeDasharray={`${percentValue} 100`} strokeLinecap="round" strokeWidth="9" />
        {Array.from({ length: 11 }, (_, index) => {
          const angle = Math.PI - (Math.PI * index) / 10
          const x1 = 70 + Math.cos(angle) * 43
          const y1 = 70 - Math.sin(angle) * 43
          const x2 = 70 + Math.cos(angle) * 48
          const y2 = 70 - Math.sin(angle) * 48
          return <line key={index} stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.5" x1={x1} x2={x2} y1={y1} y2={y2} />
        })}
        <g transform={`rotate(${needleAngle} 70 70)`}>
          <line stroke="currentColor" strokeLinecap="round" strokeWidth="3" x1="70" x2="70" y1="70" y2="31" />
        </g>
        <circle cx="70" cy="70" fill="currentColor" r="5" />
        <text fill="currentColor" fontSize="9" textAnchor="middle" x="70" y="86">{Math.round(percentValue)}%</text>
      </svg>
      <div><p className="text-xs font-semibold uppercase tracking-[0.08em] opacity-60 min-[520px]:mt-1 min-[520px]:tracking-[0.12em]">{label}</p><p className="mt-1 text-base font-semibold">{value}</p></div>
    </div>
  )
}

export function ArchiveStorageDials({ archiveBytes, limitBytes, usedBytes }: { archiveBytes: number; limitBytes: number; usedBytes: number }) {
  const availableBytes = Math.max(0, limitBytes - usedBytes)
  return (
    <div className="grid grid-cols-1 gap-2 min-[520px]:grid-cols-3">
      <StorageDial label="Total used" percentValue={percent(usedBytes, limitBytes)} value={formatBytes(usedBytes)} />
      <StorageDial label="Archive" percentValue={percent(archiveBytes, limitBytes)} value={formatBytes(archiveBytes)} />
      <StorageDial label="Available" percentValue={percent(availableBytes, limitBytes)} value={formatBytes(availableBytes)} />
    </div>
  )
}

export function ArchiveFileTypePolicy({ isDark = false }: { isDark?: boolean }) {
  const panel = isDark ? "border-white/15 bg-white/5" : "border-[#e5ded2] bg-[#fbfaf7]"
  const muted = isDark ? "text-white/65" : "text-[#6f685d]"
  const accepted = isDark ? "text-emerald-300" : "text-emerald-700"
  const rejected = isDark ? "text-red-300" : "text-red-700"
  return (
    <ArchiveDisclosure description="Check accepted RAW, master, and sidecar formats before selecting files." icon={<Info className="mt-0.5 size-5 shrink-0 text-[#b17a1a]" />} isDark={isDark} title="Supported file types and upload limits">
      <div className={`border-t px-5 pb-5 pt-4 ${isDark ? "border-white/15" : "border-[#e5ded2]"}`}>
        <p className={`text-xs ${muted}`}>Browser: {formatBytes(ARCHIVE_MAX_FILE_BYTES)} per file · Desktop sync: {formatBytes(ARCHIVE_SYNC_MAX_FILE_BYTES)} per file</p>
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className={`rounded-md border p-4 ${panel}`}>
          <p className={`flex items-center gap-2 text-sm font-semibold ${accepted}`}><Check className="size-4" />Accepted</p>
          <div className="mt-3 space-y-3">{ARCHIVE_FILE_TYPE_GROUPS.map((group) => <div key={group.label}><p className={`text-xs font-semibold ${muted}`}>{group.label}</p><div className="mt-1.5 flex flex-wrap gap-1.5">{group.extensions.map((extension) => <span className={`rounded border px-2 py-1 text-[11px] font-semibold ${panel}`} key={extension}>{extension}</span>)}</div></div>)}</div>
        </div>
        <div className={`rounded-md border p-4 ${panel}`}>
          <p className={`flex items-center gap-2 text-sm font-semibold ${rejected}`}><X className="size-4" />Not accepted</p>
          <div className="mt-3 space-y-3">{ARCHIVE_REJECTED_FILE_TYPES.map((group) => <div key={group.label}><p className="text-xs font-semibold">{group.label}</p><p className={`mt-0.5 text-xs leading-5 ${muted}`}>{group.examples}</p></div>)}</div>
          <p className={`mt-4 text-xs leading-5 ${muted}`}>This separation prevents Archive from becoming general-purpose file storage. Lightroom XMP sidecars are accepted; Lightroom catalogs are not.</p>
        </div>
      </div>
      </div>
    </ArchiveDisclosure>
  )
}

export function ArchiveFolderSyncPreview({ desktopDownloadsEnabled = false, isDark = false }: { desktopDownloadsEnabled?: boolean; isDark?: boolean }) {
  const panel = isDark ? "border-white/15 bg-white/5" : "border-[#e5ded2] bg-white"
  const muted = isDark ? "text-white/65" : "text-[#6f685d]"
  return (
    <ArchiveDisclosure description={desktopDownloadsEnabled ? "Upload in this browser now, or install the Mac beta for smart one-way folder sync." : "Upload in this browser now, or use smart Desktop Folder Sync when the desktop app is released."} icon={<FolderSync className="mt-0.5 size-5 shrink-0 text-[#b17a1a]" />} isDark={isDark} title="Choose how files enter your Archive">
      <div className={`grid gap-3 border-t px-5 pb-5 pt-4 md:grid-cols-2 ${isDark ? "border-white/15" : "border-[#e5ded2]"}`}>
        <div className={`flex h-full flex-col rounded-md border p-4 ${panel}`}>
          <div className="flex items-center gap-2"><UploadCloud className="size-5 text-[#b17a1a]" /><h3 className="text-sm font-semibold">Browser upload — available now</h3></div>
          <p className={`mt-2 text-xs leading-5 ${muted}`}>Select files or folders, review the selection, then keep this tab open while PhotoView copies and verifies every file. Your originals stay on your computer.</p>
          <ol className={`mt-4 grid gap-2 text-xs ${muted}`}>
            <li className="flex items-center gap-2"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#fff1cf] text-[10px] font-bold text-[#76500b]">1</span><span><strong className="text-current">Select</strong> files or an entire folder.</span></li>
            <li className="flex items-center gap-2"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#fff1cf] text-[10px] font-bold text-[#76500b]">2</span><span><strong className="text-current">Review</strong> accepted and skipped files before upload.</span></li>
            <li className="flex items-center gap-2"><span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[#fff1cf] text-[10px] font-bold text-[#76500b]">3</span><span><strong className="text-current">Upload</strong> and watch copy plus integrity-check progress.</span></li>
          </ol>
          <a className="mt-4 inline-flex h-10 w-fit items-center justify-center gap-2 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white" href="#archive-upload-workflow"><UploadCloud className="size-4" />Go to browser upload</a>
        </div>
        <div className={`rounded-md border p-4 ${panel}`}>
          <div className="flex flex-wrap items-center gap-2"><FolderSync className="size-5 text-[#b17a1a]" /><h3 className="text-sm font-semibold">Desktop Folder Sync</h3><span className="rounded-full bg-[#fff1cf] px-2 py-1 text-[10px] font-semibold uppercase text-[#76500b]">{desktopDownloadsEnabled ? "Mac beta" : "In development"}</span></div>
          <p className={`mt-2 text-xs leading-5 ${muted}`}>With your permission, the desktop app watches only the folders you approve and copies new or changed files to Archive. It never moves, renames, or deletes the originals.</p>
          <div className="mt-3 grid gap-2 text-xs sm:grid-cols-2"><p>✓ Pause or resume transfers</p><p>✓ Exclude folders or file types</p><p>✓ Preserve folder and device details</p><p>✓ Files up to {formatBytes(ARCHIVE_SYNC_MAX_FILE_BYTES)}</p></div>
          {desktopDownloadsEnabled ? (
            <div className="mt-4">
              <p className={`text-xs font-semibold ${muted}`}>Download PhotoView Archive {ARCHIVE_DESKTOP_RELEASE_VERSION} for Mac</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <a className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white" href="/api/archive/desktop/download?platform=mac-arm64"><Download className="size-4" />Apple silicon</a>
                <a className={`inline-flex h-10 items-center justify-center gap-2 rounded-md border px-4 text-sm font-semibold ${panel}`} href="/api/archive/desktop/download?platform=mac-x64"><Download className="size-4" />Intel Mac</a>
              </div>
              <p className={`mt-3 text-xs leading-5 ${muted}`}><strong>Installing or updating:</strong> Quit PhotoView Archive, open the downloaded installer, then drag PhotoView Archive into Applications and choose Replace if asked. Open it from Applications. Your settings and archived files stay in place.</p>
              <p className={`mt-2 text-xs leading-5 ${muted}`}>Choose Apple silicon for a Mac with an M-series chip, or Intel Mac for an Intel processor. Find yours under Apple menu → About This Mac.</p>
              <details className={`mt-3 rounded-md border p-3 text-xs ${panel}`}>
                <summary className="cursor-pointer font-semibold">What’s new in {ARCHIVE_DESKTOP_RELEASE_VERSION}</summary>
                <ul className={`mt-2 list-disc space-y-1 pl-4 leading-5 ${muted}`}>
                  <li>Clear setup: connect your account, choose folders, then start backup.</li>
                  <li>Fixed the blank screen that could appear when opening the app.</li>
                  <li>Safer recovery: a replacement file is downloaded and verified before an existing local file is replaced.</li>
                </ul>
              </details>
              <p className={`mt-2 text-[11px] leading-4 ${muted}`}>Developer ID signed, Apple notarized, and verified by Gatekeeper. Windows remains in validation and is not available yet.</p>
            </div>
          ) : <button className="mt-4 inline-flex h-10 cursor-not-allowed items-center justify-center gap-2 rounded-md border border-[#d7cec0] px-4 text-sm font-semibold opacity-55" disabled type="button"><Download className="size-4" />Desktop app coming soon</button>}
        </div>
      </div>
    </ArchiveDisclosure>
  )
}

export function ArchiveInformationPanel({ isDark = false, retentionDays = 30 }: { isDark?: boolean; retentionDays?: number }) {
  const panel = isDark ? "border-white/15 bg-white/5" : "border-[#e5ded2] bg-[#fbfaf7]"
  const muted = isDark ? "text-white/65" : "text-[#6f685d]"
  return (
    <ArchiveDisclosure description="Private copies, restoration, version handling, and secure deletion explained." icon={<Info className="mt-0.5 size-5 shrink-0 text-[#b17a1a]" />} isDark={isDark} title="Before you upload: how Archive works">
      <div className={`border-t px-5 pb-5 pt-4 ${isDark ? "border-white/15" : "border-[#e5ded2]"}`}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className={`rounded-md border p-4 ${panel}`}><h4 className="text-sm font-semibold">Archive is separate from your Library</h4><p className={`mt-2 text-xs leading-5 ${muted}`}>Archive stores private source files and masters. Restoring or archiving a file does not add it to a portfolio. Upload finished display work separately through the Library.</p></div>
        <div className={`rounded-md border p-4 ${panel}`}><h4 className="flex items-center gap-2 text-sm font-semibold"><Download className="size-4 text-[#b17a1a]" />Restore a copy</h4><p className={`mt-2 text-xs leading-5 ${muted}`}>PhotoView verifies the stored file, then your browser downloads a copy to its normal download location or asks where to save it. The archived original remains stored and unchanged.</p></div>
        <div className={`rounded-md border p-4 ${panel}`}><h4 className="text-sm font-semibold">Browser uploads are manual; Desktop Sync is automatic</h4><p className={`mt-2 text-xs leading-5 ${muted}`}>Editing a restored file on your computer does not alter the Archive. Upload it again in the browser, or use the Mac desktop beta to monitor approved folders and copy changed files automatically. Neither path changes or deletes the local original.</p></div>
        <div className={`rounded-md border p-4 ${panel}`}><h4 className="flex items-center gap-2 text-sm font-semibold"><LockKeyhole className="size-4 text-[#b17a1a]" />Deletion and storage release</h4><p className={`mt-2 text-xs leading-5 ${muted}`}>Moving a file to Recently deleted keeps it recoverable—and counted toward storage—for {retentionDays} days. Permanent deletion releases space only after the storage provider confirms removal. Permanent selected-file and whole-Archive deletion require a fresh email code plus an exact confirmation phrase.</p></div>
      </div>
      <p className={`mt-4 text-xs font-semibold leading-5 ${muted}`}>{ARCHIVE_PRICING_SUMMARY} {ARCHIVE_PLAN_USAGE_SUMMARY}</p>
      <p className={`mt-2 text-xs leading-5 ${muted}`}>Review plan &amp; storage from the Archive usage panel when more capacity is needed. A secure email code confirms control of the signed-in account; never approve a deletion code you did not request.</p>
      </div>
    </ArchiveDisclosure>
  )
}
