import type { Metadata } from "next"
import Link from "next/link"
import { PricingPlanGrid } from "@/components/site/pricing-plan-grid"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { ThirdPartyValidationStrip } from "@/components/site/third-party-validation-strip"
import { marketingFaqs, marketingFaqStructuredData } from "@/data/marketing-faqs"
import { CUSTOM_STORAGE_THRESHOLD_GB, formatPlanStorage, subscriberPlans } from "@/lib/plans"
import { ARCHIVE_PLAN_USAGE_SUMMARY, ARCHIVE_PRICING_SUMMARY } from "@/lib/archive-storage"
import { SELECTABLE_WEBSITE_TEMPLATE_IDS } from "@/lib/website-builder-rules"

export const dynamic = "force-dynamic"

const title = "PhotoView.io Pricing: Plans From $39.99 a Year"
const description = "Compare PhotoView storage plans, monthly or annual billing, included website tools, photo and video support, and the complete 14-day trial terms."

export const metadata: Metadata = {
  alternates: { canonical: "/pricing" },
  description,
  openGraph: {
    description,
    images: [{ alt: "PhotoView pricing for photographers", height: 630, url: "/opengraph-image", width: 1200 }],
    siteName: "PhotoView.io",
    title,
    type: "website",
    url: "https://photoview.io/pricing",
  },
  title,
  twitter: { card: "summary_large_image", description, images: ["/opengraph-image"], title },
}

const plans = [
  ...subscriberPlans.map((plan) => ({
    annualPrice: plan.annualPriceCents / 100,
    monthlyPrice: plan.monthlyPriceCents / 100,
    name: plan.name,
    fit: {
      starter: "For a focused first portfolio and website.",
      growth: "For an active photographer with several bodies of work.",
      studio: "For a growing catalog of photographs and video.",
      premier: "For a large, regularly updated portfolio library.",
    }[plan.slug],
    slug: plan.slug,
    storage: formatPlanStorage(plan.storageLimitBytes),
  })),
  { annualPrice: null, fit: "For established archives that need a tailored storage plan.", monthlyPrice: null, name: "Custom", slug: "custom", storage: `More than ${CUSTOM_STORAGE_THRESHOLD_GB} GB` },
]

const pricingStructuredData = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  applicationCategory: "Photography Website Builder",
  name: "PhotoView",
  offers: subscriberPlans.flatMap((plan) => [
    {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      description: `${formatPlanStorage(plan.storageLimitBytes)} storage, billed monthly after a 14-day free trial`,
      name: `${plan.name} monthly`,
      price: (plan.monthlyPriceCents / 100).toFixed(2),
      priceCurrency: "USD",
      url: `https://photoview.io/register?plan=${plan.slug}`,
    },
    {
      "@type": "Offer",
      availability: "https://schema.org/InStock",
      description: `${formatPlanStorage(plan.storageLimitBytes)} storage, billed annually after a 14-day free trial`,
      name: `${plan.name} annual`,
      price: (plan.annualPriceCents / 100).toFixed(2),
      priceCurrency: "USD",
      url: `https://photoview.io/register?plan=${plan.slug}`,
    },
  ]),
  operatingSystem: "All",
  url: "https://photoview.io/pricing",
}

export default async function PricingPage({ searchParams }: { searchParams: Promise<{ billing?: string }> }) {
  const params = await searchParams
  const billingCycle = params.billing === "monthly" ? "monthly" : "annual"
  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#1f211e]">
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(pricingStructuredData).replace(/</g, "\\u003c") }} type="application/ld+json" />
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(marketingFaqStructuredData("https://photoview.io/pricing")).replace(/</g, "\\u003c") }} type="application/ld+json" />
      <SiteHeader />
      <section className="border-b border-[#ded8cc] bg-[linear-gradient(115deg,#edf8f4_0%,#fff8f3_52%,#f4f1fa_100%)] px-6 py-8 text-center sm:py-10 md:px-10 md:py-16">
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Simple portfolio pricing</p>
          <h1 className="mt-3 text-[1.9rem] font-semibold leading-tight sm:mt-4 sm:text-4xl md:text-6xl">Choose your storage. Every creative tool comes with it.</h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-6 text-[#5f594f] sm:mt-5 sm:text-base sm:leading-7 md:text-lg md:leading-8">
            Every plan includes all {SELECTABLE_WEBSITE_TEMPLATE_IDS.length} website designs, custom domains, photo and video portfolios, Lightroom and Smart Folder imports, live embeds, and guided help.
          </p>
          <p className="mt-3 text-sm font-semibold text-[#1d2b22] sm:mt-4 sm:text-base">Payment card required for a standard trial. Nothing is charged until day 14. Cancel before then and pay nothing.</p>
          <Link
            className="mt-4 inline-flex h-12 items-center justify-center rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white hover:bg-[#26382d] sm:mt-6"
            data-analytics-event="SIGNUP_CLICK"
            data-analytics-label="Pricing hero start free trial"
            href="/register"
          >
            Start your free trial
          </Link>
        </div>
      </section>

      <section className="px-6 py-16 md:px-10">
        <div className="mx-auto max-w-7xl">
          <PricingPlanGrid billingCycle={billingCycle} plans={plans} />
          <div className="mt-8 rounded-md border border-[#d8a84f] bg-[#fff8e8] p-6 shadow-sm md:flex md:items-center md:justify-between md:gap-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8a6019]">Available with every paid plan</p>
              <h2 className="mt-2 text-xl font-semibold text-[#1f211e]">Private archival storage and restoration</h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-[#5f594f]">Preserve private RAW camera files, TIFF and PSD masters, HEIC, JPEG originals, and editing sidecars. Standard Archive uses one logical cloud copy with provider-managed redundancy, SHA-256 integrity checks, and a 30-day deleted-file recovery period.</p>
              <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-[#1d2b22]">{ARCHIVE_PRICING_SUMMARY} {ARCHIVE_PLAN_USAGE_SUMMARY}</p>
            </div>
            <Link className="mt-4 inline-flex h-11 shrink-0 items-center justify-center rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white md:mt-0" href="/register">
              Choose a plan
            </Link>
          </div>
          <div className="mt-8 grid gap-4 rounded-md border border-[#ded8cc] bg-white p-6 text-sm leading-7 text-[#5f594f] shadow-sm md:grid-cols-3">
            <p><strong className="text-[#1f211e]">One complete product.</strong><br />Plans differ by storage, not by which website, portfolio, sharing, or import tools you can use.</p>
            <p><strong className="text-[#1f211e]">More than one website.</strong><br />Your first live website is included. Additional activated websites are $1.29 per month each; drafts are free.</p>
            <p><strong className="text-[#1f211e]">Straightforward billing.</strong><br />Stripe securely handles payment details. PhotoView does not store your raw card number.</p>
          </div>
        </div>
      </section>

      <section className="border-t border-[#ded8cc] bg-white px-6 py-16 md:px-10">
        <div className="mx-auto max-w-4xl">
          <p className="text-center text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Pricing questions</p>
          <h2 className="mt-3 text-center text-3xl font-semibold md:text-4xl">Know exactly what happens before you begin.</h2>
          <div className="mt-8 grid gap-3">
            {marketingFaqs.slice(1, 6).map(({ answer, question }) => (
              <details className="rounded-md border border-[#ded8cc] bg-[#fbfaf7] p-5" key={question}>
                <summary className="cursor-pointer list-none pr-6 text-lg font-semibold">{question}</summary>
                <p className="mt-3 leading-7 text-[#5f594f]">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <ThirdPartyValidationStrip placement="pricing" />
      <SiteFooter />
    </main>
  )
}
