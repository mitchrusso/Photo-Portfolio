import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Search } from "lucide-react"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { getArticleImage } from "@/data/article-images"
import { getPublishedMarketingArticles } from "@/lib/marketing-articles"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Photography Articles & Tutorials | PhotoView.io",
  description:
    "Practical photography articles and step-by-step tutorials about portfolios, gallery presentation, Lightroom, mobile publishing, sharing, and growing an audience.",
  alternates: {
    canonical: "/articles",
  },
  openGraph: {
    description:
      "Practical photography articles and step-by-step tutorials about portfolios, gallery presentation, Lightroom, mobile publishing, sharing, and growing an audience.",
    title: "Photography Articles & Tutorials | PhotoView.io",
    type: "website",
    url: "/articles",
  },
}

export default async function ArticlesPage() {
  const articles = (await getPublishedMarketingArticles()).sort((left, right) => right.publishedAt.localeCompare(left.publishedAt))
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "PhotoView.io Photography Articles & Tutorials",
    description: metadata.description,
    url: "https://photoview.io/articles",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: articles.map((article, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: article.title,
        url: `https://photoview.io/articles/${article.slug}`,
      })),
    },
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <SiteHeader />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd).replace(/</g, "\\u003c") }}
        type="application/ld+json"
      />
      <section className="border-b border-[#ded8cc] bg-[#f5f1ea] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm uppercase tracking-[0.2em] text-[#b37a1a]">Articles &amp; Tutorials</p>
          <div className="mt-3 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
            <h1 className="max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">
              Useful ideas and practical how-to guidance for photographers.
            </h1>
            <p className="max-w-3xl text-lg leading-8 text-[#5f594f]">
              Explore regularly published articles and step-by-step tutorials about curating stronger portfolios,
              presenting photographs beautifully, streamlining publishing, sharing your work, and reaching the right audience.
            </p>
          </div>
        </div>
      </section>

      <section className="px-6 py-12 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2 xl:grid-cols-3">
          {articles.map((article) => {
            const articleImage = getArticleImage(article.slug)
            const heroImageUrl = articleImage?.src || article.heroImageUrl
            const heroImageAlt = articleImage?.alt || `Featured photograph for ${article.title}`

            return (
              <article className="flex min-h-[390px] flex-col overflow-hidden rounded-md border border-[#ded8cc] bg-white shadow-sm" key={article.slug}>
                {heroImageUrl && (
                  <div className="aspect-[16/9] overflow-hidden bg-[#f5f1ea]">
                    {articleImage ? (
                      <Image
                        alt={heroImageAlt}
                        className="h-full w-full object-cover"
                        height={articleImage.height}
                        sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                        src={heroImageUrl}
                        width={articleImage.width}
                      />
                    ) : (
                      // The provider URL is validated as HTTPS during synchronization.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img alt={heroImageAlt} className="h-full w-full object-cover" loading="lazy" src={heroImageUrl} />
                    )}
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.18em] text-[#8a8175]">
                    <span>{article.audience}</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h2 className="mt-5 text-2xl font-semibold leading-tight">{article.title}</h2>
                  <p className="mt-3 flex-1 text-base leading-7 text-[#5f594f]">{article.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {article.keywords.slice(0, 2).map((keyword) => (
                      <span className="rounded-full border border-[#e4dbcc] bg-[#fbfaf7] px-3 py-1 text-xs text-[#6f685d]" key={keyword}>
                        {keyword}
                      </span>
                    ))}
                  </div>
                  <Link className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1d2b22] hover:text-[#9c6f1d]" href={`/articles/${article.slug}`}>
                    Read article or tutorial
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="border-y border-[#ded8cc] bg-white px-6 py-12 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-6 rounded-md border border-[#ded8cc] bg-[#fbfaf7] p-6 shadow-sm md:grid-cols-[auto_1fr_auto] md:items-center">
          <Search className="size-8 text-[#d8a84f]" />
          <div>
            <h2 className="text-2xl font-semibold">Compare portfolio platforms before you commit.</h2>
            <p className="mt-2 text-base leading-7 text-[#5f594f]">
              See how PhotoView.io compares with Zenfolio, Pixieset, ShootProof, and Pic-Time for portfolio-first publishing.
            </p>
          </div>
          <Link className="inline-flex h-11 items-center justify-center rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white hover:bg-[#26382d]" href="/portfolio-comparison">
            View comparison
          </Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
