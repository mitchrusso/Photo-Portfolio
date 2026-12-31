"use client"

import { ArrowRight, Camera, Check, Mail, ShieldCheck, UserRound } from "lucide-react"
import Link from "next/link"
import { FormEvent, useEffect, useState } from "react"

import { MetaConversionEvent } from "@/components/analytics/meta-conversion-event"
import { RedditConversionEvent } from "@/components/analytics/reddit-conversion-event"
import { getCampaignAttribution, trackConversionEvent } from "@/components/analytics/visitor-analytics"
import { trackRedditConversionEvent } from "@/components/analytics/reddit-pixel"
import { trackMetaConversionEvent } from "@/components/analytics/meta-pixel"
import { TestimonialCarousel } from "@/components/testimonials/testimonial-carousel"
import { subscriberPlans } from "@/lib/plans"

type AccountResponse = { loginEmailSent?: boolean; message?: string }

export default function RegisterPage() {
  const [firstName, setFirstName] = useState("")
  const [email, setEmail] = useState("")
  const [invitationEmail, setInvitationEmail] = useState("")
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle")
  const [message, setMessage] = useState("")
  const [registrationContext, setRegistrationContext] = useState({
    billingCycle: "monthly" as "monthly" | "annual",
    couponCode: "",
    planSlug: subscriberPlans[0].slug,
    referralCode: "",
    utmCampaign: "",
    utmContent: "",
    utmMedium: "",
    utmSource: "",
  })

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const plan = params.get("plan")
    const billing = params.get("billing")
    const invitedEmail = params.get("invite") === "1" ? params.get("email")?.trim().toLowerCase() : ""
    const attribution = getCampaignAttribution()

    queueMicrotask(() => {
      if (invitedEmail) {
        setEmail(invitedEmail)
        setInvitationEmail(invitedEmail)
      }
      setRegistrationContext({
        billingCycle: billing === "annual" ? "annual" : "monthly",
        couponCode: params.get("code")?.trim().toUpperCase() ?? "",
        planSlug: subscriberPlans.some((candidate) => candidate.slug === plan)
          ? plan as typeof subscriberPlans[number]["slug"]
          : subscriberPlans[0].slug,
        referralCode: params.get("ref")?.trim().toLowerCase() ?? "",
        utmCampaign: params.get("utm_campaign")?.trim() ?? attribution.utmCampaign,
        utmContent: params.get("utm_content")?.trim() ?? attribution.utmContent,
        utmMedium: params.get("utm_medium")?.trim() ?? attribution.utmMedium,
        utmSource: params.get("utm_source")?.trim() ?? attribution.utmSource,
      })
    })
  }, [])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("submitting")
    setMessage("")

    const normalizedEmail = email.trim().toLowerCase()
    try {
      const response = await fetch("/api/trial/account", {
        body: JSON.stringify({ email: normalizedEmail, firstName: firstName.trim(), ...registrationContext }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      })
      const result = await response.json().catch(() => null) as AccountResponse | null
      if (!response.ok) {
        setStatus("error")
        setMessage(result?.message ?? "We could not create the account. Please try again.")
        return
      }

      trackConversionEvent("LEAD_CAPTURE", { source: "short_registration" })
      trackRedditConversionEvent("Lead")
      trackMetaConversionEvent("Lead")
      window.location.replace(`/login?sent=1&email=${encodeURIComponent(normalizedEmail)}`)
    } catch {
      setStatus("error")
      setMessage("PhotoView could not create the account right now. Please try again.")
    }
  }

  return (
    <main className="min-h-screen overflow-x-hidden bg-[linear-gradient(115deg,#edf8f4_0%,#fff8f3_52%,#f4f1fa_100%)] px-5 py-8 text-[#1d1d1b] md:px-10">
      <RedditConversionEvent dedupeKey="registration-page" eventName="ViewContent" />
      <MetaConversionEvent dedupeKey="registration-page" eventName="ViewContent" />
      <div className="mx-auto max-w-5xl">
        <Link className="inline-flex items-center gap-3" href="/">
          <span className="flex size-10 items-center justify-center rounded-md bg-[#d8a84f] text-black"><Camera className="size-5" /></span>
          <span className="font-semibold">PhotoView.io</span>
        </Link>

        <div className="mt-6 rounded-md border border-[#ded8cc] bg-white/80 p-4 text-sm leading-6">
          <strong>Returning to PhotoView?</strong>{" "}
          <Link className="font-semibold underline" href="/login?next=%2Faccount">Sign in with the email you used for your trial</Link>{" "}
          to review your plan and return to your existing account.
        </div>

        <div className="mt-10 grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.82fr)] lg:items-start">
          <section className="min-w-0 pt-4">
            <p className="text-sm uppercase tracking-[0.22em] text-[#b67b14]">14-day free trial</p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-6xl">Create your account. Build your portfolio next.</h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-[#625b52]">
              Start with only your first name and email. We will send a secure one-time link that opens the rest of setup in your dashboard—no password to remember.
            </p>
            <div className="mt-5 max-w-xl rounded-md border border-[#ded8cc] bg-[#fbfaf7]/80 p-5 text-sm leading-7 text-[#625b52]">
              <h2 className="text-lg font-semibold text-[#1d1d1b]">What happens next</h2>
              <ol className="mt-2 grid gap-2">
                <li><span className="font-semibold text-[#1d1d1b]">1. Open your secure link.</span> We email it after you create your account.</li>
                <li><span className="font-semibold text-[#1d1d1b]">2. Activate your trial.</span> Review your plan, billing, and agreements, then add a payment method. Billing begins after the 14-day trial unless you cancel first.</li>
                <li><span className="font-semibold text-[#1d1d1b]">3. Bring in your finished work.</span> Import from Lightroom Classic, Adobe Bridge, your phone, SmugMug, Smart Folders, or direct upload. Choose a design and publish when you are ready.</li>
              </ol>
            </div>
            <div className="mt-5 max-w-xl rounded-md border border-[#ded8cc] bg-white/70 p-5 text-sm leading-7 text-[#625b52]">
              <h2 className="text-lg font-semibold text-[#1d1d1b]">Your work stays yours</h2>
              <p className="mt-2">
                You retain ownership of the photographs, videos, text, and other materials you upload. PhotoView processes your content only as needed to provide the services and features you choose. You control what is public, private, password-protected, or hidden.
              </p>
              <p className="mt-3">
                PhotoView does not use subscriber photographs, videos, captions, portfolio content, or private account data to train PhotoView or third-party AI models.
              </p>
              <p className="mt-3">
                If access ends, public portfolios and sharing links are disabled. Your files remain private for 7 days so you can reactivate or request deletion. After that, they are queued for deletion from active storage.
              </p>
              <nav aria-label="Learn more about how PhotoView protects your work" className="mt-3">
                <span className="font-semibold text-[#1d1d1b]">Learn more:</span>{" "}
                <Link className="font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/privacy#data-retention-security">Privacy &amp; Security</Link>
                <span aria-hidden="true"> · </span>
                <Link className="font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/terms#content-ownership">Content Ownership</Link>
                <span aria-hidden="true"> · </span>
                <Link className="font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/ai-training-policy">AI Training</Link>
                <span aria-hidden="true"> · </span>
                <Link className="font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/terms#file-retention">Retention &amp; Deletion</Link>
              </nav>
            </div>
            <div className="mt-7 grid gap-3 text-sm text-[#4f4a42] sm:grid-cols-2">
              {["No charge today", "Payment starts after the trial", "Cancel before day 14 and pay nothing", "Your work stays private until you publish"].map((item) => (
                <span className="flex items-center gap-2" key={item}><Check className="size-4 text-[#9a6610]" />{item}</span>
              ))}
            </div>
          </section>

          <div className="grid min-w-0 gap-3">
            <div className="min-h-12 min-w-0">
              <TestimonialCarousel limit={1} presentation="inline" startIndex={2} />
            </div>
            <form className="min-w-0 rounded-md border border-[#d9d0c4] bg-white p-6 shadow-[0_22px_60px_rgba(62,55,46,0.12)] md:p-8" onSubmit={submit}>
            <p className="text-sm uppercase tracking-[0.2em] text-[#b67b14]">Step 1 of 2</p>
            <h2 className="mt-2 text-2xl font-semibold">Create your secure account</h2>
            <p className="mt-2 text-sm leading-6 text-[#6b6257]">We will email a secure setup link. Your plan, billing, and agreements come next.</p>

            <label className="mt-6 grid gap-2 text-sm font-medium" htmlFor="registrationFirstName">
              First name
              <span className="flex h-12 items-center gap-3 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 focus-within:border-[#d8a84f] focus-within:ring-2 focus-within:ring-[#d8a84f]/20">
                <UserRound className="size-4 text-[#8a8175]" />
                <input autoComplete="given-name" className="h-full min-w-0 flex-1 bg-transparent font-normal outline-none" id="registrationFirstName" maxLength={80} onChange={(event) => setFirstName(event.target.value)} placeholder="Your first name" required value={firstName} />
              </span>
            </label>

            <label className="mt-4 grid gap-2 text-sm font-medium" htmlFor="registrationEmail">
              Email
              <span className="flex h-12 items-center gap-3 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 focus-within:border-[#d8a84f] focus-within:ring-2 focus-within:ring-[#d8a84f]/20">
                <Mail className="size-4 text-[#8a8175]" />
                <input autoComplete="email" className="h-full min-w-0 flex-1 bg-transparent font-normal outline-none" id="registrationEmail" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" readOnly={Boolean(invitationEmail)} required type="email" value={email} />
              </span>
            </label>

            <div className="mt-5 flex items-start gap-3 rounded-md border border-[#e0bd69] bg-[#fff8e8] p-4">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#b67b14]" />
              <p className="text-sm leading-6 text-[#5f574c]"><strong className="font-semibold text-[#1d1d1b]">No charge today.</strong> A payment method is required in step 2 to activate the 14-day trial. Billing begins after the trial unless you cancel first.</p>
            </div>

            <button className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#1a211b] px-4 text-sm font-semibold text-white disabled:cursor-wait disabled:opacity-55" disabled={status === "submitting"} type="submit">
              {status === "submitting" ? "Sending secure link…" : "Email my secure setup link"}<ArrowRight className="size-4" />
            </button>

            {message ? <p className="mt-4 rounded-md border border-red-500/35 bg-red-50 p-3 text-sm leading-6 text-red-800" role="alert">{message}</p> : null}

            <p className="mt-5 text-center text-xs leading-5 text-[#756c60]">By continuing, you acknowledge our <Link className="font-semibold underline" href="/privacy" target="_blank">Privacy Policy</Link>. Terms and the Subscriber License are reviewed before trial activation.</p>
            <p className="mt-4 text-center text-sm text-[#6b6257]">Already have an account? <Link className="font-semibold text-[#1d2b22] underline decoration-[#d8a84f] underline-offset-4" href="/login">Sign in</Link></p>
            </form>
          </div>
        </div>
      </div>
    </main>
  )
}
