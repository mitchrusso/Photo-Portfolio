import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowRight } from "lucide-react"

import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { PriorityArticleGuideLinks } from "@/components/site/priority-article-guide-links"
import { ARTICLE_TOPICS, buildAnswerFirstIntroduction, buildArticleMetaDescription, getArticleTopic } from "@/lib/article-audit"
import { getPublishedMarketingArticles } from "@/lib/marketing-articles"

export const dynamic = "force-dynamic"

type TopicPageProps = { params: Promise<{ topic: string }> }

export function generateStaticParams() {
  return ARTICLE_TOPICS.map((topic) => ({ topic: topic.slug }))
}

export async function generateMetadata({ params }: TopicPageProps): Promise<Metadata> {
  const { topic: topicSlug } = await params
  const topic = ARTICLE_TOPICS.find((entry) => entry.slug === topicSlug)
  if (!topic) return {}
  return {
    alternates: { canonical: `/articles/topics/${topic.slug}` },
    description: buildArticleMetaDescription(topic.description, `${topic.label} articles for photographers`),
    title: `${topic.label} Articles for Photographers`,
  }
}

export default async function ArticleTopicPage({ params }: TopicPageProps) {
  const { topic: topicSlug } = await params
  const topic = ARTICLE_TOPICS.find((entry) => entry.slug === topicSlug)
  if (!topic) notFound()

  const articles = (await getPublishedMarketingArticles())
    .filter((article) => getArticleTopic(article).slug === topic.slug)
    .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt))
  const answerFirstIntroduction = buildAnswerFirstIntroduction({
    description: topic.description,
    slug: topic.slug,
    title: `${topic.label} articles for photographers`,
  })
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", item: "https://photoview.io/", name: "Home", position: 1 },
      { "@type": "ListItem", item: "https://photoview.io/articles", name: "Articles", position: 2 },
      { "@type": "ListItem", item: `https://photoview.io/articles/topics/${topic.slug}`, name: topic.label, position: 3 },
    ],
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <SiteHeader />
      <script dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c") }} type="application/ld+json" />
      <section className="border-b border-[#ded8cc] bg-[#f5f1ea] px-6 py-14 md:px-10">
        <div className="mx-auto max-w-5xl">
          <nav aria-label="Breadcrumb" className="flex gap-2 text-sm text-[#5f594f]"><Link className="font-semibold" href="/">Home</Link><span>/</span><Link className="font-semibold" href="/articles">Articles</Link><span>/</span><span aria-current="page">{topic.label}</span></nav>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Topic guide</p>
          <h1 className="mt-3 text-4xl font-semibold md:text-6xl">{topic.label}</h1>
          <p className="mt-5 max-w-3xl text-xl leading-9 text-[#5f594f]">{answerFirstIntroduction}</p>
        </div>
      </section>
      <PriorityArticleGuideLinks
        description={`Begin with a focused ${topic.label.toLowerCase()} guide, then explore every article in this topic.`}
        heading={`Recommended ${topic.label.toLowerCase()} guides`}
        topic={topic.slug}
      />
      <section className="px-6 py-12 md:px-10">
        <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
          {articles.map((article) => (
            <Link className="group rounded-md border border-[#ded8cc] bg-white p-6 shadow-sm hover:border-[#c5af83]" href={`/articles/${article.slug}`} key={article.slug}>
              <p className="text-xs uppercase tracking-[0.16em] text-[#8a8175]">{article.readTime}</p>
              <h2 className="mt-3 text-2xl font-semibold leading-8 group-hover:text-[#76500b]">{article.title}</h2>
              <p className="mt-3 leading-7 text-[#5f594f]">{buildArticleMetaDescription(article.description, article.title)}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">Read article <ArrowRight className="size-4" /></span>
            </Link>
          ))}
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
