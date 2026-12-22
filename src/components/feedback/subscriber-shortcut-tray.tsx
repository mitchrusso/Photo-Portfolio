"use client"

import { CircleHelp, ClipboardList, Gift, Minus } from "lucide-react"
import type { RefObject } from "react"

type SubscriberShortcutTrayProps = {
  expanded: boolean
  launcherButtonRef?: RefObject<HTMLButtonElement | null>
  onExpandedChange: (expanded: boolean) => void
  onOpenFeedback: () => void
}
export function SubscriberShortcutTray({
  expanded,
  launcherButtonRef,
  onExpandedChange,
  onOpenFeedback,
}: SubscriberShortcutTrayProps) {
  if (!expanded) {
    return (
      <button
        aria-label="Open PhotoView shortcuts"
        className="subscriber-floating-shortcut-tray fixed bottom-4 left-4 z-[70] inline-flex size-11 items-center justify-center rounded-full border border-[#e7c874] bg-[#fff8e8] text-[#64471f] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#ffefc5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9b6a19]"
        data-feedback-capture-hide
        onClick={() => onExpandedChange(true)}
        ref={launcherButtonRef}
        title="Open PhotoView shortcuts"
        type="button"
      >
        <CircleHelp className="size-5" />
      </button>
    )
  }

  return (
    <div
      aria-label="PhotoView shortcuts"
      className="subscriber-floating-shortcut-tray fixed bottom-4 left-4 z-[70] w-[min(13rem,calc(100vw-2rem))] overflow-hidden rounded-lg border border-[#d8d2c8] bg-white shadow-xl"
      data-feedback-capture-hide
      onMouseLeave={() => onExpandedChange(false)}
      role="group"
    >
      <div className="flex h-9 items-center justify-between border-b border-[#e7e1d7] bg-[#f8f5ef] px-2.5">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#746d63]">Quick shortcuts</span>
        <button
          aria-label="Minimize shortcuts"
          className="inline-flex size-7 items-center justify-center rounded-md text-[#5f594f] hover:bg-white hover:text-[#1f2a24] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#9b6a19]"
          onClick={() => onExpandedChange(false)}
          title="Minimize shortcuts"
          type="button"
        >
          <Minus className="size-4" />
        </button>
      </div>
      <div className="grid gap-1.5 p-2">
        <a
          className="subscriber-floating-shortcut subscriber-floating-shortcut--referral flex h-10 items-center gap-2 rounded-md bg-[#1f2a24] px-3 text-xs font-semibold text-white transition hover:bg-[#2b3931] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#d8a84f]"
          href="/account#referrals"
        >
          <Gift className="size-4 text-[#f1c96d]" />
          Earn more storage
        </a>
        <button
          className="subscriber-floating-shortcut subscriber-floating-shortcut--feedback flex h-10 items-center gap-2 rounded-md border border-[#e7c874] bg-[#fff8e8] px-3 text-left text-xs font-semibold text-[#64471f] transition hover:bg-[#ffefc5] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#9b6a19]"
          onClick={onOpenFeedback}
          type="button"
        >
          <ClipboardList className="size-4" />
          Bug/Feature Request
        </button>
      </div>
    </div>
  )
}

