import { ArrowRight } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { SELECTABLE_WEBSITE_TEMPLATE_IDS } from "@/lib/website-builder-rules"

const portfolioImages = {
  hero: { alt: "Mitch Russo photograph of a Myanmar temple", src: "/marketing-preview/myanmar-temple.webp" },
  thumbnails: [
    { alt: "Myanmar temple portfolio thumbnail", src: "/marketing-preview/myanmar-temple-thumbnail.webp" },
    { alt: "Lofoten aurora portfolio thumbnail", src: "/marketing-preview/lofoten-aurora-thumbnail.webp" },
    { alt: "Egypt Sphinx portfolio thumbnail", src: "/marketing-preview/egypt-sphinx-thumbnail.webp" },
    { alt: "Sunset panorama portfolio thumbnail", src: "/marketing-preview/sunset-panorama-thumbnail.webp" },
  ],
} as const

const featureStrip = [
  "Photos + video portfolios",
  "Blogs + trip reports",
  "Social post automation",
  "Native gear pages + affiliate links",
  "From $3.99/month",
] as const

const planProof = [
  "Hosting, SSL, and custom domains",
  "Photographs and MP4 or MOV video",
  "Your work is never AI training data",
  "Featured by f.64 Academy",
] as const

const workflowSteps = [
  { title: "Bring in your work", body: "Lightroom, Bridge, desktop, or phone" },
  { title: "Build your presentation", body: "Portfolios and a complete photography website" },
  { title: "Share it your way", body: "Publicly, privately, socially, or through an existing site" },
] as const

export function HomeHero() {
  return (
    <section className="border-b border-[#ded8cc] bg-[#fbf8f2]">
      <div className="mx-auto grid w-full min-w-0 max-w-7xl gap-10 px-6 py-12 md:px-10 md:py-16 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:items-center">
        <div className="min-w-0 max-w-2xl">
          <p className="mb-5 inline-flex rounded-full border border-[#d8a84f] bg-[#1d2b22] px-5 py-2 text-xs font-extrabold uppercase tracking-[0.16em] text-[#ffd66f]">Portfolio websites for serious photographers</p>
          <h1 className="max-w-xl text-[13px] font-extrabold uppercase leading-5 tracking-[0.12em] text-[#9a6917] sm:text-sm sm:leading-6 lg:text-[15px]">
            PhotoView.io: the photography website and portfolio builder for finished work
          </h1>
          <p className="mt-4 max-w-2xl text-[2.75rem] font-extrabold leading-[0.98] tracking-[-0.045em] text-[#1f211e] sm:text-5xl md:text-[3.55rem]">
            Your photographs. Your portfolio. One connected place.
          </p>
          <p className="mt-6 max-w-xl text-base leading-7 text-[#5f594f] md:text-lg md:leading-8">
            Import your finished work, create a photography website that reflects your style, and share it with your audience—without piecing together multiple tools.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3" aria-label="PhotoView workflow">
            {workflowSteps.map((step, index) => (
              <div className="rounded-md border border-[#ded8cc] bg-white px-4 py-3 shadow-sm" key={step.title}>
                <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#9a6917]">{index + 1}. {step.title}</p>
                <p className="mt-1.5 text-sm leading-5 text-[#5f594f]">{step.body}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[#6f685d] md:text-[15px]">
            PhotoView helps you securely store, curate, and showcase photographs and video. Import with the Lightroom Plugin, Adobe Bridge, or your computer, then choose from {SELECTABLE_WEBSITE_TEMPLATE_IDS.length} designs and publish one or more websites. Photos, MP4, and MOV are supported.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              className="inline-flex h-12 items-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#26382d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b37a1a] focus-visible:ring-offset-2"
              data-analytics-event="SIGNUP_CLICK"
              data-analytics-label="Hero start your free trial"
              href="/register"
            >
              Start your free trial
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
            <Link
              className="inline-flex h-12 items-center rounded-md border border-[#b9b0a1] bg-white px-5 text-sm font-semibold text-[#1d2b22] transition-colors hover:bg-[#f6f1e8] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b37a1a] focus-visible:ring-offset-2"
              href="#templates"
            >
              View display options
            </Link>
          </div>
          <p className="mt-4 max-w-xl text-[13px] leading-5 text-[#1f211e]">
            <strong className="font-extrabold">Two quick steps:</strong> Enter your first name and email, then go straight to billing to activate your trial.
          </p>
          <p className="mt-1 max-w-xl text-[13px] leading-5 text-[#6f685d]">
            Plans start at $39.99 annually. Every feature is included. You are not charged until day 14.
          </p>
          <p className="mt-3 max-w-xl text-[13px] leading-5 text-[#6f685d]">
            <strong className="font-extrabold text-[#1f211e]">Need more than one website?</strong>{" "}
            Create unlimited drafts. Your first live site is included; each additional live site is $1.29 per month.
          </p>
          <div className="mt-3 flex max-w-xl flex-wrap gap-x-4 gap-y-1 text-[13px] leading-5 text-[#6f685d]">
            <span><strong className="font-bold text-[#1f211e]">Is my card charged today?</strong> No.</span>
            <span><strong className="font-bold text-[#1f211e]">Are hosting and SSL included?</strong> Yes.</span>
            <Link className="font-bold text-[#76500b] underline decoration-[#d8a84f] underline-offset-4" href="/pricing">
              See all pricing and trial details
            </Link>
          </div>
        </div>

        <figure className="min-w-0 rounded-xl border border-[#d8a84f] bg-[#080a08] p-4 shadow-[0_20px_60px_rgba(56,43,20,0.16)] sm:p-5" aria-label="PhotoView portfolio filmstrip using Mitch Russo photographs">
          <div className="rounded-md border border-[#4b3c22] bg-[#030403] p-2.5 sm:p-3">
            <Image
              alt={portfolioImages.hero.alt}
              className="aspect-[16/9] h-auto w-full object-cover"
              height={1000}
              priority
              sizes="(min-width: 1280px) 650px, (min-width: 1024px) 52vw, 92vw"
              src={portfolioImages.hero.src}
              width={1600}
            />
            <div className="mt-2.5 grid grid-cols-4 gap-2" aria-label="Portfolio filmstrip thumbnails">
              {portfolioImages.thumbnails.map((image) => (
                <Image
                  alt={image.alt}
                  className="aspect-[16/10] h-auto w-full border border-[#6a532a] object-cover"
                  height={1000}
                  key={image.src}
                  sizes="(min-width: 1280px) 145px, (min-width: 1024px) 12vw, 22vw"
                  src={image.src}
                  width={1600}
                />
              ))}
            </div>
          </div>
          <figcaption className="sr-only">One large portfolio photograph followed by four landscape thumbnails in PhotoView&apos;s supported Film strip presentation.</figcaption>
        </figure>
      </div>

      <div className="border-t border-[#ded8cc] bg-[#fbf8f2]" aria-label="PhotoView feature summary">
        <div className="mx-auto grid max-w-7xl sm:grid-cols-2 lg:grid-cols-5">
          {featureStrip.map((feature) => (
            <div className="border-b border-[#ded8cc] px-6 py-5 text-sm font-bold leading-5 last:border-b-0 sm:border-r sm:[&:nth-child(even)]:border-r-0 lg:border-b-0 lg:[&:nth-child(even)]:border-r lg:last:border-r-0" key={feature}>
              {feature}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-[#ded8cc] bg-white" aria-label="Included with every PhotoView plan">
        <div className="mx-auto grid max-w-7xl sm:grid-cols-2 lg:grid-cols-5">
          <div className="border-b border-[#e7e0d5] px-6 py-4 text-[13px] font-semibold leading-5 text-[#4f4a42] sm:border-r lg:border-b-0">
            {SELECTABLE_WEBSITE_TEMPLATE_IDS.length} photography website designs
          </div>
          {planProof.map((item) => (
            <div className="border-b border-[#e7e0d5] px-6 py-4 text-[13px] font-semibold leading-5 text-[#4f4a42] last:border-b-0 sm:border-r sm:[&:nth-child(even)]:border-r-0 lg:border-b-0 lg:[&:nth-child(even)]:border-r lg:last:border-r-0" key={item}>
              {item}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
