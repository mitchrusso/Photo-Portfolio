import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { ARTICLE_AUTHOR, getArticleTopic } from "@/lib/article-audit"
import { getPublishedMarketingArticles } from "@/lib/marketing-articles"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  alternates: { canonical: "/authors/mitch-russo" },
  description: "Meet Mitch Russo, PhotoView founder, award-winning photographer, and the editor responsible for PhotoView's practical photography guidance.",
  title: "Mitch Russo, PhotoView Founder and Editor",
}

function safeJsonLd(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c")
}

export default async function MitchRussoAuthorPage() {
  const articles = (await getPublishedMarketingArticles()).sort((left, right) => right.publishedAt.localeCompare(left.publishedAt))
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    award: "Sierra Club Image of the Year, 1988 — Landscape",
    name: ARTICLE_AUTHOR.name,
    sameAs: [...ARTICLE_AUTHOR.sameAs],
    url: ARTICLE_AUTHOR.url,
    worksFor: { "@id": "https://photoview.io/#organization", "@type": "Organization", name: "PhotoView.io" },
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <SiteHeader />
      <script dangerouslySetInnerHTML={{ __html: safeJsonLd(personJsonLd) }} type="application/ld+json" />
      <section className="border-b border-[#ded8cc] bg-[#f5f1ea] px-6 py-14 md:px-10">
        <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-[240px_1fr] md:items-start">
          <Image
            alt="Mitch Russo, PhotoView founder and editor"
            className="h-auto w-full rounded-md border border-[#d8a84f]/50 bg-[#17241d]"
            height={480}
            priority
            sizes="(min-width: 768px) 240px, 70vw"
            src="/brand/mitch-russo-founder.jpg"
            width={384}
          />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Author and editor</p>
            <h1 className="mt-3 text-4xl font-semibold md:text-6xl">Mitch Russo</h1>
            <div className="mt-6 space-y-4 text-lg leading-8 text-[#5f594f]">
              <p>Mitch Russo is the founder of PhotoView.io, recipient of the Sierra Club Image of the Year award in 1988 for landscape photography, an internationally published photographer, and a veteran of multiple solo gallery shows.</p>
              <p>After years of trying to make existing portfolio platforms fit his work, Mitch built PhotoView to give serious photographers a simpler way to store, curate, present, and publish finished photographs and video.</p>
              <p>Mitch is responsible for the editorial review of PhotoView articles. He checks each published piece for practical relevance to photographers and maintains the standards described in PhotoView&apos;s editorial policy.</p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <a className="inline-flex h-11 items-center rounded-md border border-[#b9b0a1] px-4 text-sm font-semibold" href={ARTICLE_AUTHOR.sameAs[0]} rel="noreferrer" target="_blank">View Mitch on LinkedIn</a>
              <Link className="inline-flex h-11 items-center rounded-md border border-[#b9b0a1] px-4 text-sm font-semibold" href="/editorial-standards">Read editorial standards</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="px-6 py-12 md:px-10">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-3xl font-semibold">Articles edited by Mitch Russo</h2>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {articles.map((article) => (
              <Link className="group rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm hover:border-[#c5af83]" href={`/articles/${article.slug}`} key={article.slug}>
                <p className="text-xs uppercase tracking-[0.16em] text-[#8a8175]">{getArticleTopic(article).label}</p>
                <h3 className="mt-2 text-xl font-semibold leading-7 group-hover:text-[#76500b]">{article.title}</h3>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">Read article <ArrowRight className="size-4" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
