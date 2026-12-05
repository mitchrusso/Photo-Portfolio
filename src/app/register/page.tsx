"use client"

import { ArrowRight, Camera, Check, Image, ShieldCheck, Smartphone, Sparkles } from "lucide-react"
import Link from "next/link"
import { FormEvent, useEffect, useState } from "react"
import {
  CUSTOM_STORAGE_THRESHOLD_GB,
  formatMonthlyPlanPrice,
  formatPlanPrice,
  formatPlanStorage,
  subscriberPlans,
} from "@/lib/plans"
import { getCampaignAttribution, trackConversionEvent } from "@/components/analytics/visitor-analytics"
import { MetaConversionEvent } from "@/components/analytics/meta-conversion-event"
import { trackMetaConversionEvent } from "@/components/analytics/meta-pixel"
import { RedditConversionEvent } from "@/components/analytics/reddit-conversion-event"
import { trackRedditConversionEvent } from "@/components/analytics/reddit-pixel"
import {
  SUBSCRIBER_LICENSE_EFFECTIVE_DATE,
  SUBSCRIBER_LICENSE_PATH,
  SUBSCRIBER_LICENSE_SECTIONS,
  SUBSCRIBER_LICENSE_VERSION,
} from "@/lib/subscriber-license"

type RegistrationResponse = {
  checkoutUrl?: string | null
  loginEmailSent?: boolean
  message?: string
  registration?: {
    planName: string
    trialEndsAt: string
  }
}

type LeadCaptureResponse = {
  leadId?: string
  message?: string
  resumeUrl?: string
  verificationToken?: string
}

type EmailVerificationResponse = {
  message?: string
  verificationToken?: string
}

type CouponPreview = {
  freeDays: number
  planName: string
  planSlug: typeof subscriberPlans[number]["slug"]
  storage: string
}

export default function RegisterPage() {
  const [selectedPlan, setSelectedPlan] = useState(subscriberPlans[0].slug)
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly")
  const [couponCode, setCouponCode] = useState("")
  const [couponPreview, setCouponPreview] = useState<CouponPreview | null>(null)
  const [couponPreviewMessage, setCouponPreviewMessage] = useState("")
  const [couponPreviewStatus, setCouponPreviewStatus] = useState<"idle" | "checking" | "valid" | "invalid">("idle")
  const [email, setEmail] = useState("")
  const [firstName, setFirstName] = useState("")
  const [invitationEmail, setInvitationEmail] = useState("")
  const [marketingConsent, setMarketingConsent] = useState(false)
  const [referralCode, setReferralCode] = useState("")
  const [registrationStep, setRegistrationStep] = useState<"contact" | "verify" | "details">("contact")
  const [verificationCode, setVerificationCode] = useState("")
  const [emailVerificationToken, setEmailVerificationToken] = useState("")
  const [status, setStatus] = useState<"idle" | "submitting" | "ready" | "error">("idle")
  const [message, setMessage] = useState("")
  const [useCase, setUseCase] = useState<"personal_portfolio" | "client_work" | "lightroom_publishing">("personal_portfolio")
  const [attribution, setAttribution] = useState({
    utmCampaign: "",
    utmContent: "",
    utmMedium: "",
    utmSource: "",
  })
  const selectedPlanDetails = subscriberPlans.find((plan) => plan.slug === selectedPlan) ?? subscriberPlans[0]

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const plan = params.get("plan")
    if (plan && subscriberPlans.some((subscriberPlan) => subscriberPlan.slug === plan)) {
      queueMicrotask(() => setSelectedPlan(plan as typeof subscriberPlans[number]["slug"]))
    }
    const billing = params.get("billing")
    if (billing === "monthly" || billing === "annual") {
      queueMicrotask(() => setBillingCycle(billing))
    }
    const ref = params.get("ref")
    if (ref) {
      queueMicrotask(() => setReferralCode(ref.trim().toLowerCase()))
    }
    const code = params.get("code")
    if (code) {
      queueMicrotask(() => setCouponCode(code.trim().toUpperCase()))
    }
    const invitedEmail = params.get("invite") === "1" ? params.get("email")?.trim().toLowerCase() : ""
    if (invitedEmail) {
      queueMicrotask(() => {
        setEmail(invitedEmail)
        setInvitationEmail(invitedEmail)
      })
    }
    const resumeToken = params.get("resume")
    if (resumeToken) {
      void fetch(`/api/trial/lead?token=${encodeURIComponent(resumeToken)}`)
        .then(async (response) => {
          const result = await response.json() as {
            email?: string
            firstName?: string
            marketingConsent?: boolean
            message?: string
            useCase?: typeof useCase
            verificationToken?: string
          }
          if (!response.ok || !result.email || !result.firstName || !result.verificationToken) {
            throw new Error(result.message ?? "This checkout link could not be opened.")
          }
          setEmail(result.email)
          setFirstName(result.firstName)
          setMarketingConsent(Boolean(result.marketingConsent))
          setEmailVerificationToken(result.verificationToken)
          if (result.useCase) setUseCase(result.useCase)
          setRegistrationStep("details")
        })
        .catch((error: unknown) => {
          setStatus("error")
          setMessage(error instanceof Error ? error.message : "This checkout link could not be opened.")
        })
    }

    const savedAttribution = getCampaignAttribution()
    queueMicrotask(() => setAttribution({
      utmCampaign: params.get("utm_campaign")?.trim() ?? savedAttribution.utmCampaign,
      utmContent: params.get("utm_content")?.trim() ?? savedAttribution.utmContent,
      utmMedium: params.get("utm_medium")?.trim() ?? savedAttribution.utmMedium,
      utmSource: params.get("utm_source")?.trim() ?? savedAttribution.utmSource,
    }))
  }, [])

  async function handleContactSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("submitting")
    setMessage("")

    const response = await fetch("/api/trial/email-verification", {
      body: JSON.stringify({ action: "send", email }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    })
    const result = await response.json() as EmailVerificationResponse

    if (!response.ok) {
      setStatus("error")
      setMessage(result.message ?? "We could not send the verification code.")
      return
    }

    setStatus("idle")
    setVerificationCode("")
    setRegistrationStep("verify")
    window.scrollTo({ behavior: "smooth", top: 0 })
  }

  async function captureVerifiedLead(verificationToken: string) {
    const params = new URLSearchParams(window.location.search)
    const leadAttribution = Object.fromEntries(
      ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"]
        .flatMap((key) => {
          const value = params.get(key)?.trim()
          return value ? [[key, value]] : []
        }),
    )
    const response = await fetch("/api/trial/lead", {
      body: JSON.stringify({
        attribution: leadAttribution,
        email,
        emailVerificationToken: verificationToken,
        firstName,
        marketingConsent,
        useCase,
      }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    })
    const result = await response.json() as LeadCaptureResponse
    if (!response.ok) throw new Error(result.message ?? "We could not save your checkout progress.")
  }

  async function handleVerificationSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("submitting")
    setMessage("")

    const response = await fetch("/api/trial/email-verification", {
      body: JSON.stringify({ action: "verify", code: verificationCode, email }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    })
    const result = await response.json() as EmailVerificationResponse
    if (!response.ok || !result.verificationToken) {
      setStatus("error")
      setMessage(result.message ?? "That verification code could not be confirmed.")
      return
    }

    try {
      await captureVerifiedLead(result.verificationToken)
    } catch (error) {
      setStatus("error")
      setMessage(error instanceof Error ? error.message : "We could not save your checkout progress.")
      return
    }

    setEmailVerificationToken(result.verificationToken)
    trackConversionEvent("LEAD_CAPTURE", { useCase })
    trackRedditConversionEvent("Lead")
    trackMetaConversionEvent("Lead")
    setStatus("idle")
    setRegistrationStep("details")
    window.scrollTo({ behavior: "smooth", top: 0 })
  }

  async function resendVerificationCode() {
    setStatus("submitting")
    setMessage("")
    const response = await fetch("/api/trial/email-verification", {
      body: JSON.stringify({ action: "send", email }),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    })
    const result = await response.json() as EmailVerificationResponse
    setStatus(response.ok ? "idle" : "error")
    setMessage(response.ok ? "A new verification code was sent." : result.message ?? "We could not resend the code.")
  }

  useEffect(() => {
    const code = couponCode.trim()
    if (!code) return

    const controller = new AbortController()
    const timeout = window.setTimeout(async () => {
      setCouponPreviewStatus("checking")
      setCouponPreviewMessage("")

      try {
        const response = await fetch("/api/coupons/preview", {
          body: JSON.stringify({ code, email }),
          headers: { "Content-Type": "application/json" },
          method: "POST",
          signal: controller.signal,
        })
        const result = await response.json() as CouponPreview & { message?: string }
        if (!response.ok) {
          setCouponPreview(null)
          setCouponPreviewMessage(result.message ?? "This code could not be verified.")
          setCouponPreviewStatus("invalid")
          return
        }

        setCouponPreview(result)
        setCouponPreviewMessage("")
        setCouponPreviewStatus("valid")
        setSelectedPlan(result.planSlug)
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return
        setCouponPreview(null)
        setCouponPreviewMessage("This code could not be checked right now. Please try again.")
        setCouponPreviewStatus("invalid")
      }
    }, 450)

    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [couponCode, email])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("submitting")
    setMessage("")

    const formData = new FormData(event.currentTarget)
    const payload = {
      email,
      emailVerificationToken,
      firstName,
      lastName: String(formData.get("lastName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      planSlug: selectedPlan,
      billingCycle,
      couponCode: String(formData.get("couponCode") ?? ""),
      referralCode: String(formData.get("referralCode") ?? ""),
      storageRequested: String(formData.get("storageRequested") ?? ""),
      studioName: String(formData.get("studioName") ?? ""),
      acceptableUseAccepted: formData.get("acceptableUse") === "on",
      subscriberLicenseAccepted: formData.get("subscriberLicenseAccepted") === "on",
      termsAccepted: formData.get("termsAccepted") === "on",
      website: String(formData.get("website") ?? ""),
      marketingConsent,
      ...attribution,
    }

    trackConversionEvent("CHECKOUT_START", {
      couponCode: payload.couponCode,
      planSlug: payload.planSlug,
      billingCycle,
    })

    const response = await fetch("/api/trial/register", {
      body: JSON.stringify(payload),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    })

    const result = await response.json() as RegistrationResponse

    if (!response.ok) {
      setStatus("error")
      setMessage(result.message ?? "Could not create the trial registration.")
      return
    }

    if (result.checkoutUrl) {
      window.setTimeout(() => {
        window.location.href = result.checkoutUrl as string
      }, 150)
      return
    }

    if (result.loginEmailSent) {
      window.location.href = `/login?sent=1&email=${encodeURIComponent(payload.email)}`
      return
    }

    trackRedditConversionEvent("SignUp")
    trackMetaConversionEvent("CompleteRegistration")
    setStatus("ready")
    setMessage(result.message ?? "Trial registered. Stripe still needs to be configured.")
  }

  return (
    <main className="min-h-screen bg-[linear-gradient(115deg,#edf8f4_0%,#fff8f3_52%,#f4f1fa_100%)] px-5 py-8 text-[#1d1d1b] md:px-10">
      <RedditConversionEvent dedupeKey="registration-page" eventName="ViewContent" />
      <MetaConversionEvent dedupeKey="registration-page" eventName="ViewContent" />
      <div className="mx-auto max-w-6xl">
        <Link className="inline-flex items-center gap-3" href="/">
          <span className="flex size-10 items-center justify-center rounded-md bg-[#d8a84f] text-black">
            <Camera className="size-5" />
          </span>
          <span className="font-semibold">PhotoView.io</span>
        </Link>

        <div className="mt-10 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <section>
            <p className="text-sm uppercase tracking-[0.22em] text-[#d8a84f]">14-day free trial</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-6xl">
              Give your best photography a beautiful home.
            </h1>
            <p className="mt-5 text-base leading-8 text-[#5f574c]">
              PhotoView.io is built for serious photographers who want to store, curate, display, and share their favorite work without turning a photo hobby or passion project into complicated business software.
            </p>
            <div className="mt-7 hidden gap-4 text-sm text-[#5f574c] md:grid md:grid-cols-3 lg:grid-cols-1">
              {[
                {
                  icon: Image,
                  title: "Curate your best work",
                  copy: "Choose covers, order images, hide weaker photos, and build portfolios that feel intentional.",
                },
                {
                  icon: Smartphone,
                  title: "Display beautifully",
                  copy: "Swipe-friendly mobile viewing and cinematic desktop layouts keep the photograph first.",
                },
                {
                  icon: Sparkles,
                  title: "Share anywhere",
                  copy: "Send polished links, embed portfolios on your existing site, or publish from phone and Lightroom.",
                },
              ].map(({ copy, icon: Icon, title }) => (
                <div className="rounded-md border border-[#ded6c9] bg-white p-4 shadow-sm" key={title}>
                  <Icon className="size-5 text-[#d8a84f]" />
                  <h2 className="mt-3 font-semibold text-[#1d1d1b]">{title}</h2>
                  <p className="mt-2 leading-6 text-[#6b6257]">{copy}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 hidden rounded-md border border-[#ded6c9] bg-white p-5 shadow-sm md:block">
              <ShieldCheck className="size-5 text-[#d8a84f]" />
              <p className="mt-3 text-sm leading-7 text-[#5f574c]">
                Try it free for 14 days. Choose monthly for flexibility or annual to get two months free compared with paying month to month.
              </p>
            </div>
          </section>

          <form
            className="rounded-md border border-[#ded6c9] bg-white p-5 shadow-sm"
            onSubmit={registrationStep === "contact"
              ? handleContactSubmit
              : registrationStep === "verify"
                ? handleVerificationSubmit
                : handleSubmit}
          >
            <input name="referralCode" type="hidden" value={referralCode} />
            <div className="mb-5">
              <div aria-label="Registration progress" className="mb-4 grid grid-cols-3 gap-2 text-xs font-semibold">
                <span className={`rounded-full px-3 py-2 text-center ${registrationStep === "contact" ? "bg-[#1a211b] text-white" : "bg-[#eef8f1] text-[#1d4b2d]"}`}>1 · Email</span>
                <span className={`rounded-full px-3 py-2 text-center ${registrationStep === "verify" ? "bg-[#1a211b] text-white" : registrationStep === "details" ? "bg-[#eef8f1] text-[#1d4b2d]" : "bg-[#f2eee7] text-[#756c60]"}`}>2 · Verify</span>
                <span className={`rounded-full px-3 py-2 text-center ${registrationStep === "details" ? "bg-[#1a211b] text-white" : "bg-[#f2eee7] text-[#756c60]"}`}>3 · Plan</span>
              </div>
              <p className="text-sm uppercase tracking-[0.2em] text-[#d8a84f]">{invitationEmail ? "Private invitation" : registrationStep === "contact" ? "Start securely" : registrationStep === "verify" ? "Check your inbox" : "Secure trial checkout"}</p>
              <h2 className="mt-2 text-2xl font-semibold">
                {invitationEmail && registrationStep !== "verify" ? "Activate your PhotoView.io invitation" : registrationStep === "contact" ? "Where should we send your portfolio setup?" : registrationStep === "verify" ? "Verify your email address" : "Choose your plan and start your trial"}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[#6b6257]">
                {registrationStep === "contact"
                  ? "Tell us a little about what you want to publish. We will verify the address before saving a signup or starting billing."
                  : registrationStep === "verify"
                    ? `Enter the six-digit code sent to ${email}. This prevents registrations with mistyped or unauthorized addresses.`
                    : "Your email is verified. Pick a plan and review everything before continuing to secure payment."}
              </p>
            </div>
            <div className="mb-5 rounded-md border border-[#e0bd69] bg-[#fff8e8] p-4">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#d8a84f]" />
                <div>
                  <p className="text-sm font-semibold text-[#1d1d1b]">{couponCode ? "Your code will be verified before activation." : "No charge today."}</p>
                  <p className="mt-1 text-sm leading-6 text-[#6b6257]">
                    {couponCode
                      ? "A valid free-access or invitation code applies its assigned plan and duration automatically and does not require Stripe checkout."
                      : "A payment method is required to start the 14-day trial, but you will not be charged until the trial ends. Cancel anytime before then and you pay nothing."}
                  </p>
                </div>
              </div>
            </div>
            {registrationStep === "contact" ? (
              <div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2 text-sm font-medium">
                    First name
                    <input
                      autoComplete="given-name"
                      className="h-11 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 font-normal outline-none focus:border-[#d8a84f]"
                      onChange={(event) => setFirstName(event.target.value)}
                      required
                      value={firstName}
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium">
                    Email
                    <input
                      autoComplete="email"
                      className="h-11 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 font-normal outline-none focus:border-[#d8a84f]"
                      onChange={(event) => setEmail(event.target.value)}
                      readOnly={Boolean(invitationEmail)}
                      required
                      type="email"
                      value={email}
                    />
                  </label>
                </div>
                <fieldset className="mt-5">
                  <legend className="text-sm font-semibold">What do you want PhotoView to help you publish?</legend>
                  <div className="mt-3 grid gap-2 sm:grid-cols-3">
                    {[
                      ["personal_portfolio", "A personal portfolio"],
                      ["client_work", "Client work"],
                      ["lightroom_publishing", "From Lightroom"],
                    ].map(([value, label]) => (
                      <button
                        aria-pressed={useCase === value}
                        className={`min-h-12 rounded-md border px-3 py-2 text-sm font-semibold ${useCase === value ? "border-[#d8a84f] bg-[#fff8e8]" : "border-[#d7cec0] bg-[#fbfaf7]"}`}
                        key={value}
                        onClick={() => setUseCase(value as typeof useCase)}
                        type="button"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label className="mt-5 flex items-start gap-3 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4 text-sm leading-6 text-[#5f574c]">
                  <input
                    checked={marketingConsent}
                    className="mt-1 size-4 shrink-0 accent-[#d8a84f]"
                    onChange={(event) => setMarketingConsent(event.target.checked)}
                    type="checkbox"
                  />
                  <span>
                    Email me a secure link to resume checkout plus a short series of PhotoView portfolio tips and reminders. I can unsubscribe anytime.
                  </span>
                </label>
                <p className="mt-3 text-xs leading-5 text-[#756c60]">
                  We save your name, email, selection, and campaign source so you can continue. Read our <Link className="font-semibold underline" href="/privacy" target="_blank">Privacy Policy</Link>.
                </p>
                <button
                  className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#1a211b] px-4 text-sm font-semibold text-white disabled:opacity-55"
                  disabled={status === "submitting"}
                  type="submit"
                >
                  {status === "submitting" ? "Sending code..." : "Verify my email"}
                  <ArrowRight className="size-4" />
                </button>
                {message ? (
                  <p aria-live="assertive" className="mt-4 rounded-md border border-red-500/35 bg-red-50 p-3 text-sm leading-6 text-red-800" role="alert">
                    {message}
                  </p>
                ) : null}
              </div>
            ) : registrationStep === "verify" ? (
              <div>
                <section className="rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-5">
                  <label className="grid gap-2 text-sm font-medium" htmlFor="verificationCode">
                    Six-digit verification code
                    <input
                      autoComplete="one-time-code"
                      className="h-14 rounded-md border border-[#d7cec0] bg-white px-4 text-center text-2xl font-semibold tracking-[0.28em] outline-none focus:border-[#d8a84f]"
                      id="verificationCode"
                      inputMode="numeric"
                      maxLength={6}
                      onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                      pattern="[0-9]{6}"
                      required
                      value={verificationCode}
                    />
                  </label>
                  <button
                    className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#1a211b] px-4 text-sm font-semibold text-white disabled:opacity-55"
                    disabled={status === "submitting" || verificationCode.length !== 6}
                    type="submit"
                  >
                    {status === "submitting" ? "Checking code..." : "Confirm and continue"}
                    <ArrowRight className="size-4" />
                  </button>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                    {!invitationEmail ? (
                      <button
                        className="font-semibold underline decoration-[#d8a84f] underline-offset-4"
                        onClick={() => {
                          setEmailVerificationToken("")
                          setVerificationCode("")
                          setMessage("")
                          setRegistrationStep("contact")
                        }}
                        type="button"
                      >
                        Change email
                      </button>
                    ) : <span />}
                    <button
                      className="font-semibold underline decoration-[#d8a84f] underline-offset-4 disabled:opacity-55"
                      disabled={status === "submitting"}
                      onClick={() => void resendVerificationCode()}
                      type="button"
                    >
                      Send a new code
                    </button>
                  </div>
                </section>
                {message ? (
                  <p aria-live={status === "error" ? "assertive" : "polite"} className={`mt-4 rounded-md border p-3 text-sm leading-6 ${status === "error" ? "border-red-500/35 bg-red-50 text-red-800" : "border-[#9cc9ac] bg-[#eef8f1] text-[#1d4b2d]"}`} role={status === "error" ? "alert" : "status"}>
                    {message}
                  </p>
                ) : null}
              </div>
            ) : (
              <>
            <section className="mb-5 flex flex-col gap-3 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold">{firstName || "Your details"}</p>
                <p className="mt-1 text-sm text-[#6b6257]">{email}</p>
              </div>
              {!invitationEmail ? (
                <button className="text-left text-sm font-semibold underline decoration-[#d8a84f] underline-offset-4" onClick={() => {
                  setEmailVerificationToken("")
                  setVerificationCode("")
                  setRegistrationStep("contact")
                }} type="button">
                  Change
                </button>
              ) : null}
            </section>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="grid gap-2 text-sm font-medium">
                Last name
                <input className="h-11 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 font-normal outline-none focus:border-[#d8a84f]" name="lastName" required />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Phone <span className="font-normal text-[#8a8072]">(optional)</span>
                <input className="h-11 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 font-normal outline-none focus:border-[#d8a84f]" name="phone" type="tel" />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Photographer or portfolio name
                <input className="h-11 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 font-normal outline-none focus:border-[#d8a84f]" name="studioName" />
              </label>
              <label className="grid gap-2 text-sm font-medium">
                Website
                <input className="h-11 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 font-normal outline-none focus:border-[#d8a84f]" name="website" placeholder="https://example.com" type="url" />
              </label>
            </div>

            <div className="mt-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold">Choose your plan</p>
                  <p className="mt-1 text-xs text-[#7b7164]">
                    {billingCycle === "monthly" ? "Monthly billing offers the most flexibility." : "Annual pricing includes two months free."}
                  </p>
                </div>
                <div className="grid grid-cols-2 rounded-md border border-[#d7cec0] bg-[#f2eee7] p-1 text-sm">
                  {[
                    ["monthly", "Monthly"],
                    ["annual", "Annual"],
                  ].map(([value, label]) => (
                    <button
                      aria-pressed={billingCycle === value}
                      className={`rounded px-3 py-2 font-semibold transition ${
                        billingCycle === value ? "bg-[#1a211b] text-white" : "text-[#6b6257] hover:text-[#1d1d1b]"
                      }`}
                      key={value}
                      onClick={() => setBillingCycle(value as "monthly" | "annual")}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {subscriberPlans.map((plan) => (
                  <button
                    aria-pressed={selectedPlan === plan.slug}
                    className={`rounded-md border p-4 text-left transition ${
                      selectedPlan === plan.slug
                        ? "border-[#d8a84f] bg-[#fff8e8] text-black"
                        : "border-[#d7cec0] bg-[#fbfaf7] text-[#1d1d1b] hover:bg-[#f2eee7]"
                    }`}
                    key={plan.slug}
                    onClick={() => setSelectedPlan(plan.slug)}
                    type="button"
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="text-sm font-semibold">{plan.name}</span>
                      {selectedPlan === plan.slug ? <Check className="size-4" /> : null}
                    </span>
                    <span className="mt-3 block text-2xl font-semibold">
                      {billingCycle === "monthly" ? formatMonthlyPlanPrice(plan) : formatPlanPrice(plan)}
                    </span>
                    <span className={`mt-1 block text-xs ${selectedPlan === plan.slug ? "text-black/62" : "text-[#6b6257]"}`}>
                      {formatPlanStorage(plan.storageLimitBytes)} portfolio storage
                    </span>
                    <span className={`mt-2 block text-xs ${selectedPlan === plan.slug ? "text-black/55" : "text-[#8a8072]"}`}>
                      {billingCycle === "annual"
                        ? "Includes two months free compared with monthly"
                        : `Annual option: ${formatPlanPrice(plan)}`}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <section className="mt-5 rounded-md border border-[#e0bd69] bg-[#fff8e8] p-4">
              <label className="grid gap-2 text-sm font-medium" htmlFor="couponCode">
                <span className="text-base font-semibold text-[#1d1d1b]">Got a Coupon Code?</span>
                <span className="text-sm font-normal leading-6 text-[#6b6257]">
                  Enter it here before checkout. If your code includes free access, we will apply it automatically before sending you to payment.
                </span>
                <input
                  className="h-11 rounded-md border border-[#d7cec0] bg-white px-3 font-normal uppercase outline-none focus:border-[#d8a84f]"
                  id="couponCode"
                  name="couponCode"
                  onChange={(event) => {
                    const nextCode = event.target.value.toUpperCase()
                    setCouponCode(nextCode)
                    setCouponPreview(null)
                    setCouponPreviewMessage("")
                    setCouponPreviewStatus(nextCode.trim() ? "checking" : "idle")
                  }}
                  placeholder="ENTER CODE"
                  readOnly={Boolean(invitationEmail)}
                  value={couponCode}
                />
                {couponPreviewStatus === "checking" ? (
                  <span className="text-sm font-normal text-[#6b6257]" role="status">Checking code...</span>
                ) : null}
                {couponPreviewStatus === "valid" && couponPreview ? (
                  <span className="rounded-md border border-[#9cc9ac] bg-[#eef8f1] p-3 text-sm font-normal leading-6 text-[#1d4b2d]" role="status">
                    <strong className="block text-base">{couponPreview.planName} plan enabled</strong>
                    Includes {couponPreview.storage} of storage and {couponPreview.freeDays} days of access with this code.
                  </span>
                ) : null}
                {couponPreviewStatus === "invalid" && couponPreviewMessage ? (
                  <span className="rounded-md border border-[#dfbd75] bg-[#fff4d9] p-3 text-sm font-normal leading-6 text-[#76521d]" role="alert">
                    {couponPreviewMessage}
                  </span>
                ) : null}
              </label>
            </section>

            {referralCode ? (
              <section className="mt-4 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4">
                <p className="text-sm font-semibold text-[#1d1d1b]">Referral invite applied</p>
                <p className="mt-1 text-sm leading-6 text-[#6b6257]">
                  This signup is connected to referral code <span className="font-semibold uppercase text-[#735223]">{referralCode}</span>. If this trial converts to a paid account, the referring subscriber receives a one-time permanent 1 GB storage bonus.
                </p>
              </section>
            ) : null}

            <label className="mt-5 grid gap-2 text-sm font-medium">
              Storage needs or question <span className="font-normal text-[#8a8072]">(optional)</span>
              <textarea
                className="min-h-20 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-3 font-normal outline-none focus:border-[#d8a84f]"
                name="storageRequested"
                placeholder={`Tell us if you expect to need more than ${CUSTOM_STORAGE_THRESHOLD_GB} GB/year or have a storage question.`}
              />
              <span className="text-xs font-normal leading-5 text-[#8a8072]">
                This note is saved with your name and email so the PhotoView.io team can reply directly.
              </span>
            </label>

            <p className="mt-5 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4 text-sm leading-6 text-[#6b6257]">
              We will send essential account, billing, security, setup, and trial education emails to the address above.
            </p>

            <label className="mt-4 flex items-start gap-3 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4 text-sm leading-6 text-[#5f574c]">
              <input className="mt-1 size-4 shrink-0 accent-[#d8a84f]" name="termsAccepted" required type="checkbox" />
              <span>
                I agree to the PhotoView.io <Link className="font-semibold text-[#1d2b22] underline decoration-[#d8a84f] underline-offset-4" href="/terms" rel="noreferrer" target="_blank">Terms and Conditions</Link> and <Link className="font-semibold text-[#1d2b22] underline decoration-[#d8a84f] underline-offset-4" href="/privacy" rel="noreferrer" target="_blank">Privacy Policy</Link>. {couponCode ? "I understand that the plan and access period assigned to a valid code replace the standard checkout terms shown on this page." : "I understand that a payment method is required and billing begins after the 14-day trial unless I cancel first."}
              </span>
            </label>

            <section className="mt-4 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4 text-[#5f574c]">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[#1d1d1b]">Subscriber License Agreement</h3>
                  <p className="mt-1 text-xs leading-5 text-[#8a8072]">
                    Effective {SUBSCRIBER_LICENSE_EFFECTIVE_DATE} · Version {SUBSCRIBER_LICENSE_VERSION}
                  </p>
                </div>
                <Link className="text-xs font-semibold text-[#1d2b22] underline decoration-[#d8a84f] underline-offset-4" href={SUBSCRIBER_LICENSE_PATH} rel="noreferrer" target="_blank">
                  Open printable copy
                </Link>
              </div>
              <div aria-label="Subscriber License Agreement text" className="mt-4 max-h-72 space-y-4 overflow-y-auto rounded border border-[#ded6c9] bg-white p-4 text-sm leading-6" tabIndex={0}>
                {SUBSCRIBER_LICENSE_SECTIONS.map((section) => (
                  <div key={section.title}>
                    <h4 className="font-semibold text-[#1d1d1b]">{section.title}</h4>
                    <p className="mt-1">{section.body}</p>
                  </div>
                ))}
              </div>
            </section>

            <label className="mt-3 flex items-start gap-3 rounded-md border-2 border-[#d8a84f] bg-[#fff8e8] p-4 text-sm leading-6 text-[#3e3426]">
              <input className="mt-1 size-4 shrink-0 accent-[#d8a84f]" name="subscriberLicenseAccepted" required type="checkbox" />
              <span>
                <strong>I agree to the PhotoView.io Subscriber License Agreement shown above.</strong> By checking this box and submitting the form, I intend to electronically sign that agreement.
              </span>
            </label>

            <label className="mt-4 flex items-start gap-3 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4 text-sm leading-6 text-[#5f574c]">
              <input className="mt-1 size-4 shrink-0 accent-[#d8a84f]" name="acceptableUse" required type="checkbox" />
              <span>
                I understand that PhotoView.io is for professional portfolio and photography presentation use, and may not be used to host, stage, or distribute explicit adult content. Violations may result in immediate account closure.
              </span>
            </label>

            <div className="mt-5 rounded-md border border-[#d8a84f] bg-[#fff8e8] p-4 text-sm text-[#3e3426]">
              <p className="font-semibold">Your selection</p>
              <p className="mt-1 leading-6">
                {couponCode
                  ? "Your code will determine the plan and access duration. Valid free-access and one-time invitation codes skip payment checkout."
                  : <>{selectedPlanDetails.name} with {formatPlanStorage(selectedPlanDetails.storageLimitBytes)} storage at{" "}
                      {billingCycle === "monthly" ? formatMonthlyPlanPrice(selectedPlanDetails) : formatPlanPrice(selectedPlanDetails)}.
                      Your first charge occurs after the 14-day trial unless you cancel first.</>}
              </p>
            </div>

            <button
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#1a211b] px-4 text-sm font-semibold text-white disabled:opacity-55"
              disabled={status === "submitting"}
              type="submit"
            >
              {status === "submitting" ? "Creating access..." : couponCode ? "Activate my invitation" : "Start my free 14-day trial"}
              <ArrowRight className="size-4" />
            </button>

            {message && (
              <p aria-live={status === "error" ? "assertive" : "polite"} className={`mt-4 rounded-md border p-3 text-sm leading-6 ${
                status === "error" ? "border-red-500/35 bg-red-50 text-red-800" : "border-[#d8a84f]/40 bg-[#fff8e8] text-[#735223]"
              }`} role={status === "error" ? "alert" : "status"}>
                {message}
              </p>
            )}
              </>
            )}
          </form>
        </div>
      </div>
    </main>
  )
}
