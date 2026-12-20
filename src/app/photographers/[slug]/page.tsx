import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { JsonLd } from "@/components/seo/json-ld"
import { AttributedTrialLink } from "@/components/site/attributed-trial-link"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { getPhotographerAudience, photographerAudiencePath, photographerAudiences } from "@/data/photographer-audiences"

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false

export function generateStaticParams() {
  return photographerAudiences.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const audience = getPhotographerAudience((await params).slug)
  if (!audience) return {}
  const canonical = photographerAudiencePath(audience.slug)
  const { title, description, hero } = audience
  const image = { url: hero.src, alt: hero.alt, width: hero.width, height: hero.height }
  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: "website", siteName: "PhotoView.io", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  }
}

export default async function PhotographerAudiencePage({ params }: Props) {
  const audience = getPhotographerAudience((await params).slug)
  if (!audience) notFound()

  const canonical = `https://photoview.io${photographerAudiencePath(audience.slug)}`
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", name: audience.title, description: audience.description, url: canonical },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://photoview.io/" },
        { "@type": "ListItem", position: 2, name: "Photographers", item: "https://photoview.io/for-photographers" },
        { "@type": "ListItem", position: 3, name: audience.title, item: canonical },
      ] },
      { "@type": "FAQPage", mainEntity: audience.faqs.map(({ question, answer }) => ({
        "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
      })) },
    ],
  }
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <SiteHeader />
      <JsonLd data={data} />
      <section className="border-b border-[#ded8cc] bg-[#f5f1ea] px-6 py-14 md:px-10 md:py-20">
        <div className="mx-auto max-w-6xl">
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap gap-2 text-sm text-[#5f594f]">
            <Link className="font-semibold underline underline-offset-4" href="/">Home</Link><span aria-hidden="true">/</span>
            <Link className="font-semibold underline underline-offset-4" href="/for-photographers">Photographers</Link><span aria-hidden="true">/</span>
            <span aria-current="page">{audience.title}</span>
          </nav>
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <h1 className="text-4xl font-semibold leading-tight md:text-5xl lg:text-6xl">{audience.title}</h1>
              <p className="mt-5 text-lg leading-8 text-[#5f594f]">{audience.intro}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <AttributedTrialLink analyticsLabel={`${audience.slug}-landing`} campaign={audience.campaign} className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white hover:bg-[#26382d]">Start the 14-day trial <ArrowRight className="size-4" /></AttributedTrialLink>
                <Link className="inline-flex min-h-12 items-center rounded-md border border-[#bdb5a7] bg-white px-5 text-sm font-semibold" href="/portfolio">See a real portfolio</Link>
              </div>
              <p className="mt-4 text-sm leading-6 text-[#5f594f]">Payment card required for a standard trial. Nothing is charged until day 14. <Link className="font-semibold underline underline-offset-4" href="/pricing">See pricing.</Link></p>
            </div>
            <figure>
              <Image alt={audience.hero.alt} className="h-auto w-full rounded-md shadow-lg" height={audience.hero.height} width={audience.hero.width} priority sizes="(max-width: 1023px) 100vw, 540px" src={audience.hero.src} />
              <figcaption className="mt-3 text-sm text-[#5f594f]">Photography by Mitch Russo, founder of PhotoView.io.</figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-6xl gap-6 px-6 py-14 md:grid-cols-2 md:px-10">
        {audience.sections.map(({ heading, body }) => (
          <article className="rounded-md border border-[#ded8cc] bg-white p-6" key={heading}>
            <h2 className="text-2xl font-semibold">{heading}</h2>
            <p className="mt-4 leading-7 text-[#5f594f]">{body}</p>
          </article>
        ))}
      </section>
      <section className="border-y border-[#ded8cc] bg-white px-6 py-14 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold">See the photography, not just the features</h2>
            <p className="mt-4 leading-7 text-[#5f594f]">{audience.example}</p>
            <Link className="mt-5 inline-flex items-center gap-2 font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/portfolio">View Mitch&apos;s example portfolio <ArrowRight className="size-4" /></Link>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Explore the workflow</h2>
            <ul className="mt-4 space-y-3">
              {audience.related.map(({ href, label }) => <li key={href}><Link className="inline-flex items-center gap-2 font-semibold underline decoration-[#d8a84f] underline-offset-4" href={href}>{label}<ArrowRight className="size-4" /></Link></li>)}
            </ul>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-4xl px-6 py-14 md:px-10">
        <h2 className="text-3xl font-semibold">Frequently asked questions</h2>
        <div className="mt-7 divide-y divide-[#ded8cc] border-y border-[#ded8cc]">
          {audience.faqs.map(({ question, answer }) => <article className="py-5" key={question}><h3 className="text-lg font-semibold">{question}</h3><p className="mt-2 leading-7 text-[#5f594f]">{answer}</p></article>)}
        </div>
        <div className="mt-10 rounded-md bg-[#1d2b22] p-7 text-white md:p-9">
          <h2 className="text-3xl font-semibold">Publish a portfolio of your finished work</h2>
          <p className="mt-3 leading-7 text-white/80">Start with one curated collection. Try the website builder, publish a gallery, and check how it feels on your phone.</p>
          <AttributedTrialLink analyticsLabel={`${audience.slug}-landing-footer`} campaign={audience.campaign} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-md bg-[#d8a84f] px-5 text-sm font-semibold text-[#1d2b22]">Start the 14-day trial <ArrowRight className="size-4" /></AttributedTrialLink>
          <p className="mt-3 text-sm text-white/80">Payment card required; see <Link className="font-semibold underline underline-offset-4" href="/pricing">plans and trial details</Link>.</p>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
