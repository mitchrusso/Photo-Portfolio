import { ArrowRight, Check, Download, FolderSync, ShieldCheck, UploadCloud } from "lucide-react"
import Link from "next/link"

type ArchiveSyncMarketingProps = {
  compact?: boolean
}

export function ArchiveSyncMarketing({ compact = false }: ArchiveSyncMarketingProps) {
  return (
    <section
      className={compact
        ? "border-b border-[#d7e2dc] bg-[#f1f6f2] px-5 py-9"
        : "border-b border-[#d7e2dc] bg-[#f1f6f2] px-6 py-16 md:px-10"}
      data-testid={compact ? "mobile-archive-sync-marketing" : "desktop-archive-sync-marketing"}
      id={compact ? undefined : "archive-sync"}
    >
      <div className={compact ? "mx-auto max-w-md" : "mx-auto max-w-6xl"}>
        <div className={compact ? "" : "grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:items-start"}>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#76500b]">Private source-file protection</p>
            <h2 className={compact ? "mt-2 text-3xl font-bold leading-tight" : "mt-3 text-3xl font-semibold leading-tight md:text-5xl"}>
              Keep approved folders synchronized with PhotoView Archive.
            </h2>
            <p className={compact ? "mt-3 text-sm leading-6 text-[#5f594f]" : "mt-5 text-lg leading-8 text-[#5f594f]"}>
              PhotoView Archive keeps RAW files, TIFF and PSD masters, and sidecars private and separate from published portfolios. Choose a manual browser upload, or install the Mac desktop app for continuous one-way folder synchronization.
            </p>
            <div className="mt-5 flex items-start gap-2 text-sm leading-6 text-[#4f5b52]">
              <ShieldCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-[#8b641c]" />
              <span>Your local originals are copied—never moved, renamed, or deleted. Each archived copy is integrity checked before it becomes available.</span>
            </div>
          </div>

          <div className={compact ? "mt-6 grid gap-3" : "grid gap-4 sm:grid-cols-2"}>
            <article className="rounded-lg border border-[#d5cec2] bg-white p-5 shadow-sm">
              <UploadCloud aria-hidden="true" className="size-6 text-[#9a6917]" />
              <h3 className="mt-4 text-lg font-semibold">Browser upload</h3>
              <p className="mt-2 text-sm leading-6 text-[#5f594f]">Select files or a folder when you want to make a one-time archival copy. Keep the browser open while PhotoView uploads and verifies the selection.</p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#76500b]">Manual · up to 2 GB per file</p>
            </article>

            <article className="rounded-lg border border-[#b8c9bd] bg-[#17241d] p-5 text-white shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <FolderSync aria-hidden="true" className="size-6 text-[#ffd86a]" />
                <span className="rounded-full bg-[#fff1cf] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#76500b]">Mac beta</span>
              </div>
              <h3 className="mt-4 text-lg font-semibold">Desktop Folder Sync</h3>
              <p className="mt-2 text-sm leading-6 text-white/75">Approve one or more folders once. The app watches for supported new or changed files, resumes interrupted transfers, and leaves local deletions out of the Archive.</p>
              <div className="mt-3 space-y-2 text-xs leading-5 text-white/72">
                <p className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#ffd86a]" />Apple silicon and Intel Mac downloads</p>
                <p className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#ffd86a]" />Automatic one-way sync · up to 5 GB per file</p>
              </div>
            </article>
          </div>
        </div>

        <div className={compact ? "mt-5 grid gap-2" : "mt-7 flex flex-wrap items-center gap-3"}>
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white hover:bg-[#26382d]" href="/dashboard?panel=settings&settings=archive">
            <Download aria-hidden="true" className="size-4" />
            Open Archive and download the Mac app
          </Link>
          <Link className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border border-[#aaa195] bg-white px-5 text-sm font-semibold text-[#1f211e] hover:bg-[#f7f3eb]" href="/tutorials/archive-and-restore-original-files">
            See how Archive works
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <p className={compact ? "text-center text-xs leading-5 text-[#6f685d]" : "text-xs leading-5 text-[#6f685d]"}>Windows is still being validated and is not offered for download yet.</p>
        </div>
      </div>
    </section>
  )
}
