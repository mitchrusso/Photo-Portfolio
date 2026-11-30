"use client"

import Script from "next/script"
import { usePathname } from "next/navigation"
import { useEffect } from "react"

export type MetaConversionEventName = "CompleteRegistration" | "Lead" | "ViewContent"
type MetaEventName = MetaConversionEventName | "PageView"

const META_PIXEL_ID = "585605748256021"

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
  }
}

export function createMetaEventId(eventName: MetaEventName) {
  const randomId = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  return `photoview-${eventName.toLowerCase()}-${randomId}`
}

function metaTrackingAllowed() {
  if (typeof window === "undefined") return false
  if (Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl)) return false
  return document.cookie.split(";").some((value) => value.trim() === "photoview-analytics-consent=granted")
}

function queueMetaServerEvent(eventName: MetaEventName, eventId: string) {
  const eventSourceUrl = `${window.location.origin}${window.location.pathname}`
  void fetch("/api/analytics/meta-conversions", {
    body: JSON.stringify({ eventId, eventName, eventSourceUrl }),
    credentials: "same-origin",
    headers: { "Content-Type": "application/json" },
    keepalive: true,
    method: "POST",
  }).catch(() => {
    // Advertising measurement must never interrupt the visitor experience.
  })
}

export function trackMetaConversionEvent(eventName: MetaConversionEventName, eventId = createMetaEventId(eventName)) {
  if (!metaTrackingAllowed() || typeof window.fbq !== "function") return false
  window.fbq("track", eventName, {}, { eventID: eventId })
  queueMetaServerEvent(eventName, eventId)
  return true
}

export function MetaPixel() {
  const pathname = usePathname()

  useEffect(() => {
    let attempts = 0
    const eventId = createMetaEventId("PageView")
    const trackPageView = () => {
      attempts += 1
      if (!metaTrackingAllowed() || typeof window.fbq !== "function") return false
      window.fbq("track", "PageView", {}, { eventID: eventId })
      queueMetaServerEvent("PageView", eventId)
      return true
    }

    if (trackPageView()) return
    const timer = window.setInterval(() => {
      if (trackPageView() || attempts >= 20) window.clearInterval(timer)
    }, 250)
    return () => window.clearInterval(timer)
  }, [pathname])

  return (
    <>
      <Script id="meta-pixel" strategy="lazyOnload">
        {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}');`}
      </Script>
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          alt=""
          height="1"
          src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
          style={{ display: "none" }}
          width="1"
        />
      </noscript>
    </>
  )
}
