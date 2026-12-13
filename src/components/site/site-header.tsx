"use client"

import dynamic from "next/dynamic"
import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { SUBSCRIBER_SHOWCASE_ENABLED } from "@/lib/release-flags"

const AskAiHelp = dynamic(
  () => import("@/components/ai/ask-ai-help").then((module) => module.AskAiHelp),
  { ssr: false },
)

const navItems = [
  ["Features", "/solutions"],
  ["Templates", "/photography-website-templates"],
  ["Photographers", "/for-photographers"],
  ["Compare", "/portfolio-comparison"],
  ["Pricing", "/pricing"],
  ["Guides", "/articles"],
  ["Help", "/tutorials"],
  ...(SUBSCRIBER_SHOWCASE_ENABLED ? [["Showcase", "/showcase"] as const] : []),
] as const

export function SiteHeader() {
  const [isSubscriber, setIsSubscriber] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    const checkSession = () => {
      fetch("/api/auth/session", { signal: controller.signal })
        .then((response) => response.ok ? response.json() : null)
        .then((session: { user?: unknown } | null) => setIsSubscriber(Boolean(session?.user)))
        .catch(() => undefined)
    }

    const idleWindow = window as unknown as {
      cancelIdleCallback?: (id: number) => void
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number
    }

    if (idleWindow.requestIdleCallback) {
      const idleId = idleWindow.requestIdleCallback(checkSession, { timeout: 2500 })
      return () => {
        controller.abort()
        idleWindow.cancelIdleCallback?.(idleId)
      }
    }

    const timeoutId = setTimeout(checkSession, 1500)
    return () => {
      controller.abort()
      clearTimeout(timeoutId)
    }
  }, [])

  return (
    <header className="sticky top-0 z-40 border-b border-[#d9ddd8] bg-[#f7f8f5]/92 px-5 py-4 text-[#1f211e] backdrop-blur md:px-10">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-5">
        <Link aria-label="PhotoView.io home" className="shrink-0" href="/">
          <Image
            alt="PhotoView.io"
            className="h-auto w-[110px] sm:w-[172px]"
            height={153}
            priority
            src="/brand/photoview-logo-horizontal-transparent-small.webp"
            width={700}
          />
        </Link>
        <nav aria-label="Primary navigation" className="hidden items-center gap-4 text-[13px] text-[#6f685d] xl:flex 2xl:gap-5 2xl:text-sm">
          {navItems.map(([label, href]) => (
            <Link
              className="hover:text-[#1f211e]"
              data-analytics-event={href === "/pricing" ? "PRICING_CLICK" : undefined}
              data-analytics-label={label}
              href={href}
              key={href}
            >
              {label}
            </Link>
          ))}
          {isSubscriber && (
            <AskAiHelp buttonClassName="inline-flex h-10 items-center gap-2 rounded-md border border-[#d7cec0] bg-white px-3 text-sm font-semibold text-[#1f211e] hover:bg-[#f1ece3]" />
          )}
          <Link
            className="rounded-md bg-[#1d2b22] px-3 py-2 font-semibold text-white hover:bg-[#26382d]"
            data-analytics-event="SIGNUP_CLICK"
            data-analytics-label="Header start free trial"
            href="/register"
          >
            Start your free trial
          </Link>
          <Link
            className="rounded-md border border-[#d7cec0] px-3 py-2 text-[#1f211e] hover:bg-[#f1ece3]"
            href={isSubscriber ? "/account" : "/login"}
          >
            {isSubscriber ? "Account" : "Login"}
          </Link>
        </nav>
        <nav aria-label="Mobile navigation" className="flex shrink-0 items-center gap-1.5 text-xs xl:hidden">
          <details className="group relative">
            <summary className="flex h-11 cursor-pointer list-none items-center rounded-md border border-[#d7cec0] bg-white px-3 font-semibold text-[#1f211e] hover:bg-[#f1ece3] [&::-webkit-details-marker]:hidden">
              Menu
            </summary>
            <div className="fixed inset-x-4 top-[72px] z-50 w-auto rounded-md border border-[#d7cec0] bg-white p-2 text-sm shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-56">
              {navItems.map(([label, href]) => (
                <Link className="block rounded px-3 py-2.5 font-medium hover:bg-[#f1ece3]" href={href} key={href}>
                  {label}
                </Link>
              ))}
              {isSubscriber && <AskAiHelp buttonClassName="mt-1 inline-flex h-10 w-full items-center gap-2 rounded-md border border-[#d7cec0] bg-white px-3 text-sm font-semibold text-[#1f211e] hover:bg-[#f1ece3]" />}
              <Link className="mt-1 block rounded border-t border-[#e7e0d5] px-3 py-2.5 font-medium hover:bg-[#f1ece3]" href={isSubscriber ? "/account" : "/login"}>
                {isSubscriber ? "Account" : "Login"}
              </Link>
            </div>
          </details>
          <Link
            className="inline-flex h-11 shrink-0 items-center whitespace-nowrap rounded-md bg-[#1d2b22] px-2 font-semibold text-white hover:bg-[#26382d]"
            data-analytics-event="SIGNUP_CLICK"
            data-analytics-label="Mobile header start free trial"
            href="/register"
          >
            <span className="sm:hidden">Free trial</span>
            <span className="hidden sm:inline">Start your free trial</span>
          </Link>
        </nav>
      </div>
    </header>
  )
}
