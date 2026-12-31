"use client"

import { useEffect, useState } from "react"
import {
  PRIVACY_CONSENT_EVENT,
  type PrivacyConsent,
  savePrivacyConsent,
} from "@/components/privacy/privacy-consent-manager"
import {
  getPrivacyChoicePresentation,
  readPrivacyConsent,
  resolvePrivacyConsentChoice,
} from "@/lib/privacy-consent"

export function PrivacyChoiceControls() {
  const [consent, setConsent] = useState<PrivacyConsent | null>(null)
  const [globalPrivacyControl, setGlobalPrivacyControl] = useState(false)

  useEffect(() => {
    const gpc = Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl)
    queueMicrotask(() => {
      setGlobalPrivacyControl(gpc)
      setConsent(gpc ? "denied" : readPrivacyConsent(window.localStorage, document.cookie))
    })

    function handleConsent(event: Event) {
      const value = (event as CustomEvent<PrivacyConsent>).detail
      if (value === "granted" || value === "denied") setConsent(value)
    }
    window.addEventListener(PRIVACY_CONSENT_EVENT, handleConsent)
    return () => window.removeEventListener(PRIVACY_CONSENT_EVENT, handleConsent)
  }, [])

  function choose(value: PrivacyConsent) {
    if (globalPrivacyControl && value === "granted") return
    const resolvedValue = resolvePrivacyConsentChoice(value, globalPrivacyControl)
    savePrivacyConsent(resolvedValue)
    setConsent(resolvedValue)
  }

  const presentation = getPrivacyChoicePresentation(consent, globalPrivacyControl)

  return (
    <section className="rounded-md border border-[#ded8cc] bg-white p-6 shadow-sm" aria-labelledby="analytics-choice-heading">
      <h2 className="text-2xl font-semibold" id="analytics-choice-heading">Optional analytics and advertising</h2>
      <p className="mt-3 leading-7 text-[#514b42]">
        PostHog, Google Analytics, Rybbit, Meta Pixel and Conversions API, and Reddit Pixel remain off unless you accept. Rejecting them does not affect login, subscriptions, uploads, portfolios, or security features.
      </p>
      {globalPrivacyControl ? (
        <p className="mt-4 rounded-md border border-[#b9c8bf] bg-[#f1f7f4] p-3 text-sm font-semibold text-[#294436]" role="status">
          Your browser is sending Global Privacy Control. Optional analytics are disabled while that signal is active.
        </p>
      ) : null}
      <p
        aria-atomic="true"
        aria-live="polite"
        className={`mt-4 rounded-md border p-3 text-sm font-semibold ${
          presentation.acceptPressed
            ? "border-[#8db49c] bg-[#edf8f1] text-[#214c31]"
            : presentation.rejectPressed
              ? "border-[#cfc5b7] bg-[#f7f4ef] text-[#51483d]"
              : "border-[#ded8cc] bg-[#fbfaf7] text-[#514b42]"
        }`}
        role="status"
      >
        {presentation.status}
      </p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button
          aria-pressed={presentation.rejectPressed}
          className={`min-h-11 rounded-md border px-4 text-sm font-semibold transition-colors ${
            presentation.rejectPressed
              ? "border-[#51483d] bg-[#51483d] text-white"
              : "border-[#a49a8c] hover:bg-[#f6f3ed]"
          }`}
          onClick={() => choose("denied")}
          type="button"
        >
          {presentation.rejectLabel}
        </button>
        <button
          aria-pressed={presentation.acceptPressed}
          className={`min-h-11 rounded-md px-4 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
            presentation.acceptPressed ? "bg-[#2f6b43]" : "bg-[#1d2b22] hover:bg-[#26382d]"
          }`}
          disabled={globalPrivacyControl}
          onClick={() => choose("granted")}
          type="button"
        >
          {presentation.acceptLabel}
        </button>
      </div>
    </section>
  )
}
