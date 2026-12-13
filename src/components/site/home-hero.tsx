import { SELECTABLE_WEBSITE_TEMPLATE_IDS } from "@/lib/website-builder-rules"
import { Aperture, AppWindow, ArrowRight, LayoutTemplate, MonitorSmartphone } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { HomeHeroVideo } from "@/components/site/home-hero-video"

const marketingImages = {
  hero: "/marketing-preview/myanmar-temple.webp",
  phone: "/marketing-preview/portrait-scarf.webp",
  thumbnails: [
    { alt: "Myanmar temple portfolio cover", label: "Myanmar", src: "/marketing-preview/myanmar-temple-thumbnail.webp" },
    { alt: "Lofoten aurora portfolio cover", label: "Lofoten", src: "/marketing-preview/lofoten-aurora-thumbnail.webp" },
    { alt: "Egypt Sphinx portfolio cover", label: "Egypt", src: "/marketing-preview/egypt-sphinx-thumbnail.webp" },
    { alt: "Sunset panorama portfolio cover", label: "Panorama", src: "/marketing-preview/sunset-panorama-thumbnail.webp" },
  ],
}

export function HomePortfolioPreview() {
  return (
    <section className="border-b border-[#d7e2dc] bg-[#f7f8f5] px-6 py-14 md:px-10" aria-labelledby="portfolio-preview-heading">
      <div className="mx-auto max-w-6xl">
        <div className="mb-7 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Built for every screen</p>
          <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl" id="portfolio-preview-heading">
            One portfolio. Beautiful everywhere.
          </h2>
        </div>
        <div className="overflow-hidden rounded-md border border-[#d8a84f]/70 bg-[#070707] shadow-2xl shadow-[#d8a84f]/10 ring-1 ring-[#d8a84f]/25">
          <div className="flex flex-wrap items-center justify-between gap-1 border-b border-[#d8a84f]/45 bg-[#fbfaf7] px-4 py-3 text-xs text-[#1f211e]">
            <span>PhotoView.io live portfolio preview</span>
            <span>Desktop + mobile ready</span>
          </div>
          <div className="grid gap-5 p-4 lg:grid-cols-[1fr_220px]">
            <div className="min-w-0">
              <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-[#d8a84f]/35 bg-black">
                <Image alt="PhotoView.io cinematic desktop portfolio preview" className="h-full w-full object-cover" height={1000} sizes="(min-width: 1280px) 920px, (min-width: 1024px) 75vw, 92vw" src={marketingImages.hero} width={1600} />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {marketingImages.thumbnails.map((image) => (
                  <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-[#d8a84f]/35 bg-black" key={image.src}>
                    <Image alt={image.alt} className="h-full w-full object-cover" height={1000} sizes="(min-width: 1280px) 210px, (min-width: 640px) 21vw, 44vw" src={image.src} width={1600} />
                  </div>
                ))}
              </div>
            </div>

            <div className="mx-auto w-full max-w-[220px] self-center rounded-[1.75rem] border border-[#d8a84f]/45 bg-black p-3 shadow-2xl shadow-[#d8a84f]/10">
              <div className="relative aspect-[9/16] overflow-hidden rounded-[1.2rem] bg-black">
                <Image alt="PhotoView.io mobile portrait lightbox preview" className="h-full w-full object-cover" height={1600} sizes="220px" src={marketingImages.phone} width={900} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function HomeHero() {
  return (
    <section className="relative overflow-hidden border-b border-[#d9ddd8] bg-[linear-gradient(115deg,#edf8f4_0%,#fff8f3_52%,#f4f1fa_100%)]">
      <div className="mx-auto grid w-full min-w-0 max-w-7xl gap-10 px-6 py-8 sm:py-10 md:px-10 md:py-14 lg:min-h-[78vh] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:items-center lg:py-16">
        <div className="min-w-0 max-w-2xl">
          <p className="flex w-full max-w-xl items-center justify-center gap-2 rounded-full border border-[#f0bd3b] bg-[#17241d] px-4 py-2 text-center text-[11px] font-black uppercase leading-4 tracking-[0.16em] text-[#ffd86a] shadow-lg shadow-[#d8a84f]/20 ring-2 ring-[#f6cb58]/20 sm:px-5 sm:py-3 sm:text-sm sm:leading-6">
            <span className="min-w-0"><span className="mr-1">PhotoView.io ·</span><span>Portfolio websites for serious photographers</span></span>
          </p>
          <h1 className="mt-4 max-w-2xl text-[1.9rem] font-semibold leading-[1.08] text-[#1f211e] sm:mt-5 sm:text-4xl md:text-5xl xl:text-[3.25rem]">
            A portfolio website as passionate as your photography.
          </h1>
          <p className="mt-4 max-w-xl text-[15px] leading-6 text-[#5f594f] sm:mt-5 sm:text-base sm:leading-7 md:text-lg md:leading-8">
            Turn finished photographs into a gorgeous website, mobile portfolio, and live embeds. Update your work once in PhotoView.io and every presentation stays current.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-8">
            <Link
              className="inline-flex h-12 items-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white hover:bg-[#26382d]"
              data-analytics-event="SIGNUP_CLICK"
              data-analytics-label="Hero build your portfolio"
              href="/register"
            >
              Build your portfolio
              <ArrowRight className="size-4" />
            </Link>
            <Link
              className="inline-flex h-12 items-center gap-2 rounded-md border border-[#b9b0a1] bg-white/70 px-5 text-sm font-semibold text-[#1d2b22] hover:bg-white"
              href="/photography-website-templates"
            >
              Explore {SELECTABLE_WEBSITE_TEMPLATE_IDS.length} designs
            </Link>
          </div>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#6f685d]">
            Build and publish free for 14 days. Payment method required. Cancel before day 14 and pay nothing.
          </p>
          <p className="mt-2 max-w-xl text-sm font-semibold leading-6 text-[#352b1b]">
            Need more than one website? Create unlimited drafts. Your first live site is included; each additional live site is $1.29 per month. <Link className="underline decoration-[#d8a84f] underline-offset-4" href="#multiple-websites">See how multiple sites work.</Link>
          </p>
          <p className="mt-2 max-w-xl text-sm leading-6 text-[#6f685d]">
            If you need a client gallery for proofing, print sales, or contracts today, we will tell you honestly when to look elsewhere.
          </p>
          <p className="sr-only">
            PhotoView.io helps photographers securely store, curate, and showcase photographs and video. Photos, MP4, and MOV files are supported, along with the Lightroom Plugin.
          </p>
          <div className="mt-8 grid gap-3 text-sm text-[#6f685d] sm:grid-cols-3 sm:text-[13px]">
            {[
              [Aperture, "Shoot more. Manage less."],
              [AppWindow, "Finish in the tools you love."],
              [LayoutTemplate, "Publish once."],
              [MonitorSmartphone, "Show everywhere."],
            ].map(([Icon, label]) => (
              <div className="flex items-center gap-2" key={label as string}>
                <Icon className="size-4 text-[#d8a84f]" />
                <span>{label as string}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative min-w-0">
          <HomeHeroVideo />
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-6 pb-8 md:px-10 md:pb-12">
        <div className="grid gap-px overflow-hidden rounded-md border border-[#d9d0c2] bg-[#d9d0c2] shadow-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Can I build more than one website?", "Yes—unlimited drafts, one included live site, then $1.29/month per additional live site."],
            ["Is my card charged today?", "No. Your 14-day trial starts first. Cancel before day 14 and pay nothing."],
            ["Are hosting and SSL included?", "Yes. Every plan includes secure website hosting; there is no separate hosting bill."],
            ["Can I use my own domain?", "Yes. Publish on a PhotoView.io address, then connect a domain you already own."],
          ].map(([question, answer]) => (
            <article className="bg-white/90 p-4" key={question}>
              <h2 className="text-sm font-semibold text-[#1f211e]">{question}</h2>
              <p className="mt-1 text-xs leading-5 text-[#6f685d]">{answer}</p>
            </article>
          ))}
        </div>
        <p className="mt-3 text-center text-sm">
          <Link className="font-semibold text-[#1d2b22] underline decoration-[#d8a84f] underline-offset-4" href="/pricing">See all pricing and trial details</Link>
        </p>
      </div>
    </section>
  )
}
