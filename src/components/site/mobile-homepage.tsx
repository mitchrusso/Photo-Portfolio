import { ArrowRight, Check, Globe2, Images, Play, ShieldCheck, Sparkles, UploadCloud } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import type { PublicTestimonial } from "@/lib/public-testimonials"
import { SELECTABLE_WEBSITE_TEMPLATE_IDS } from "@/lib/website-builder-rules"

type MobileHomepageProps = {
  testimonials: PublicTestimonial[]
}

const mobileFeatures = [
  { icon: Images, label: "Photo + video portfolios" },
  { icon: Sparkles, label: `${SELECTABLE_WEBSITE_TEMPLATE_IDS.length} website designs` },
  { icon: UploadCloud, label: "Lightroom, Bridge + phone imports" },
  { icon: Globe2, label: "Blogs + trip reports" },
  { icon: Play, label: "Social campaign automation" },
  { icon: ShieldCheck, label: "Private sharing controls" },
] as const

const mobileExamples = [
  { image: "/marketing-preview/gallery-greenland.webp", label: "Fine art", style: "Quiet and immersive" },
  { image: "/marketing-preview/gallery-sloss-furnaces.webp", label: "Commercial", style: "Bold and editorial" },
  { image: "/marketing-preview/sunset-panorama.webp", label: "Travel", style: "Story-led and colorful" },
] as const

const mobileFaqs = [
  {
    answer: "No. Add a payment method to begin the 14-day trial, but you are not charged until day 14. Cancel before then and pay nothing.",
    question: "Is my card charged today?",
  },
  {
    answer: "Yes. Create unlimited drafts. Your first live website is included; each additional live website is $1.29 per month.",
    question: "Can I build more than one website?",
  },
  {
    answer: "Yes. Every plan includes PhotoView hosting and SSL. Start with a PhotoView address, then connect a domain you already own.",
    question: "Are hosting and custom domains included?",
  },
] as const

export function MobileHomepage({ testimonials }: MobileHomepageProps) {
  const featuredTestimonial = testimonials[0]

  return (
    <div className="md:hidden" data-mobile-marketing-home>
      <section className="border-b border-[#ded8cc] bg-[#fbf8f2] px-5 pb-8 pt-7">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#9a6917]">
          Portfolio websites for serious photographers
        </p>
        <h1 className="mt-3 text-[2.6rem] font-extrabold leading-[0.96] tracking-[-0.05em] text-[#1f211e]">
          Your photographs. Your portfolio. One connected place.
        </h1>
        <p className="mt-4 text-[15px] leading-6 text-[#5f594f]">
          Build a complete photo and video website, then share it publicly, privately, or through the sites you already use.
        </p>

        <Link
          className="mt-5 flex h-13 w-full items-center justify-center gap-2 rounded-md bg-[#1d2b22] px-5 text-base font-semibold text-white"
          data-analytics-event="SIGNUP_CLICK"
          data-analytics-label="Mobile concise homepage hero"
          href="/register"
        >
          Start your free trial
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <p className="mt-2 text-center text-xs leading-5 text-[#6f685d]">
          Two steps: name and email, then billing. No charge until day 14.
        </p>

        <figure className="mt-5 overflow-hidden rounded-xl border border-[#d8a84f] bg-[#080a08] p-2.5 shadow-[0_18px_45px_rgba(56,43,20,0.18)]">
          <Image
            alt="Mitch Russo photograph presented in a PhotoView portfolio"
            className="aspect-[4/3] w-full rounded-md object-cover"
            height={900}
            priority
            sizes="100vw"
            src="/marketing-preview/myanmar-temple.webp"
            width={1200}
          />
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {["myanmar-temple", "lofoten-aurora", "egypt-sphinx", "sunset-panorama"].map((name) => (
              <Image
                alt=""
                className="aspect-[4/3] w-full object-cover"
                height={180}
                key={name}
                sizes="25vw"
                src={`/marketing-preview/${name}-thumbnail.webp`}
                width={240}
              />
            ))}
          </div>
        </figure>

        <div className="mt-5 grid grid-cols-3 border-y border-[#ded8cc] py-4 text-center">
          <div className="border-r border-[#ded8cc] px-2">
            <strong className="block text-lg text-[#1f211e]">{SELECTABLE_WEBSITE_TEMPLATE_IDS.length}</strong>
            <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f685d]">designs</span>
          </div>
          <div className="border-r border-[#ded8cc] px-2">
            <strong className="block text-lg text-[#1f211e]">$3.99</strong>
            <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f685d]">per month</span>
          </div>
          <div className="px-2">
            <strong className="block text-lg text-[#1f211e]">All</strong>
            <span className="text-[10px] uppercase tracking-[0.08em] text-[#6f685d]">features</span>
          </div>
        </div>
      </section>

      <section className="border-b border-[#d7e2dc] bg-white px-5 py-9">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a6917]">One simple workflow</p>
        <h2 className="mt-2 text-3xl font-bold leading-tight">From finished image to finished website.</h2>
        <div className="mt-6 space-y-3">
          {[
            ["1", "Bring in your work", "Lightroom, Bridge, desktop, or phone"],
            ["2", "Choose the presentation", "Portfolios, pages, colors, type, and domain"],
            ["3", "Share it", "Publish, embed, send privately, or schedule social posts"],
          ].map(([number, title, body]) => (
            <div className="flex gap-3 rounded-lg border border-[#ded8cc] bg-[#fbfaf7] p-4" key={number}>
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#d8a84f] text-sm font-extrabold text-[#17241d]">{number}</span>
              <div>
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm leading-5 text-[#6f685d]">{body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-b border-[#d7e2dc] bg-[#17241d] px-5 py-9 text-white">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#ffd86a]">More than a portfolio</p>
        <h2 className="mt-2 text-3xl font-bold leading-tight">Everything around your photography.</h2>
        <div className="mt-6 grid grid-cols-2 gap-2.5">
          {mobileFeatures.map(({ icon: Icon, label }) => (
            <div className="rounded-lg border border-white/15 bg-white/[0.06] p-3.5" key={label}>
              <Icon aria-hidden="true" className="size-5 text-[#ffd86a]" />
              <p className="mt-3 text-sm font-semibold leading-5">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 flex items-start gap-2 text-xs leading-5 text-white/70">
          <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#ffd86a]" />
          <span>Hosting, SSL, custom domains, gear pages with affiliate links, and your first live website are included.</span>
        </div>
      </section>

      <section className="border-b border-[#d7e2dc] bg-[#eef7f3] py-9">
        <div className="px-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#76500b]">Your style, not ours</p>
          <h2 className="mt-2 text-3xl font-bold leading-tight">Choose a look that fits the work.</h2>
          <p className="mt-3 text-sm leading-6 text-[#5f594f]">Switch designs without rebuilding your portfolios or pages.</p>
        </div>
        <div className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2">
          {mobileExamples.map((example) => (
            <article className="w-[78vw] max-w-[310px] shrink-0 snap-start overflow-hidden rounded-lg border border-[#cfc7ba] bg-white shadow-sm" key={example.label}>
              <Image alt={`${example.label} PhotoView website example`} className="aspect-[16/10] w-full object-cover" height={700} sizes="78vw" src={example.image} width={1120} />
              <div className="p-4">
                <h3 className="font-semibold">{example.label}</h3>
                <p className="mt-1 text-xs text-[#6f685d]">{example.style}</p>
              </div>
            </article>
          ))}
        </div>
        <div className="px-5">
          <Link className="mt-5 flex h-11 w-full items-center justify-center rounded-md border border-[#9f9484] bg-white text-sm font-semibold" href="/photography-website-templates">
            Explore all {SELECTABLE_WEBSITE_TEMPLATE_IDS.length} designs
          </Link>
        </div>
      </section>

      {featuredTestimonial ? (
        <section className="border-b border-[#d7e2dc] bg-[#fffaf2] px-5 py-9">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a6917]">From a PhotoView photographer</p>
          <blockquote className="mt-4 line-clamp-6 text-lg leading-8 text-[#35322d]">“{featuredTestimonial.body}”</blockquote>
          <p className="mt-4 text-sm font-semibold">{featuredTestimonial.firstName} {featuredTestimonial.lastInitial}.</p>
          <Link className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold underline decoration-[#d8a84f] decoration-2 underline-offset-4" href="/for-photographers">
            See who PhotoView is built for
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        </section>
      ) : null}

      <section className="border-b border-[#d7e2dc] bg-[#f5f3fa] px-5 py-9">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#76500b]">Everything included</p>
        <h2 className="mt-2 text-3xl font-bold leading-tight">Choose storage, not features.</h2>
        <div className="mt-5 rounded-xl border border-[#cfc7ba] bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-[#6f685d]">Starter</p>
          <p className="mt-1 text-4xl font-extrabold tracking-tight">$3.99<span className="text-base font-medium text-[#6f685d]">/month</span></p>
          <p className="mt-2 text-sm text-[#6f685d]">Or $39.99 annually · 5 GB storage</p>
          <ul className="mt-5 space-y-2 text-sm">
            {[`All ${SELECTABLE_WEBSITE_TEMPLATE_IDS.length} designs`, "Complete website builder", "Photo + video portfolios", "Hosting, SSL + custom domain"].map((item) => (
              <li className="flex items-center gap-2" key={item}><Check aria-hidden="true" className="size-4 text-[#9a6917]" />{item}</li>
            ))}
          </ul>
          <Link className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white" href="/register">
            Start your free trial
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link className="mt-2 flex min-h-11 items-center justify-center text-center text-sm font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/pricing">Compare storage plans</Link>
        </div>
      </section>

      <section className="border-b border-[#d7e2dc] bg-white px-5 py-9">
        <h2 className="text-3xl font-bold">Before you begin</h2>
        <div className="mt-5 divide-y divide-[#ded8cc] border-y border-[#ded8cc]">
          {mobileFaqs.map(({ answer, question }) => (
            <details className="py-4" key={question}>
              <summary className="flex min-h-11 cursor-pointer list-none items-center pr-5 font-semibold">{question}</summary>
              <p className="mt-3 text-sm leading-6 text-[#5f594f]">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="bg-[linear-gradient(135deg,#edf8f4_0%,#fff8f3_58%,#f4f1fa_100%)] px-5 py-11 text-center">
        <h2 className="text-3xl font-bold leading-tight">Your finished photographs are ready.</h2>
        <p className="mt-3 text-sm leading-6 text-[#5f594f]">Give them a website and an audience worthy of the work.</p>
        <Link className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white" href="/register">
          Start your free trial
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
      </section>

      <footer className="border-t border-[#d7e2dc] bg-[#edf8f4] px-5 py-8 text-[#1f211e]">
        <Image alt="PhotoView.io" className="h-auto w-[150px]" height={153} src="/brand/photoview-logo-horizontal-transparent-small.webp" width={700} />
        <nav aria-label="Mobile footer navigation" className="mt-6 grid grid-cols-2 gap-2 text-sm">
          {[
            ["Pricing", "/pricing"],
            ["Website designs", "/photography-website-templates"],
            ["Help Center", "/tutorials"],
            ["Login", "/login"],
            ["Contact", "/contact"],
            ["About PhotoView", "/about"],
          ].map(([label, href]) => (
            <Link className="flex min-h-11 items-center font-medium" href={href} key={href}>{label}</Link>
          ))}
        </nav>
        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[#cfdcd6] pt-5 text-xs text-[#5f594f]">
          <Link className="flex min-h-10 items-center" href="/privacy">Privacy</Link>
          <Link className="flex min-h-10 items-center" href="/terms">Terms</Link>
          <Link className="flex min-h-10 items-center" href="/accessibility">Accessibility</Link>
        </div>
        <p className="mt-3 text-xs leading-5 text-[#6f685d]">Copyright © 2026 PhotoView.io. Founded by Mitch Russo.</p>
      </footer>
    </div>
  )
}
