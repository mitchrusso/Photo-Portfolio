import { ArticleTrialCta } from "@/components/articles/article-trial-cta"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowLeft, ArrowRight, Check } from "lucide-react"

import { WebsiteTemplateMiniPreview } from "@/components/portfolio/website-template-mini-preview"
import { JsonLd } from "@/components/seo/json-ld"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { ARTICLE_AUTHOR, buildAnswerFirstIntroduction, buildArticleMetaDescription, getArticlePrimarySources } from "@/lib/article-audit"
import type { WebsiteTemplate } from "@/lib/website-builder-rules"

const title = "Photography Portfolio Examples and Presentation Ideas"
const description = "See photography portfolio examples for travel, fine art, commercial, wedding, product, portrait, and mixed photo and video presentations."
const metaDescription = buildArticleMetaDescription(description, title)
const publishedAt = "2026-08-24T00:00:00-04:00"
const articleIdentity = { description, slug: "photography-portfolio-examples", title }
const answerFirstIntroduction = buildAnswerFirstIntroduction(articleIdentity)
const primarySources = getArticlePrimarySources(articleIdentity)

export const metadata: Metadata = {
  alternates: { canonical: "/articles/photography-portfolio-examples" },
  description: metaDescription,
  keywords: ["photography portfolio examples", "photography portfolio ideas", "professional photography portfolio", "photography website inspiration"],
  openGraph: {
    description: metaDescription,
    images: [{ alt: "Photography portfolio presentation example", url: "/marketing-preview/photography-portfolio-examples.webp" }],
    publishedTime: publishedAt,
    title,
    type: "article",
    url: "/articles/photography-portfolio-examples",
  },
  title,
  twitter: { card: "summary_large_image", description: metaDescription, images: ["/marketing-preview/photography-portfolio-examples.webp"], title },
}

type PortfolioExample = {
  body: string
  image: string
  imageAlt: string
  imageHeight: number
  imageWidth: number
  name: string
  principles: string[]
  templateId: WebsiteTemplate
  templateName: string
}

const examples: PortfolioExample[] = [
  {
    name: "Travel and landscape storytelling",
    body: "A travel portfolio becomes stronger when the sequence feels like a journey instead of a folder. Begin with a photograph that establishes place, vary wide scenes and details, and use short context only where the context helps the viewer understand the experience.",
    image: "/marketing-preview/photography-portfolio-examples.webp",
    imageAlt: "Greenland landscape photography portfolio example",
    imageHeight: 934,
    imageWidth: 1800,
    principles: ["Lead with a sense of place", "Sequence wide views and details", "Keep navigation available but quiet"],
    templateId: "scroll-stack",
    templateName: "Scroll stack",
  },
  {
    name: "Commercial photography case study",
    body: "Commercial visitors need to understand the assignment quickly. Organize the work by project, identify the client or creative problem where appropriate, and show enough range to establish capability without turning the page into an archive.",
    image: "/marketing-preview/gallery-sloss-furnaces.webp",
    imageAlt: "Industrial commercial photography portfolio example",
    imageHeight: 1229,
    imageWidth: 840,
    principles: ["Label projects clearly", "Show a consistent visual result", "Make the inquiry path easy to find"],
    templateId: "commercial-casebook",
    templateName: "Commercial casebook",
  },
  {
    name: "Fine art and exhibition portfolio",
    body: "Fine art presentation often benefits from restraint. Give each image room, preserve its proportions, use consistent supporting labels, and let the sequence communicate relationships across the collection.",
    image: "/marketing-preview/gallery-brazil.webp",
    imageAlt: "Fine art city photography portfolio example",
    imageHeight: 573,
    imageWidth: 840,
    principles: ["Preserve natural image proportions", "Use measured spacing", "Treat titles and labels consistently"],
    templateId: "museum-wall",
    templateName: "Museum wall",
  },
  {
    name: "Night, motion, and cinematic work",
    body: "Cinematic portfolios can use scale, motion, and darkness to hold attention. One strong opening image, carefully paced transitions, and a focused film strip can create energy without turning the portfolio into a slideshow of everything.",
    image: "/marketing-preview/gallery-moab-night-sky.webp",
    imageAlt: "Night sky photography portfolio example",
    imageHeight: 560,
    imageWidth: 840,
    principles: ["Use one decisive opening frame", "Mix still photography and motion deliberately", "Keep the visual controls unobtrusive"],
    templateId: "dark-filmstrip",
    templateName: "Dark filmstrip",
  },
]

const additionalPatterns = [
  { id: "acclaim-portfolio" as const, name: "Wedding and portrait", note: "Warm, confident presentation with selected recognition and a clear contact path." },
  { id: "object-stage" as const, name: "Product and still life", note: "Controlled negative space gives objects, materials, and details individual attention." },
  { id: "editorial-story" as const, name: "Documentary and editorial", note: "Images and writing work together to establish context, pacing, and point of view." },
]

export default function PhotographyPortfolioExamplesPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        author: { "@type": "Person", name: ARTICLE_AUTHOR.name, sameAs: [...ARTICLE_AUTHOR.sameAs], url: ARTICLE_AUTHOR.url },
        dateModified: publishedAt,
        datePublished: publishedAt,
        citation: primarySources.map((source) => source.href),
        description: metaDescription,
        headline: title,
        image: "https://photoview.io/marketing-preview/photography-portfolio-examples.webp",
        mainEntityOfPage: "https://photoview.io/articles/photography-portfolio-examples",
        publisher: { "@type": "Organization", name: "PhotoView.io" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", item: "https://photoview.io/", name: "PhotoView.io", position: 1 },
          { "@type": "ListItem", item: "https://photoview.io/articles", name: "Articles and Tutorials", position: 2 },
          { "@type": "ListItem", item: "https://photoview.io/articles/photography-portfolio-examples", name: title, position: 3 },
        ],
      },
    ],
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <JsonLd data={structuredData} />
      <SiteHeader />
      <article>
        <header className="border-b border-[#ded8cc] bg-[#f5f1ea] px-6 py-14 md:px-10">
          <div className="mx-auto max-w-6xl">
            <Link className="inline-flex items-center gap-2 text-sm font-semibold text-[#5f594f] hover:text-[#1f211e]" href="/articles">
              <ArrowLeft className="size-4" />
              Articles &amp; Tutorials
            </Link>
            <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b37a1a]">Portfolio inspiration</p>
                <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-6xl">{title}</h1>
              </div>
              <div>
                <p className="text-xl leading-9 text-[#5f594f]">{answerFirstIntroduction}</p>
                <ArticleTrialCta />
                <p className="mt-4 text-xs uppercase tracking-[0.16em] text-[#8a8175]">Edited by <Link className="font-semibold underline underline-offset-4" href="/authors/mitch-russo">{ARTICLE_AUTHOR.name}</Link> · 8 min read</p>
                <p className="mt-3 text-sm leading-6 text-[#6f675d]">PhotoView articles may use AI assistance for research, outlining, or an early draft. Mitch Russo reviews and edits every published piece. <Link className="font-semibold underline underline-offset-4" href="/editorial-standards">Read our editorial standards.</Link></p>
              </div>
            </div>
          </div>
        </header>

        <section className="px-6 py-12 md:px-10">
          <div className="mx-auto max-w-4xl text-lg leading-8 text-[#5f594f]">
            <h2 className="text-3xl font-semibold text-[#1f211e]">What makes a photography portfolio work?</h2>
            <p className="mt-5">
              The strongest portfolio is not necessarily the one with the most photographs or the most elaborate design. A strong portfolio helps the intended viewer understand the work quickly, remember the photographs clearly, and continue looking without fighting the interface.
            </p>
            <p className="mt-4">
              A travel story needs pacing and context. A commercial case study needs clear project labels. Fine art often benefits from restraint. Wedding work needs warmth, trust, and a coherent emotional sequence. The presentation should support what the photographer wants the work to accomplish.
            </p>
          </div>
        </section>

        <section className="border-y border-[#ded8cc] bg-white px-6 py-14 md:px-10">
          <div className="mx-auto max-w-5xl">
            <p className="text-sm uppercase tracking-[0.2em] text-[#b37a1a]">A practical review pass</p>
            <h2 className="mt-3 text-3xl font-semibold">How should you judge a portfolio before publishing it?</h2>
            <div className="mt-7 grid gap-8 text-base leading-7 text-[#5f594f] md:grid-cols-2">
              <div>
                <h3 className="text-xl font-semibold text-[#1f211e]">Set a clear job for each portfolio</h3>
                <p className="mt-3">A portfolio should answer one viewer&apos;s question. A travel editor may need evidence that you can build a complete location story. A commercial buyer may need to see consistent lighting, production range, and a clear project label. A gallery visitor may need quiet sequencing and accurate titles. Name that job before choosing the cover or template.</p>
                <p className="mt-3">Keep different jobs in separate portfolios when combining them makes the viewer work harder. Ten to twenty-five photographs is a useful review range for a focused public sequence, but it is not a hard limit. A case study can be shorter when every frame adds evidence; a documentary story can be longer when the order remains clear.</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[#1f211e]">Check the sequence, not only individual frames</h3>
                <p className="mt-3">Review the opening image, the transitions, and the final image as separate decisions. Remove near-duplicates even when both photographs are strong. Mix wide, medium, and detailed views when the subject supports that rhythm. If a vertical photograph suddenly follows several panoramas, check whether the change feels intentional on both desktop and mobile.</p>
                <p className="mt-3">Use captions when a name, assignment, location, material, or result helps the viewer understand the work. Avoid captions that merely restate what is visible. Commercial case studies can identify the client and brief when permission allows; fine-art work may need only the title, year, and process.</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[#1f211e]">Test the smallest screen first</h3>
                <p className="mt-3">Open the published preview at phone width and follow the same path a new visitor will take. Confirm that the cover loads promptly, the title wraps cleanly, tap targets remain distinct, and portrait photographs are not hidden behind controls. Then inspect a larger screen for excess empty space, unexpected crops, and captions that drift too far from the related image.</p>
                <p className="mt-3">A portfolio can use full-resolution originals for preservation while delivering responsive display files to visitors. The public page should reserve each image&apos;s space before it loads and choose an appropriately sized modern-format file rather than downloading every original at once.</p>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-[#1f211e]">Give the viewer one useful next step</h3>
                <p className="mt-3">Decide what should happen after the final photograph. A prospective client may need a contact page. An editor may need another related project. A gallery visitor may need an artist statement or exhibition history. Use one primary path instead of surrounding the work with several competing buttons.</p>
                <p className="mt-3">Changing templates should not change the underlying selection. Keep the portfolio, image order, captions, and visibility settings separate from presentation styling so you can compare layouts without rebuilding the work. After a template change, repeat the desktop and mobile review before publishing.</p>
              </div>
            </div>
            <div className="mt-8 rounded-md border border-[#d8c79f] bg-[#fbfaf7] p-5">
              <h3 className="text-lg font-semibold">Need a repeatable way to edit the complete sequence?</h3>
              <p className="mt-2 leading-7 text-[#5f594f]">
                The <Link className="font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/articles/present-photography-portfolio">photography portfolio presentation guide</Link> turns these examples into a practical review for pacing, captions, mixed orientation, desktop, and mobile.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-16 px-6 pb-16 md:px-10">
          {examples.map((example, index) => (
            <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-2 lg:items-center" key={example.name}>
              <div className={index % 2 === 1 ? "lg:order-2" : ""}>
                <div className="overflow-hidden rounded-md border border-[#ded8cc] bg-white p-3 shadow-sm">
                  <Image alt={example.imageAlt} className="h-auto max-h-[540px] w-full object-contain" height={example.imageHeight} sizes="(max-width: 1024px) 100vw, 50vw" src={example.image} width={example.imageWidth} />
                </div>
              </div>
              <div className={index % 2 === 1 ? "lg:order-1" : ""}>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#b37a1a]">Example {index + 1}</p>
                <h2 className="mt-3 text-3xl font-semibold">{example.name}</h2>
                <p className="mt-4 text-lg leading-8 text-[#5f594f]">{example.body}</p>
                <ul className="mt-5 space-y-2 text-sm text-[#4d473f]">
                  {example.principles.map((principle) => (
                    <li className="flex items-start gap-2" key={principle}><Check className="mt-0.5 size-4 shrink-0 text-[#b37a1a]" />{principle}</li>
                  ))}
                </ul>
                <Link className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1d2b22] underline decoration-[#d8a84f] underline-offset-4" href={`/photography-website-templates#${example.templateId}`}>
                  See the {example.templateName} presentation
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          ))}
        </section>

        <section className="border-y border-[#ded8cc] bg-[#f1f7f4] px-6 py-14 md:px-10">
          <div className="mx-auto max-w-7xl">
            <p className="text-sm uppercase tracking-[0.2em] text-[#b37a1a]">More presentation patterns</p>
            <h2 className="mt-3 text-3xl font-semibold">Match the layout to the viewer and the work.</h2>
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {additionalPatterns.map((pattern) => (
                <article className="rounded-md border border-[#ded8cc] bg-white p-4" key={pattern.id}>
                  <WebsiteTemplateMiniPreview isSelected={false} templateId={pattern.id} />
                  <h3 className="text-lg font-semibold">{pattern.name}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#5f594f]">{pattern.note}</p>
                  <Link className="mt-4 inline-flex text-sm font-semibold underline decoration-[#d8a84f] underline-offset-4" href={`/photography-website-templates#${pattern.id}`}>View this style</Link>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-6 py-14 md:px-10">
          <div className="mx-auto max-w-4xl border-t border-[#ded8cc] pt-10">
            <p className="text-sm uppercase tracking-[0.2em] text-[#b37a1a]">Primary sources</p>
            <h2 className="mt-3 text-3xl font-semibold">Standards behind responsive portfolio images</h2>
            <p className="mt-3 leading-7 text-[#5f594f]">The official references below explain responsive image markup, accessibility, image discovery, and delivery practices used in the portfolio review checklist.</p>
            <ul className="mt-5 space-y-3">
              {primarySources.map((source) => (
                <li key={source.href}><a className="font-semibold underline decoration-[#d8a84f] underline-offset-4" href={source.href} rel="noreferrer" target="_blank">{source.label}</a></li>
              ))}
            </ul>
          </div>
        </section>

        <section className="px-6 pb-14 md:px-10">
          <div className="mx-auto grid max-w-5xl gap-8 rounded-md bg-[#1d2b22] p-8 text-white md:grid-cols-[1fr_auto] md:items-center">
            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-[#e2b85e]">Put the idea to work</p>
              <h2 className="mt-3 text-3xl font-semibold">Build the presentation your photography needs.</h2>
              <p className="mt-3 max-w-2xl leading-7 text-white/70">Start with any PhotoView.io template, review it on desktop and mobile, and change the design without rebuilding your content.</p>
            </div>
            <Link className="inline-flex h-12 items-center gap-2 rounded-md bg-white px-6 text-sm font-semibold text-[#1d2b22] hover:bg-[#f1ece3]" href="/register">
              Start your 14-day trial
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </article>
      <SiteFooter />
    </main>
  )
}
