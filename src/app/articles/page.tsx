import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, Search } from "lucide-react"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { PriorityArticleGuideLinks } from "@/components/site/priority-article-guide-links"
import { getArticleImage } from "@/data/article-images"
import { ARTICLE_TOPICS, buildArticleMetaDescription, getArticleTopic } from "@/lib/article-audit"
import { getPublishedMarketingArticles } from "@/lib/marketing-articles"
import {
  buildMarketingImageSrcSet,
  isApprovedMarketingImageUrl,
  marketingArticleImageUrl,
} from "@/lib/marketing-article-images"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Photography Articles and Guides From PhotoView.io",
  description: "Read practical photography articles and tutorials about portfolio websites, Lightroom publishing, mobile presentation, private sharing, and audience growth.",
  alternates: {
    canonical: "/articles",
  },
  openGraph: {
    description: "Read practical photography articles and tutorials about portfolio websites, Lightroom publishing, mobile presentation, private sharing, and audience growth.",
    title: "Photography Articles and Guides From PhotoView.io",
    type: "website",
    url: "/articles",
  },
}

export default async function ArticlesPage() {
  const articles = (await getPublishedMarketingArticles()).sort((left, right) => right.publishedAt.localeCompare(left.publishedAt))
  const topicCounts = new Map(ARTICLE_TOPICS.map((topic) => [topic.slug, articles.filter((article) => getArticleTopic(article).slug === topic.slug).length]))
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

      <nav aria-label="Article topics" className="border-b border-[#ded8cc] bg-white px-6 py-8 md:px-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-semibold">Browse every article by topic</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {ARTICLE_TOPICS.map((topic) => (
              <Link className="rounded-md border border-[#ded8cc] p-4 hover:border-[#c5af83] hover:bg-[#fbfaf7]" href={`/articles/topics/${topic.slug}`} key={topic.slug}>
                <span className="block font-semibold">{topic.label}</span>
                <span className="mt-1 block text-sm text-[#6f685d]">{topicCounts.get(topic.slug)} articles</span>
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <PriorityArticleGuideLinks
        description="These guides answer five common questions about protecting, storing, and presenting a serious body of photographic work."
        heading="Start with a popular photography publishing guide"
      />

      <section className="px-6 py-12 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-2 xl:grid-cols-3">
          {articles.map((article, index) => {
            const articleImage = getArticleImage(article.slug)
            const heroImageSource = articleImage?.src || article.heroImageUrl || ""
            const responsiveRemoteImage = isApprovedMarketingImageUrl(heroImageSource)
            const heroImageUrl = responsiveRemoteImage
              ? marketingArticleImageUrl(heroImageSource, 720)
              : marketingArticleImageUrl(heroImageSource)
            const heroImageSrcSet = responsiveRemoteImage
              ? buildMarketingImageSrcSet(heroImageSource, [480, 720, 960])
              : ""
            const heroImageAlt = articleImage?.alt || `Featured photograph for ${article.title}`

            return (
              <article
                className="min-h-[390px]"
                key={article.slug}
                style={{ containIntrinsicSize: "0 390px", contentVisibility: "auto" }}
              >
                <Link
                  aria-label={`Read ${article.title}`}
                  className="group flex h-full min-h-[390px] flex-col overflow-hidden rounded-md border border-[#ded8cc] bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-[#c5af83] hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9c6f1d]"
                  href={`/articles/${article.slug}`}
                >
                  {heroImageUrl && (
                    <div className="aspect-[16/9] overflow-hidden bg-[#f5f1ea]">
                      {responsiveRemoteImage ? (
                        // The same-origin proxy accepts only approved image hosts and bounded output widths.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          alt={heroImageAlt}
                          className="h-full w-full object-cover"
                          decoding="async"
                          fetchPriority={index === 0 ? "high" : "auto"}
                          height="540"
                          loading={index === 0 ? "eager" : "lazy"}
                          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          src={heroImageUrl}
                          srcSet={heroImageSrcSet}
                          width="960"
                        />
                      ) : articleImage ? (
                        <Image
                          alt={heroImageAlt}
                          className="h-full w-full object-cover"
                          height={articleImage.height}
                          priority={index === 0}
                          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          src={heroImageUrl}
                          width={articleImage.width}
                        />
                      ) : (
                        // The provider URL is validated as HTTPS during synchronization.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img alt={heroImageAlt} className="h-full w-full object-cover" decoding="async" height="900" loading="lazy" src={heroImageUrl} width="1600" />
                      )}
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.18em] text-[#8a8175]">
                      <span>{article.audience}</span>
                      <span>{article.readTime}</span>
                    </div>
                    <h2 className="mt-5 text-2xl font-semibold leading-tight">{article.title}</h2>
                    <p className="mt-3 flex-1 text-base leading-7 text-[#5f594f]">{buildArticleMetaDescription(article.description, article.title)}</p>
                    <div className="mt-5 flex flex-wrap gap-2">
                      {article.keywords.slice(0, 2).map((keyword) => (
                        <span className="rounded-full border border-[#e4dbcc] bg-[#fbfaf7] px-3 py-1 text-xs text-[#6f685d]" key={keyword}>
                          {keyword}
                        </span>
                      ))}
                    </div>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1d2b22] group-hover:text-[#9c6f1d]">
                      Read article or tutorial
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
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
