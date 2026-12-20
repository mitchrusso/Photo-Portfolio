import type { MetadataRoute } from "next"
import { productTutorials } from "@/data/product-tutorials"
import { ARTICLE_TOPICS } from "@/lib/article-audit"
import { getPublishedMarketingArticles } from "@/lib/marketing-articles"
import { marketingSolutions } from "@/data/marketing-solutions"
import { photographerAudiencePath, photographerAudiences } from "@/data/photographer-audiences"
import { SUBSCRIBER_SHOWCASE_ENABLED } from "@/lib/release-flags"

const baseUrl = "https://photoview.io"

export const dynamic = "force-dynamic"
export const revalidate = 0

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const articles = await getPublishedMarketingArticles()
  const staticRoutes = [
    "",
    "/articles",
    "/tutorials",
    "/portfolio-comparison",
    "/photography-website-templates",
    "/for-photographers",
    "/pricing",
    "/about",
    "/authors/mitch-russo",
    "/editorial-standards",
    "/solutions",
    "/portfolio",
    ...(SUBSCRIBER_SHOWCASE_ENABLED ? ["/showcase"] : []),
    "/contact",
    "/ai-training-policy",
    "/accessibility",
    "/terms",
    "/license",
    "/privacy",
    "/copyright",
    "/whats-in-my-bag",
    "/trips",
  ]

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: new Date("2026-07-07"),
      changeFrequency: route === "/articles" ? "daily" as const : route === "" ? "weekly" as const : "monthly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...photographerAudiences.map(({ slug }) => ({
      url: `${baseUrl}${photographerAudiencePath(slug)}`,
      lastModified: new Date("2026-12-20"),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...articles.map((article) => ({
      url: `${baseUrl}/articles/${article.slug}`,
      lastModified: new Date(article.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.75,
    })),
    ...ARTICLE_TOPICS.map((topic) => ({
      url: `${baseUrl}/articles/topics/${topic.slug}`,
      lastModified: new Date("2026-12-05"),
      changeFrequency: "weekly" as const,
      priority: 0.72,
    })),
    ...marketingSolutions.map((solution) => ({
      url: `${baseUrl}/solutions/${solution.slug}`,
      lastModified: new Date("2026-08-14"),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...productTutorials.map((tutorial) => ({
      url: `${baseUrl}/tutorials/${tutorial.slug}`,
      lastModified: new Date("2026-07-29"),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ]
}
