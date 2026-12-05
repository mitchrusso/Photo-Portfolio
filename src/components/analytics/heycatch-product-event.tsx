"use client"

import { useEffect } from "react"

import { trackHeyCatchProductEvent } from "@/lib/heycatch-product-events"
import { PRIVACY_CONSENT_EVENT, type PrivacyConsent } from "@/lib/privacy-consent"

export function HeyCatchProductEvent({
  actionKey,
  event,
  properties,
}: {
  actionKey: string
  event: string
  properties: Record<string, string | number | boolean | null>
}) {
  useEffect(() => {
    const track = () => {
      void trackHeyCatchProductEvent(event, properties, actionKey)
    }

    track()

    function handleConsent(consentEvent: Event) {
      if ((consentEvent as CustomEvent<PrivacyConsent>).detail === "granted") track()
    }

    window.addEventListener(PRIVACY_CONSENT_EVENT, handleConsent)
    return () => window.removeEventListener(PRIVACY_CONSENT_EVENT, handleConsent)
  }, [actionKey, event, properties])

  return null
}
