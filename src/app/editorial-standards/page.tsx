import type { Metadata } from "next"
import Link from "next/link"

import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"

export const metadata: Metadata = {
  alternates: { canonical: "/editorial-standards" },
  description: "Read how PhotoView researches, reviews, attributes, updates, and corrects photography articles, including its use of AI-assisted drafts.",
  title: "PhotoView Editorial Standards and Review Process",
}

export default function EditorialStandardsPage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <SiteHeader />
      <article className="mx-auto max-w-3xl px-6 py-14 md:px-10">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Editorial standards</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">How PhotoView articles are made and reviewed</h1>
        <p className="mt-6 text-xl leading-9 text-[#5f594f]">PhotoView publishes practical guidance for photographers. The goal is a useful answer with clear limits—not content produced simply to fill a search result.</p>

        <div className="mt-10 space-y-9 text-lg leading-8 text-[#5f594f]">
          <section>
            <h2 className="text-2xl font-semibold text-[#1f211e]">Who is responsible for the articles?</h2>
            <p className="mt-3"><Link className="font-semibold underline underline-offset-4" href="/authors/mitch-russo">Mitch Russo</Link>, PhotoView&apos;s founder and an award-winning photographer, is the named editor responsible for PhotoView&apos;s published guidance.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold text-[#1f211e]">Does PhotoView use AI assistance?</h2>
            <p className="mt-3">PhotoView articles may use AI tools for research, outlining, or an early draft. AI assistance is not treated as an author. Mitch reviews and edits each published article for practical relevance, specific language, and alignment with the actual PhotoView product.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold text-[#1f211e]">How are factual claims checked?</h2>
            <p className="mt-3">Articles should link to original documentation, official guidance, research, or raw data when the claim depends on an outside authority. A new syndicated article cannot publish automatically unless it contains enough substantive material, question-led guidance, independently hosted sources, and properly described modern-format images.</p>
          </section>
          <section>
            <h2 className="text-2xl font-semibold text-[#1f211e]">How are corrections handled?</h2>
            <p className="mt-3">PhotoView updates an article when product behavior, source guidance, or a material fact changes. Readers can report an error to <a className="font-semibold underline underline-offset-4" href="mailto:support@photoview.io">support@photoview.io</a>. The page&apos;s modified date records a material revision.</p>
          </section>
        </div>
      </article>
      <SiteFooter />
    </main>
  )
}
