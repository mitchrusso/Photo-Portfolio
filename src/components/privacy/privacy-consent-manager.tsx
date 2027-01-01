"use client"

import { landingPost } from "@/lib/pressmaster-source"

import { GoogleAnalytics } from "@next/third-parties/google"
import Link from "next/link"
import { usePathname } from "next/navigation"
import Script from "next/script"
import { useEffect, useRef, useState } from "react"
import { MetaPixel } from "@/components/analytics/meta-pixel"
import { OpenAiQPixel } from "@/components/analytics/openai-q-pixel"
import { RedditPixel } from "@/components/analytics/reddit-pixel"
import { VisitorAnalytics } from "@/components/analytics/visitor-analytics"
import {
  PRIVACY_CONSENT_EVENT,
  PRIVACY_CONSENT_KEY,
  readPrivacyConsent,
  resolvePrivacyConsentChoice,
  type PrivacyConsent,
} from "@/lib/privacy-consent"

export { PRIVACY_CONSENT_EVENT, PRIVACY_CONSENT_KEY, type PrivacyConsent } from "@/lib/privacy-consent"

type HeyCatchAnalytics = typeof import("@heycatch/sdk")["analytics"]
let heyCatchAnalyticsPromise: Promise<HeyCatchAnalytics> | null = null

function loadHeyCatchAnalytics() {
  heyCatchAnalyticsPromise ??= import("@heycatch/sdk").then((module) => module.analytics)
  return heyCatchAnalyticsPromise
}

const excludedTrackingSurfaces = [
  "/account",
  "/admin",
  "/auth",
  "/dashboard",
  "/embed",
  "/g",
  "/login",
  "/mobile",
  "/portfolio",
  "/s",
  "/site",
  "/site-domain",
]

function isTrackingSurface(pathname: string) {
  const hostname = window.location.hostname.toLowerCase()
  const isPhotoViewHost = hostname === "photoview.io" || hostname === "www.photoview.io"
  const isLocalHost = hostname === "localhost" || hostname === "127.0.0.1"
  const isExcludedPath = excludedTrackingSurfaces.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )

  return (isPhotoViewHost || isLocalHost) && !isExcludedPath
}

function browserGlobalPrivacyControl() {
  return Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl)
}

function savedConsent(): PrivacyConsent | null {
  return readPrivacyConsent(window.localStorage, document.cookie)
}

export function savePrivacyConsent(value: PrivacyConsent) {
  try {
    window.localStorage.setItem(PRIVACY_CONSENT_KEY, value)
  } catch {
    // The essential preference cookie still preserves the visitor's choice.
  }
  document.cookie = `${PRIVACY_CONSENT_KEY}=${value}; Max-Age=31536000; Path=/; SameSite=Lax; Secure`
  if (value === "denied" && ["photoview.io", "www.photoview.io"].includes(window.location.hostname)
    && document.cookie.split("; ").some(entry => entry === "pv-optional=1")) {
    void fetch("/api/analytics/events", { method: "DELETE", keepalive: true, referrerPolicy: "no-referrer" })
      .then(response => {
        if (response.ok) document.cookie = "pv-optional=; Max-Age=0; Path=/; Secure; SameSite=Lax"
      }).catch(() => {})
  }
  window.dispatchEvent(new CustomEvent(PRIVACY_CONSENT_EVENT, { detail: value }))
}

export function PrivacyConsentManager() {
  const pathname = usePathname()
  const [consent, setConsent] = useState<PrivacyConsent | null>(null)
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(false)
  const heyCatchConsent = useRef<PrivacyConsent | "unset">("unset")

  useEffect(() => {
    function applyHeyCatchConsent(value: PrivacyConsent | null) {
      const nextValue = value === "granted" ? "granted" : "denied"
      if (heyCatchConsent.current === nextValue) return

      heyCatchConsent.current = nextValue

      if (nextValue === "granted") {
        void loadHeyCatchAnalytics().then((analytics) => {
          if (heyCatchConsent.current === "granted") analytics.optInCapturing()
          else analytics.optOutCapturing()
        })
      } else if (heyCatchAnalyticsPromise) {
        void heyCatchAnalyticsPromise.then((analytics) => analytics.optOutCapturing())
      }
    }

    const trackingSurface = isTrackingSurface(pathname)
    const initialConsent = browserGlobalPrivacyControl() ? "denied" : savedConsent()
    if (initialConsent) savePrivacyConsent(initialConsent)
    applyHeyCatchConsent(initialConsent)

    queueMicrotask(() => {
      setActive(trackingSurface)
      setConsent(initialConsent)
      setReady(trackingSurface)
    })

    function handleConsent(event: Event) {
      const requestedValue = (event as CustomEvent<PrivacyConsent>).detail
      if (requestedValue !== "granted" && requestedValue !== "denied") return

      const value = resolvePrivacyConsentChoice(requestedValue, browserGlobalPrivacyControl())
      applyHeyCatchConsent(value)
      setConsent(value)
    }

    window.addEventListener(PRIVACY_CONSENT_EVENT, handleConsent)
    return () => window.removeEventListener(PRIVACY_CONSENT_EVENT, handleConsent)
  }, [pathname])

  function choose(value: PrivacyConsent) {
    savePrivacyConsent(value)
    setConsent(value)
  }

  // The first-party example index is a single fixed page. Keep the general
  // tracking bundle off this entire route family, including every workspace.
  useEffect(() => {
    if (pathname !== "/portfolio" || consent !== "granted" || browserGlobalPrivacyControl()) return
    if (window.location.origin !== "https://photoview.io" && window.location.origin !== "https://www.photoview.io") return
    if (window.location.pathname !== "/portfolio" || navigator.doNotTrack === "1") return
    try {
      if (savedConsent() !== "granted") return
      const key = "photoviewpro-visitor-id"
      const visitorId = localStorage.getItem(key) ?? "visitor_" + crypto.randomUUID().replaceAll("-", "").slice(0, 14) + "_" + Date.now().toString(36)
      if (!/^visitor_[a-z0-9]{1,16}_[a-z0-9]{1,12}$/.test(visitorId)) return
      if (!localStorage.getItem(key)) localStorage.setItem(key, visitorId)
      void fetch("/api/analytics/events", {
        method: "POST", referrerPolicy: "no-referrer", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventType: "PAGE_VIEW", pressmaster: landingPost(), path: "/portfolio", visitorId }),
      }).catch(() => undefined)
    } catch {
      // Storage and measurement are optional.
    }
  }, [pathname, consent])

  if (!active || pathname === "/portfolio" || pathname.startsWith("/portfolio/")) return null

  return (
    <>
      {consent === "granted" ? (
        <>
          <Script
            data-site-id="e89f75506464"
            id="rybbit-analytics"
            src="https://app.rybbit.io/api/script.js"
            strategy="lazyOnload"
          />
          <VisitorAnalytics />
          <MetaPixel />
          <RedditPixel />
          {pathname === "/register" ? <OpenAiQPixel /> : null}
          <GoogleAnalytics gaId="G-MP96CNX4ZV" />
        </>
      ) : null}

      {ready && consent === null ? (
        <section
          aria-label="Privacy choices"
          aria-live="polite"
          className="fixed inset-x-3 bottom-3 z-[120] mx-auto max-w-3xl rounded-xl border border-[#b9c8bf] bg-white p-4 text-[#1f211e] shadow-2xl sm:inset-x-4 sm:bottom-4 sm:p-5 md:flex md:items-center md:gap-6"
          role="dialog"
        >
          <div className="flex-1">
            <h2 className="text-base font-semibold sm:text-lg">Your privacy choices</h2>
            <p className="mt-1 text-xs leading-5 text-[#514b42] sm:mt-2 sm:text-sm sm:leading-6">
              PhotoView uses optional analytics and advertising tools to understand visits and improve campaigns. They stay off unless you accept. Essential account and security features always work.
            </p>
            <Link className="mt-1 inline-block text-xs font-semibold underline underline-offset-4 sm:mt-2 sm:text-sm" href="/privacy-choices">
              Review privacy choices
            </Link>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-4 sm:flex sm:flex-row md:mt-0 md:flex-col">
            <button
              className="min-h-11 rounded-md border border-[#a49a8c] px-4 text-sm font-semibold hover:bg-[#f6f3ed]"
              onClick={() => choose("denied")}
              type="button"
            >
              Reject optional tracking
            </button>
            <button
              className="min-h-11 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white hover:bg-[#26382d]"
              onClick={() => choose("granted")}
              type="button"
            >
              Accept analytics
            </button>
          </div>
        </section>
      ) : null}
    </>
  )
}
