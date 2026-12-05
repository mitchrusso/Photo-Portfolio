import { Camera, CheckCircle2 } from "lucide-react"
import Link from "next/link"
import { HeyCatchProductEvent } from "@/components/analytics/heycatch-product-event"
import { MetaConversionEvent } from "@/components/analytics/meta-conversion-event"
import { RedditConversionEvent } from "@/components/analytics/reddit-conversion-event"

export default async function RegisterSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const params = await searchParams
  const conversionKey = params.session_id?.trim() || "completed-trial"

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-5 text-white">
      <HeyCatchProductEvent
        actionKey={conversionKey}
        event="subscription_started"
        properties={{ activation_type: "stripe_checkout", subscription_stage: "trial" }}
      />
      <RedditConversionEvent dedupeKey={conversionKey} eventName="SignUp" />
      <MetaConversionEvent dedupeKey={conversionKey} eventName="CompleteRegistration" />
      <div className="w-full max-w-lg rounded-md border border-white/10 bg-[#070707] p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-md bg-[#d8a84f] text-black">
            <Camera className="size-5" />
          </span>
          <div>
            <h1 className="text-xl font-semibold">Checkout complete.</h1>
            <p className="text-sm text-white/55">We are activating your PhotoView.io account</p>
          </div>
        </div>
        <div className="mt-6 rounded-md border border-white/10 bg-white/[0.03] p-4">
          <CheckCircle2 className="size-5 text-[#d8a84f]" />
          <p className="mt-3 text-sm leading-7 text-white/68">
            Your account and 14-day trial are created after PhotoView receives Stripe&apos;s secure confirmation. We are sending a login link to your verified email address now. This normally takes only a few seconds.
          </p>
          <p className="mt-3 text-sm leading-7 text-white/68">
            Thanks for subscribing.
            <br />
            The PhotoView.io team
          </p>
        </div>
        <div className="mt-5">
          <Link className="flex h-12 items-center justify-center rounded-md bg-white text-sm font-semibold text-black hover:bg-white/88" href="/login">
            Open secure login
          </Link>
        </div>
      </div>
    </main>
  )
}
