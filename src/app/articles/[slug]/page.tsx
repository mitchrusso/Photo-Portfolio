import { ArticleTrialCta, ArticleTrialReassurance } from "@/components/articles/article-trial-cta"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { JsonLd } from "@/components/seo/json-ld"
import { getArticleImage } from "@/data/article-images"
import { getPhotographerAudienceForArticle, photographerAudiencePath } from "@/data/photographer-audiences"
import { applyAuditedArticleCopyCorrections } from "@/data/article-copy-corrections"
import { applyArticleQuotabilityCorrections } from "@/data/article-quotability-corrections"
import { correctPublicMarketingArticle, getPublicArticleSearchCopy } from "@/data/public-marketing-copy-corrections"
import {
  ARTICLE_AUTHOR,
  buildAnswerFirstIntroduction,
  buildArticleMetaDescription,
  buildArticleMetadataTitle,
  buildArticleStructuredData,
  getArticlePrimarySources,
  getArticleNextStep,
  getArticlePresentationProfile,
  getArticleTopic,
  getRelatedArticles,
  improveArticleHtmlClarity,
  makeParagraphOpeningSelfContained,
  questionHeading,
} from "@/lib/article-audit"
import { sanitizeBabyLoveGrowthHtml } from "@/lib/babylovegrowth-content"
import { marketingArticleImageUrl, transformMarketingArticleImages } from "@/lib/marketing-article-images"
import { getMarketingArticle, getPublishedMarketingArticles } from "@/lib/marketing-articles"
import { renderSafeArticleHtml } from "@/lib/safe-article-html"

export const dynamic = "force-dynamic"

type ArticlePageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return (await getPublishedMarketingArticles()).map((article) => ({ slug: article.slug }))
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params
  const article = await getMarketingArticle(slug)

  if (!article) {
    return {}
  }

  const articleImage = getArticleImage(article.slug)
  const heroImageUrl = articleImage?.src || marketingArticleImageUrl(article.heroImageUrl)
  const metaDescription = getPublicArticleSearchCopy(article.slug)?.description ?? buildArticleMetaDescription(article.description, article.title)

  return {
    title: { absolute: buildArticleMetadataTitle(article.title, article.slug) },
    description: metaDescription,
    keywords: article.keywords,
    alternates: {
      canonical: `/articles/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: metaDescription,
      images: heroImageUrl ? [{ alt: articleImage?.alt || `Featured photograph for ${article.title}`, url: heroImageUrl }] : [],
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
    },
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const { slug } = await params
  const article = await getMarketingArticle(slug)

  if (!article) {
    notFound()
  }

  const articleImage = getArticleImage(article.slug)
  // Imported article HTML is sanitized before storage. Sanitize it again at
  // the final render boundary so legacy or manually edited rows cannot inject
  // executable markup.
  const safeArticleHtml = article.html
    ? correctPublicMarketingArticle(
        applyArticleQuotabilityCorrections(
          improveArticleHtmlClarity(
            transformMarketingArticleImages(
              applyAuditedArticleCopyCorrections(sanitizeBabyLoveGrowthHtml(article.html), article.slug) || "",
            ),
            article.title,
            article.slug,
          ),
          article.slug,
          article.title,
        ),
        article.slug,
      )
    : ""

  const heroImageUrl = articleImage?.src || marketingArticleImageUrl(article.heroImageUrl)
  const heroImageAlt = articleImage?.alt || `Featured photograph for ${article.title}`

  const searchCopy = getPublicArticleSearchCopy(article.slug)
  const articleJsonLd = buildArticleStructuredData({ ...article, heroImageUrl, description: searchCopy?.fieldTest ? searchCopy.description : article.description })
  const allArticles = await getPublishedMarketingArticles()
  const relatedArticles = getRelatedArticles(article, allArticles, 4)
  const topic = getArticleTopic(article)
  const nextStep = getArticleNextStep(article)
  const presentation = getArticlePresentationProfile(article)
  const answerFirstIntroduction = searchCopy?.intro ?? buildAnswerFirstIntroduction(article)
  const primarySources = getArticlePrimarySources(article)
  const audience = getPhotographerAudienceForArticle(article.slug)
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", item: "https://photoview.io/", name: "Home", position: 1 },
      { "@type": "ListItem", item: "https://photoview.io/articles", name: "Articles & Tutorials", position: 2 },
      { "@type": "ListItem", item: `https://photoview.io/articles/topics/${topic.slug}`, name: topic.label, position: 3 },
      { "@type": "ListItem", item: `https://photoview.io/articles/${article.slug}`, name: article.title, position: 4 },
    ],
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <SiteHeader />
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      {article.faqJsonLd && <JsonLd data={article.faqJsonLd} />}
      <article className="mx-auto max-w-4xl px-6 py-12 md:px-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[#5f594f]">
          <Link className="font-semibold hover:text-[#1f211e]" href="/">Home</Link>
          <span aria-hidden="true">/</span>
          <Link className="font-semibold hover:text-[#1f211e]" href="/articles">Articles &amp; Tutorials</Link>
          <span aria-hidden="true">/</span>
          <Link className="font-semibold hover:text-[#1f211e]" href={`/articles/topics/${topic.slug}`}>{topic.label}</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="max-w-full truncate">{article.title}</span>
        </nav>
        <header className="mt-8 border-b border-[#ded8cc] pb-8">
          <div className="flex flex-wrap gap-3 text-xs uppercase tracking-[0.18em] text-[#8a8175]">
            <span>{article.audience}</span>
            <span>{article.readTime}</span>
            <span>Edited by <Link className="font-semibold underline underline-offset-4" href="/authors/mitch-russo">{ARTICLE_AUTHOR.name}</Link></span>
            <time dateTime={article.publishedAt}>
              Published {new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "America/New_York" }).format(new Date(article.publishedAt))}
            </time>
          </div>
          <h1 className="mt-4 text-4xl font-semibold leading-tight md:text-6xl">{article.title}</h1>
          <p className="mt-5 text-xl leading-9 text-[#5f594f]">{answerFirstIntroduction}</p>
          <ArticleTrialCta />
          {article.slug === "photo-proofing" && (
            <p className="mt-5">For help with access settings, <Link className="font-semibold underline underline-offset-4" href="/articles/client-access-photo-galleries">set up a private client gallery</Link>.</p>
          )}
          {audience && <p className="mt-4 leading-7 text-[#5f594f]">Exploring PhotoView specifically? <Link className="font-semibold underline underline-offset-4" href={photographerAudiencePath(audience.slug)}>{audience.title}</Link>.</p>}
          <p className="mt-4 text-sm leading-6 text-[#6f675d]">
            PhotoView articles may use AI assistance for research, outlining, or an early draft. Mitch Russo reviews and edits every published piece for practical relevance. <Link className="font-semibold underline underline-offset-4" href="/editorial-standards">Read our editorial standards.</Link>
          </p>
        </header>

        {heroImageUrl && (
          <figure className="mt-9 overflow-hidden rounded-md border border-[#ded8cc] bg-white shadow-sm">
            {articleImage ? (
              <Image
                alt={heroImageAlt}
                className="h-auto w-full"
                height={articleImage.height}
                priority
                sizes="(max-width: 896px) 100vw, 896px"
                src={heroImageUrl}
                width={articleImage.width}
              />
            ) : (
              // The provider URL is validated as HTTPS during synchronization.
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={heroImageAlt} className="h-auto w-full" decoding="async" height="900" src={heroImageUrl} width="1600" />
            )}
            {articleImage?.caption && (
              <figcaption className="px-5 py-3 text-sm leading-6 text-[#6f675d]">{articleImage.caption}</figcaption>
            )}
          </figure>
        )}

        {searchCopy?.fieldTest && (
          <aside className="mt-9 rounded-md border border-[#ded8cc] bg-white p-6">
            <h2 className="text-xl font-semibold">Try this with a sample gallery</h2>
            <p className="mt-3 text-lg leading-8 text-[#5f594f]">{searchCopy.fieldTest}</p>
            <Link className="mt-4 inline-block font-semibold underline underline-offset-4" href="/articles/photo-proofing">See a photo proofing example and sample client email</Link>
          </aside>
        )}

        {article.sections ? (
          <div className="mt-9 space-y-10">
            {article.sections.map((section, index) => (
            <section key={section.heading}>
              <h2 className="text-2xl font-semibold">{index < 2 ? questionHeading(section.heading) : section.heading}</h2>
              <div className="mt-4 space-y-4 text-lg leading-8 text-[#5f594f]">
                {section.body.map((paragraph, paragraphIndex) => (
                  <p key={`${article.slug}-${index}-${paragraphIndex}`}>{makeParagraphOpeningSelfContained(applyArticleQuotabilityCorrections(paragraph, article.slug, article.title), article.title)}</p>
                ))}
              </div>
            </section>
            ))}
          </div>
        ) : (
          <div className="mt-9 space-y-5 text-lg leading-8 text-[#5f594f] [&_a]:font-semibold [&_a]:text-[#1d2b22] [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-[#d8a84f] [&_blockquote]:pl-5 [&_figcaption]:text-sm [&_h2]:pt-5 [&_h2]:text-3xl [&_h2]:font-semibold [&_h3]:pt-3 [&_h3]:text-2xl [&_h3]:font-semibold [&_img]:h-auto [&_img]:max-w-full [&_li]:ml-6 [&_ol]:list-decimal [&_p]:my-4 [&_table]:w-full [&_ul]:list-disc">
            {renderSafeArticleHtml(safeArticleHtml)}
          </div>
        )}

        <section className="mt-12 border-t border-[#ded8cc] pt-10">
          <p className="text-sm uppercase tracking-[0.18em] text-[#b37a1a]">{presentation.sourceEyebrow}</p>
          <h2 className="mt-2 text-2xl font-semibold">{presentation.sourceHeading}</h2>
          <p className="mt-3 max-w-3xl leading-7 text-[#5f594f]">PhotoView&apos;s primary-source list names the standards, documentation, and official guidance used to check the practical recommendations on this page.</p>
          <ul className="mt-5 space-y-3">
            {primarySources.map((source) => (
              <li key={source.href}>
                <a className="font-semibold text-[#1d2b22] underline decoration-[#d8a84f] underline-offset-4" href={source.href} rel="noreferrer" target="_blank">{source.label}</a>
              </li>
            ))}
          </ul>
        </section>

        <aside className="mt-12 rounded-md border border-[#ded8cc] bg-white p-6 shadow-sm">
          <p className="text-sm uppercase tracking-[0.18em] text-[#b37a1a]">{presentation.nextEyebrow}</p>
          <h2 className="mt-2 text-2xl font-semibold">{nextStep.heading}</h2>
          <p className="mt-3 text-base leading-7 text-[#5f594f]">{nextStep.body}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <div>
              <Link className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white hover:bg-[#26382d]" href="/register">
                Start your free trial
                <ArrowRight className="size-4" />
              </Link>
              <ArticleTrialReassurance />
            </div>
            <Link className="inline-flex h-11 items-center rounded-md border border-[#d7cec0] px-4 text-sm font-semibold text-[#1f211e] hover:bg-[#f1ece3]" href={nextStep.featureHref}>
              {nextStep.featureLabel}
            </Link>
            <Link className="inline-flex h-11 items-center rounded-md border border-[#d7cec0] px-4 text-sm font-semibold text-[#1f211e] hover:bg-[#f1ece3]" href="/pricing">
              See pricing
            </Link>
          </div>
        </aside>

        <section className="mt-12 border-t border-[#ded8cc] pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.18em] text-[#b37a1a]">{presentation.relatedEyebrow}</p>
              <h2 className="mt-2 text-2xl font-semibold">{presentation.relatedHeading}</h2>
            </div>
            <Link className="text-sm font-semibold underline underline-offset-4" href={`/articles/topics/${topic.slug}`}>See all {topic.label.toLowerCase()}</Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {relatedArticles.map((related) => (
              <Link className="group rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm hover:border-[#c5af83]" href={`/articles/${related.slug}`} key={related.slug}>
                <p className="text-xs uppercase tracking-[0.16em] text-[#8a8175]">{getArticleTopic(related).label}</p>
                <h3 className="mt-2 text-lg font-semibold leading-6 group-hover:text-[#76500b]">{related.title}</h3>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold">Read article <ArrowRight className="size-4" /></span>
              </Link>
            ))}
          </div>
        </section>
      </article>
      <SiteFooter />
    </main>
  )
}
