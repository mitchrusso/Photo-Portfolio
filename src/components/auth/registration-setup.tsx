"use client"

import { ArrowRight, Camera, Check, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useEffect, useState } from "react"

import { trackMetaConversionEvent } from "@/components/analytics/meta-pixel"
import { trackRedditConversionEvent } from "@/components/analytics/reddit-pixel"
import { trackConversionEvent } from "@/components/analytics/visitor-analytics"
import { trackHeyCatchProductEvent } from "@/lib/heycatch-product-events"
import {
  CUSTOM_STORAGE_THRESHOLD_GB,
  formatMonthlyPlanPrice,
  formatPlanPrice,
  formatPlanStorage,
  subscriberPlans,
} from "@/lib/plans"
import {
  SUBSCRIBER_LICENSE_EFFECTIVE_DATE,
  SUBSCRIBER_LICENSE_PATH,
  SUBSCRIBER_LICENSE_SECTIONS,
  SUBSCRIBER_LICENSE_VERSION,
} from "@/lib/subscriber-license"
import { safeStripeCheckoutUrl } from "@/lib/stripe-checkout-url"

export type RegistrationContext = {
  billingCycle?: "monthly" | "annual"
  couponCode?: string
  firstName?: string
  planSlug?: string
  referralCode?: string
  utmCampaign?: string
  utmContent?: string
  utmMedium?: string
  utmSource?: string
}

type RegistrationSetupProps = {
  email: string
  initialContext: RegistrationContext
}

type ApiResponse = {
  checkoutUrl?: string | null
  loginEmailSent?: boolean
  message?: string
}

type CouponPreview = {
  freeDays: number
  planName: string
  planSlug: typeof subscriberPlans[number]["slug"]
  storage: string
  waiveArchiveProvisioningFee: boolean
}

export function RegistrationSetup({ email, initialContext }: RegistrationSetupProps) {
  const router = useRouter()
  const validPlan = subscriberPlans.find((plan) => plan.slug === initialContext.planSlug) ?? subscriberPlans[0]
  const [firstName, setFirstName] = useState(initialContext.firstName ?? "")
  const [lastName, setLastName] = useState("")
  const [selectedPlan, setSelectedPlan] = useState(validPlan.slug)
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">(initialContext.billingCycle === "annual" ? "annual" : "monthly")
  const [couponCode, setCouponCode] = useState(initialContext.couponCode ?? "")
  const [marketingConsent, setMarketingConsent] = useState(false)
  const [couponPreview, setCouponPreview] = useState<CouponPreview | null>(null)
  const [couponMessage, setCouponMessage] = useState("")
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle")
  const [message, setMessage] = useState("")

  useEffect(() => {
    const code = couponCode.trim()
    if (!code) return
    const controller = new AbortController()
    const timeout = window.setTimeout(() => {
      void fetch("/api/coupons/preview", {
        body: JSON.stringify({ code, email }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
        signal: controller.signal,
      })
        .then(async (response) => {
          const result = await response.json() as CouponPreview & { message?: string }
          if (!response.ok) throw new Error(result.message ?? "This code is not available for this account.")
          setCouponPreview(result)
          setCouponMessage("")
          setSelectedPlan(result.planSlug)
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return
          setCouponPreview(null)
          setCouponMessage(error instanceof Error ? error.message : "This code could not be checked.")
        })
    }, 450)
    return () => {
      window.clearTimeout(timeout)
      controller.abort()
    }
  }, [couponCode, email])

  async function completeSetup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("submitting")
    setMessage("")
    const formData = new FormData(event.currentTarget)
    const payload = {
      acceptableUseAccepted: formData.get("acceptableUse") === "on",
      billingCycle,
      couponCode,
      email,
      emailVerificationToken: "",
      firstName,
      lastName,
      marketingConsent,
      phone: "",
      planSlug: selectedPlan,
      referralCode: initialContext.referralCode ?? "",
      storageRequested: "",
      studioName: "",
      subscriberLicenseAccepted: formData.get("subscriberLicenseAccepted") === "on",
      termsAccepted: formData.get("termsAccepted") === "on",
      utmCampaign: initialContext.utmCampaign ?? "",
      utmContent: initialContext.utmContent ?? "",
      utmMedium: initialContext.utmMedium ?? "",
      utmSource: initialContext.utmSource ?? "",
      website: "",
    }
    trackConversionEvent("CHECKOUT_START", { billingCycle, couponCode, planSlug: selectedPlan })
    const response = await fetch("/api/trial/register", {
      body: JSON.stringify(payload),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    })
    const result = await response.json().catch(() => null) as ApiResponse | null
    if (!response.ok) {
      setStatus("error")
      setMessage(result?.message ?? "Could not start the trial checkout.")
      return
    }
    if (result?.checkoutUrl) {
      const checkoutUrl = safeStripeCheckoutUrl(result.checkoutUrl)
      if (!checkoutUrl) {
        setStatus("error")
        setMessage("PhotoView could not verify the secure Stripe checkout address. Please try again.")
        return
      }
      window.location.assign(checkoutUrl)
      return
    }
    trackRedditConversionEvent("SignUp")
    trackMetaConversionEvent("CompleteRegistration")
    await trackHeyCatchProductEvent("subscription_started", {
      activation_type: couponCode ? "access_code" : "direct",
      billing_cycle: billingCycle,
      plan: selectedPlan,
      subscription_stage: "trial",
    }, "dashboard-registration")
    router.push(result?.loginEmailSent
      ? `/login?sent=1&email=${encodeURIComponent(email)}`
      : "/dashboard")
  }

  const selectedPlanDetails = subscriberPlans.find((plan) => plan.slug === selectedPlan) ?? subscriberPlans[0]

  return (
    <main className="min-h-screen bg-[#f6f3ed] px-5 py-8 text-[#1d1d1b] md:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-[#d8a84f] text-black"><Camera className="size-5" /></span>
          <div><p className="font-semibold">PhotoView.io</p><p className="text-xs text-[#756c60]">Account setup</p></div>
        </div>
        <div className="mt-7 rounded-md border border-[#d9d0c4] bg-white p-6 shadow-[0_18px_55px_rgba(42,48,43,0.10)] md:p-8">
          <div className="flex flex-col gap-4 border-b border-[#e5ded3] pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[#b67b14]">Step 2 of 2</p>
              <h1 className="mt-2 text-3xl font-semibold">Finish setting up PhotoView</h1>
              <p className="mt-2 text-sm leading-6 text-[#6b6257]">Your secure email link verified this address. Choose the plan and review the agreements before the trial begins.</p>
            </div>
            <span className="rounded-full bg-[#eef8f1] px-3 py-2 text-sm font-semibold text-[#1d4b2d]">Signed in as {email}</span>
          </div>

          <form className="mx-auto max-w-3xl py-8" onSubmit={completeSetup}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-2 text-sm font-medium">First name<input autoComplete="given-name" className="h-11 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 font-normal outline-none focus:border-[#d8a84f]" onChange={(event) => setFirstName(event.target.value)} required value={firstName} /></label>
                <label className="grid gap-2 text-sm font-medium">Last name<input autoComplete="family-name" className="h-11 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 font-normal outline-none focus:border-[#d8a84f]" onChange={(event) => setLastName(event.target.value)} required value={lastName} /></label>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div><h2 className="font-semibold">Choose your plan</h2><p className="mt-1 text-xs text-[#7b7164]">{billingCycle === "monthly" ? "Monthly billing offers the most flexibility." : "Annual pricing includes two months free."}</p></div>
                <div className="grid grid-cols-2 rounded-md border border-[#d7cec0] bg-[#f2eee7] p-1 text-sm">
                  {(["monthly", "annual"] as const).map((value) => <button aria-pressed={billingCycle === value} className={`rounded px-3 py-2 font-semibold ${billingCycle === value ? "bg-[#1a211b] text-white" : "text-[#6b6257]"}`} key={value} onClick={() => setBillingCycle(value)} type="button">{value === "monthly" ? "Monthly" : "Annual"}</button>)}
                </div>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {subscriberPlans.map((plan) => <button aria-pressed={selectedPlan === plan.slug} className={`rounded-md border p-4 text-left ${selectedPlan === plan.slug ? "border-[#d8a84f] bg-[#fff8e8]" : "border-[#d7cec0] bg-[#fbfaf7]"}`} key={plan.slug} onClick={() => setSelectedPlan(plan.slug)} type="button"><span className="flex items-center justify-between gap-3 text-sm font-semibold">{plan.name}{selectedPlan === plan.slug ? <Check className="size-4" /> : null}</span><span className="mt-3 block text-2xl font-semibold">{billingCycle === "monthly" ? formatMonthlyPlanPrice(plan) : formatPlanPrice(plan)}</span><span className="mt-1 block text-xs text-[#6b6257]">{formatPlanStorage(plan.storageLimitBytes)} portfolio storage</span></button>)}
              </div>
              <p className="mt-3 text-xs leading-5 text-[#756c60]">Need more than {CUSTOM_STORAGE_THRESHOLD_GB} GB/year? <Link className="font-semibold underline" href="/storage-contact">Tell us what you need</Link>.</p>

              <label className="mt-5 grid gap-2 text-sm font-medium" htmlFor="setupCouponCode">Coupon or invitation code (optional)<input className="h-11 rounded-md border border-[#d7cec0] bg-[#fbfaf7] px-3 font-normal uppercase outline-none focus:border-[#d8a84f]" id="setupCouponCode" onChange={(event) => { setCouponCode(event.target.value.toUpperCase()); setCouponPreview(null); setCouponMessage("") }} placeholder="ENTER CODE" value={couponCode} />
                {couponPreview ? <span className="rounded-md border border-[#9cc9ac] bg-[#eef8f1] p-3 font-normal leading-6 text-[#1d4b2d]" role="status"><strong className="block">{couponPreview.planName} plan enabled</strong>Includes {couponPreview.storage} of storage and {couponPreview.freeDays} days of access.{couponPreview.waiveArchiveProvisioningFee ? " Archive setup is also waived when activation becomes available." : ""}</span> : null}
                {couponMessage ? <span className="rounded-md border border-[#dfbd75] bg-[#fff4d9] p-3 font-normal leading-6 text-[#76521d]" role="alert">{couponMessage}</span> : null}
              </label>

              <label className="mt-5 flex items-start gap-3 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4 text-sm leading-6 text-[#5f574c]"><input className="mt-1 size-4 shrink-0 accent-[#d8a84f]" name="termsAccepted" required type="checkbox" /><span>I agree to the PhotoView.io <Link className="font-semibold underline" href="/terms" target="_blank">Terms and Conditions</Link> and <Link className="font-semibold underline" href="/privacy" target="_blank">Privacy Policy</Link>. {couponCode ? "A valid code replaces the standard checkout terms where stated." : "A payment method is required and billing begins after the 14-day trial unless I cancel first."}</span></label>

              <section className="mt-4 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4 text-[#5f574c]"><div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between"><div><h3 className="font-semibold text-[#1d1d1b]">Subscriber License Agreement</h3><p className="mt-1 text-xs">Effective {SUBSCRIBER_LICENSE_EFFECTIVE_DATE} · Version {SUBSCRIBER_LICENSE_VERSION}</p></div><Link className="text-xs font-semibold underline" href={SUBSCRIBER_LICENSE_PATH} target="_blank">Open printable copy</Link></div><div aria-label="Subscriber License Agreement text" className="mt-4 max-h-60 space-y-4 overflow-y-auto rounded border border-[#ded6c9] bg-white p-4 text-sm leading-6" tabIndex={0}>{SUBSCRIBER_LICENSE_SECTIONS.map((section) => <div key={section.title}><h4 className="font-semibold text-[#1d1d1b]">{section.title}</h4><p className="mt-1">{section.body}</p></div>)}</div></section>
              <label className="mt-3 flex items-start gap-3 rounded-md border-2 border-[#d8a84f] bg-[#fff8e8] p-4 text-sm leading-6 text-[#3e3426]"><input className="mt-1 size-4 shrink-0 accent-[#d8a84f]" name="subscriberLicenseAccepted" required type="checkbox" /><span><strong>I agree to the Subscriber License Agreement shown above.</strong> Checking this box is my electronic signature.</span></label>
              <label className="mt-4 flex items-start gap-3 rounded-md border border-[#d7cec0] bg-[#fbfaf7] p-4 text-sm leading-6 text-[#5f574c]"><input className="mt-1 size-4 shrink-0 accent-[#d8a84f]" name="acceptableUse" required type="checkbox" /><span>I understand that PhotoView.io is for professional portfolio and photography presentation use and may not host or distribute explicit adult content.</span></label>
              <label className="mt-4 flex items-start gap-3 text-sm leading-6 text-[#5f574c]"><input checked={marketingConsent} className="mt-1 size-4 accent-[#d8a84f]" onChange={(event) => setMarketingConsent(event.target.checked)} type="checkbox" /><span>Email me occasional PhotoView product news. Essential account and billing emails are always sent.</span></label>

              <div className="mt-5 flex items-start gap-3 rounded-md border border-[#e0bd69] bg-[#fff8e8] p-4"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#b67b14]" /><p className="text-sm leading-6 text-[#5f574c]"><strong>{selectedPlanDetails.name}</strong> includes {formatPlanStorage(selectedPlanDetails.storageLimitBytes)}. {couponCode ? "The code is checked before activation." : "No charge today; the first charge occurs after the 14-day trial unless you cancel."}</p></div>
              <button className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#1a211b] text-sm font-semibold text-white disabled:opacity-55" disabled={status === "submitting"} type="submit">{status === "submitting" ? "Preparing checkout…" : couponCode ? "Activate invitation" : "Continue to secure checkout"}<ArrowRight className="size-4" /></button>
              {message ? <p className="mt-4 rounded-md border border-red-500/35 bg-red-50 p-3 text-sm text-red-800" role="alert">{message}</p> : null}
          </form>
        </div>
      </div>
    </main>
  )
}
