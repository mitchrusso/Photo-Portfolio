import { astrophotographyArticleSources } from "../data/astrophotography-articles.ts"

export const PHOTOVIEW_ORGANIZATION_SAME_AS = [
  "https://www.linkedin.com/in/mitch-russo",
  "https://www.youtube.com/@MitchRusso",
  "https://github.com/mitchrusso",
] as const

export const ARTICLE_AUTHOR = {
  name: "Mitch Russo",
  sameAs: [...PHOTOVIEW_ORGANIZATION_SAME_AS],
  url: "https://photoview.io/authors/mitch-russo",
} as const

export const ARTICLE_TOPICS = [
  {
    description: "Build, organize, and present a focused photography portfolio website.",
    label: "Portfolio websites",
    slug: "portfolio-websites",
    terms: ["portfolio", "website", "gallery", "template", "showcase", "presentation"],
  },
  {
    description: "Move finished photographs from Lightroom, Adobe Bridge, phones, and folders into PhotoView.",
    label: "Lightroom and publishing workflow",
    slug: "lightroom-publishing-workflow",
    terms: ["lightroom", "adobe", "bridge", "workflow", "upload", "sync", "folder", "import"],
  },
  {
    description: "Practical camera, editing, field, and presentation guidance for photographers.",
    label: "Photography technique",
    slug: "photography-technique",
    terms: ["camera", "lens", "portrait", "landscape", "wildlife", "editing", "exposure", "photo"],
  },
  {
    description: "Share work privately or publicly with clear controls for clients and viewers.",
    label: "Sharing and privacy",
    slug: "sharing-privacy",
    terms: ["share", "sharing", "private", "privacy", "client", "download", "watermark", "qr"],
  },
  {
    description: "Publish articles, trips, embeds, social posts, and business-ready photography pages.",
    label: "Publishing and audience",
    slug: "publishing-audience",
    terms: ["blog", "article", "trip", "social", "embed", "shopify", "audience", "business", "seo"],
  },
] as const

export type ArticleTopic = (typeof ARTICLE_TOPICS)[number]

type ArticleLike = {
  audience?: string
  description?: string
  keywords?: string[]
  slug: string
  title: string
}

export type ArticlePresentationProfile = {
  nextEyebrow: string
  relatedEyebrow: string
  relatedHeading: string
  sourceEyebrow: string
  sourceHeading: string
}

export type ArticlePrimarySource = {
  href: string
  label: string
}

type StructuredArticle = {
  description: string
  heroImageUrl: string | null
  keywords: string[]
  publishedAt: string
  slug: string
  title: string
  updatedAt: string
}

export type EditorialIssue =
  | "boilerplate-heavy"
  | "image-missing-dimensions"
  | "insufficient-primary-links"
  | "legacy-image-format"
  | "missing-question-heading"
  | "repetitive-ending"
  | "thin-content"
  | "template-heavy-structure"
  | "vague-opening"

const TITLE_MIN = 30
const TITLE_MAX = 60

function cleanTitle(value: string) {
  return value.replace(/\s+/g, " ").trim().replace(/[.:;,–—-]+$/, "")
}

function stableArticleVariant(value: string, variants = 6) {
  const checksum = [...value].reduce((total, character) => total + character.charCodeAt(0), 0)
  return checksum % variants
}

function headingSubject(title: string) {
  const clean = cleanTitle(title)
  if (clean.length <= 72) return clean
  return clean.slice(0, 72).replace(/\s+\S*$/, "").replace(/[,:;–—-]+$/, "").trim()
}

function escapeHtmlText(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
}

export function getArticlePresentationProfile(article: Pick<ArticleLike, "slug" | "title">): ArticlePresentationProfile {
  const subject = headingSubject(article.title)
  const variant = stableArticleVariant(article.slug || article.title)
  const sourceEyebrows = ["Evidence", "Documentation", "Source notes", "Research trail", "Verification", "References"]
  const nextEyebrows = ["Put it to work", "Practical next move", "From reading to publishing", "Try the workflow", "Apply the guide", "Your next decision"]
  const relatedEyebrows = ["Continue exploring", "Related guidance", "Build on this", "Another useful angle", "Keep learning", "Next in the topic"]

  return {
    nextEyebrow: nextEyebrows[variant],
    relatedEyebrow: relatedEyebrows[variant],
    relatedHeading: `More guidance related to ${subject}`,
    sourceEyebrow: sourceEyebrows[variant],
    sourceHeading: `Sources used to verify ${subject}`,
  }
}

export function diversifyArticleHtmlStructure(html: string, title: string, slug = "") {
  const subject = headingSubject(title)
  const escapedSubject = escapeHtmlText(subject)
  const variant = stableArticleVariant(slug || title)
  const labels: Record<string, string> = {
    "faq": `Questions photographers ask about ${escapedSubject}`,
    "recommended": `Continue from ${escapedSubject}`,
    "sources": `Evidence used for ${escapedSubject}`,
    "table of contents": `Inside the ${escapedSubject} guide`,
    "tl;dr": `${escapedSubject}: the short answer`,
  }

  return html.replace(/<(h2|h3)([^>]*)>\s*(tl;dr|table of contents|faq|sources|recommended)\s*<\/\1>/gi, (_match, tag: string, attributes: string, label: string) => {
    const normalized = label.toLowerCase()
    const shouldDemote = tag.toLowerCase() === "h2" && (
      (normalized === "table of contents" && variant % 2 === 0)
      || (normalized === "faq" && variant % 3 === 0)
      || (normalized === "sources" && variant % 4 === 0)
      || (normalized === "recommended" && variant % 2 === 1)
    )
    const outputTag = shouldDemote ? "h3" : tag.toLowerCase()
    return `<${outputTag}${attributes}>${labels[normalized]}</${outputTag}>`
  })
}

function cleanSentence(value: string) {
  const compact = value.replace(/\s+/g, " ").trim()
  const clean = /^[a-z]/.test(compact) ? `${compact.charAt(0).toUpperCase()}${compact.slice(1)}` : compact
  if (!/(?:\.{3}|…)\s*$/.test(clean)) return clean

  const withoutTruncatedClause = clean.replace(/,\s*(?:and\s+)?[^,]*(?:\.{3}|…)\s*$/, ".")
  return withoutTruncatedClause.replace(/\s+\S*(?:\.{3}|…)\s*$/, ".")
}

function words(value: string) {
  return cleanSentence(value).split(/\s+/).filter(Boolean)
}

function truncateWords(value: string, maximum: number) {
  const values = words(value)
  if (values.length <= maximum) return cleanSentence(value)
  return `${values.slice(0, maximum).join(" ").replace(/[,:;–—-]+$/, "")}.`
}

export function makeParagraphOpeningSelfContained(paragraph: string, subject: string) {
  const clean = cleanSentence(paragraph)
  const namedSubject = cleanTitle(subject)

  return clean
    .replace(/^It can be\.\s*/i, "Removing or altering a photographer's copyright-management information can be unlawful. ")
    .replace(/^That said,\s*/i, `The ${namedSubject} article adds one important caution: `)
    .replace(/^That is why\b/i, `The ${namedSubject} article explains why`)
    .replace(/^That last (row|step)\b/i, `The final $1 in ${namedSubject}`)
    .replace(/^That ([a-z-]+)\b/i, `The $1 in ${namedSubject}`)
    .replace(/^That\b/i, `The ${namedSubject} point`)
    .replace(/^This guide\b/i, `The ${namedSubject} guide`)
    .replace(/^This article\b/i, `The ${namedSubject} article`)
    .replace(/^This (workflow|process|approach|method|model|framework|map|pattern|structure|sequence|step|choice|combination|separation)\b/i, `The ${namedSubject} $1`)
    .replace(/^This\b/i, `The ${namedSubject} guidance`)
    .replace(/^They\b/i, `Photographers using ${namedSubject}`)
    .replace(/^It\b/i, `The ${namedSubject} approach`)
    .replace(/^These\b/i, `The ${namedSubject} recommendations`)
    .replace(/^Those\b/i, `The ${namedSubject} examples`)
    .replace(/^Such an approach\b/i, `The ${namedSubject} approach`)
}

const topicAnswerSentences: Record<ArticleTopic["slug"], string> = {
  "lightroom-publishing-workflow": "The guide explains how to move finished files, preserve organization, verify the destination, and keep the published portfolio current.",
  "photography-technique": "The guide explains the practical setup, the limits to check, and how a photographer can judge the result before repeating the method.",
  "portfolio-websites": "The guide explains how to choose the structure, check it on phones, and publish a focused presentation without rebuilding the work twice.",
  "publishing-audience": "The guide explains how to prepare the work, publish it in the right place, and confirm that viewers can understand the result.",
  "sharing-privacy": "The guide explains how to choose the audience, protect unfinished work, and give viewers one clear way to review the finished photographs.",
}

export function buildAnswerFirstIntroduction(article: ArticleLike) {
  const directAnswer = makeParagraphOpeningSelfContained(article.description || article.title, article.title)
  const topic = getArticleTopic(article)
  let introduction = `${directAnswer} ${topicAnswerSentences[topic.slug]}`

  if (words(introduction).length < 40) {
    introduction += " Photographers can use the checks on a real body of work before changing the complete website or publishing workflow."
  }

  return truncateWords(introduction, 60)
}

function truncateDescription(value: string) {
  if (value.length <= 160) return value
  const candidate = value.slice(0, 158).replace(/\s+\S*$/, "").replace(/[,:;–—-]+$/, "").trim()
  return `${candidate}.`
}

export function buildArticleMetaDescription(description: string, title: string) {
  let result = makeParagraphOpeningSelfContained(description, title)
  if (result.length < 110) {
    result = `${result.replace(/[.!?]+$/, "")}. The page explains practical steps, limits, examples, and the next decision for photographers.`
  }
  if (result.length < 110) {
    result = `${result.replace(/[.!?]+$/, "")}, with a checklist photographers can apply to finished work.`
  }
  return truncateDescription(result)
}

function truncateAtWord(value: string, maxLength: number) {
  if (value.length <= maxLength) return value
  const candidate = value.slice(0, maxLength + 1).replace(/\s+\S*$/, "").replace(/[,:;–—-]+$/, "").trim()
  return candidate.length >= TITLE_MIN ? candidate : value.slice(0, maxLength).trim()
}

export function buildArticleMetadataTitle(title: string, slug = "") {
  const original = cleanTitle(title)
  const beforeColon = cleanTitle(original.split(":")[0] || original)
  let result = beforeColon.length >= TITLE_MIN ? beforeColon : original

  result = result
    .replace(/\b(a practical|an evidence-aware|evidence-aware) guide\b/gi, "guide")
    .replace(/\s+/g, " ")
    .trim()
  result = truncateAtWord(result, TITLE_MAX)

  if (result.length < TITLE_MIN) {
    const qualifier = /photo|camera|lightroom|portfolio|gallery/i.test(result)
      ? " for Photographers"
      : " Photography Guide"
    result = truncateAtWord(`${result}${qualifier}`, TITLE_MAX)
  }

  if (result.length < TITLE_MIN && slug) {
    result = truncateAtWord(`${result} | PhotoView.io`, TITLE_MAX)
  }

  return result
}

function articleSearchText(article: ArticleLike) {
  return [article.title, article.description, article.audience, ...(article.keywords || [])]
    .filter(Boolean)
    .join(" ")
    .toLowerCase()
}

export function getArticleTopic(article: ArticleLike): ArticleTopic {
  const haystack = articleSearchText(article)
  const ranked = ARTICLE_TOPICS.map((topic, index) => ({
    index,
    score: topic.terms.reduce((score, term) => score + (haystack.includes(term) ? 1 : 0), 0),
    topic,
  })).sort((left, right) => right.score - left.score || left.index - right.index)

  return ranked[0].topic
}

function normalizedKeywords(article: ArticleLike) {
  return new Set((article.keywords || []).map((keyword) => keyword.toLowerCase().trim()).filter(Boolean))
}

export function getRelatedArticles<T extends ArticleLike>(current: T, articles: T[], limit = 4) {
  const currentTopic = getArticleTopic(current).slug
  const currentKeywords = normalizedKeywords(current)
  const targetCount = Math.max(3, Math.min(5, limit))
  const sameTopicArticles = articles
    .filter((article) => getArticleTopic(article).slug === currentTopic)
    .sort((left, right) => left.slug.localeCompare(right.slug))
  const currentIndex = sameTopicArticles.findIndex((article) => article.slug === current.slug)
  const selected: T[] = []
  const allArticles = [...articles].sort((left, right) => left.slug.localeCompare(right.slug))
  const globalIndex = allArticles.findIndex((article) => article.slug === current.slug)

  // One circular catalog neighbor guarantees that no published article is an
  // orphan, including a guide that is currently the only item in its topic.
  if (globalIndex >= 0 && allArticles.length > 1) {
    selected.push(allArticles[(globalIndex + 1) % allArticles.length])
  }

  // Relevance alone repeatedly promoted the same few articles and left other
  // valid guides without an inbound article link. Circular topic neighbors
  // preserve relevance while ensuring every guide participates in the graph.
  if (currentIndex >= 0 && sameTopicArticles.length > 1) {
    for (const offset of [1, -1, 2, -2]) {
      const candidate = sameTopicArticles[
        (currentIndex + offset + sameTopicArticles.length) % sameTopicArticles.length
      ]
      if (candidate.slug !== current.slug && !selected.some((article) => article.slug === candidate.slug)) {
        selected.push(candidate)
      }
      if (selected.length >= targetCount) return selected
    }
  }

  const relevanceMatches = articles
    .filter((article) => article.slug !== current.slug)
    .filter((article) => !selected.some((selectedArticle) => selectedArticle.slug === article.slug))
    .map((article) => {
      const sharedKeywords = [...normalizedKeywords(article)].filter((keyword) => currentKeywords.has(keyword)).length
      const score = (getArticleTopic(article).slug === currentTopic ? 10 : 0) + sharedKeywords * 3
      return { article, score }
    })
    .sort((left, right) => right.score - left.score || left.article.slug.localeCompare(right.article.slug))
    .slice(0, targetCount - selected.length)
    .map(({ article }) => article)

  return [...selected, ...relevanceMatches]
}

export function questionHeading(heading: string) {
  const clean = cleanTitle(heading)
  if (!clean) return heading
  if (/\?$/.test(heading.trim())) return heading.trim()
  if (/^(what|when|where|which|who|why|how|can|should|does|do|is|are|will)\b/i.test(clean)) return `${clean}?`
  if (/^choose\b/i.test(clean)) return `How should you ${clean.charAt(0).toLowerCase()}${clean.slice(1)}?`
  if (/^(a|an) practical\b/i.test(clean)) return `What does ${clean.toLowerCase()} look like?`
  if (/^(the )?benefits?\b/i.test(clean)) return `What are ${clean.toLowerCase()}?`
  if (/^(steps?|workflow|process|checklist)\b/i.test(clean)) return `How does the ${clean.toLowerCase()} work?`
  return `What should photographers know about ${clean.toLowerCase()}?`
}

export function improveArticleHtmlHeadings(html: string, maximumConversions = 2) {
  let converted = 0
  return html.replace(/<(h2|h3)([^>]*)>([^<]+)<\/\1>/gi, (match, tag: string, attributes: string, text: string) => {
    if (/\?\s*$/.test(text.trim())) return match
    if (/^(?:tl;dr|table of contents|faq|sources|recommended)$/i.test(text.trim())) return match
    if (/(?:\: the short answer$|^inside the .+ guide$|^questions photographers ask about |^evidence used for |^continue from )/i.test(text.trim())) return match
    if (converted >= maximumConversions) return match
    converted += 1
    return `<${tag}${attributes}>${questionHeading(text)}</${tag}>`
  })
}

export function improveArticleHtmlClarity(html: string, title: string, slug = "") {
  const maximumQuestionHeadings = 1 + stableArticleVariant(slug || title, 3)
  const improvedHeadings = improveArticleHtmlHeadings(html, maximumQuestionHeadings)
  return diversifyArticleHtmlStructure(improvedHeadings, title, slug).replace(/<p([^>]*)>([\s\S]*?)<\/p>/gi, (_match, attributes: string, paragraphHtml: string) => {
    const leadingText = paragraphHtml.match(/^(\s*)([^<]+)/)
    if (!leadingText) return `<p${attributes}>${paragraphHtml}</p>`

    const openingWhitespace = leadingText[1]
    const trailingWhitespace = leadingText[2].match(/\s+$/)?.[0] || ""
    const openingText = leadingText[2].trimEnd()
    const improvedOpening = makeParagraphOpeningSelfContained(openingText, title)
    const remainder = paragraphHtml.slice(leadingText[0].length)

    return `<p${attributes}>${openingWhitespace}${improvedOpening}${trailingWhitespace}${remainder}</p>`
  })
}

const portfolioSources: ArticlePrimarySource[] = [
  { href: "https://www.w3.org/WAI/tutorials/images/", label: "W3C Web Accessibility Initiative: Images Tutorial" },
  { href: "https://developers.google.com/search/docs/appearance/google-images", label: "Google Search Central: Image SEO best practices" },
]

const workflowSources: ArticlePrimarySource[] = [
  { href: "https://helpx.adobe.com/lightroom-classic/desktop/export-photos/exporting-photos-basic-workflow.html", label: "Adobe Lightroom Classic: Export photos" },
  { href: "https://developer.mozilla.org/en-US/docs/Web/API/File_System_API", label: "MDN Web Docs: File System API" },
]

const bridgeSources: ArticlePrimarySource[] = [
  { href: "https://helpx.adobe.com/bridge/desktop/organize-and-find-files/tag-and-find-files/add-metadata.html", label: "Adobe Bridge: Add metadata" },
  { href: "https://helpx.adobe.com/photoshop/desktop/save-and-export/save-files/save-and-open-webp-files-in-photoshop.html", label: "Adobe Photoshop: Save and open WebP files" },
  { href: "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types#webp_image", label: "MDN Web Docs: WebP image format" },
]

const cameraSources: ArticlePrimarySource[] = [
  { href: "https://cam.start.canon/en/C013/manual/html/index.html", label: "Canon EOS camera instruction manual" },
  { href: "https://helpguide.sony.net/ilc/2320/v1/en/index.html", label: "Sony interchangeable-lens camera help guide" },
]

const wildlifeSources: ArticlePrimarySource[] = [
  { href: "https://www.nps.gov/subjects/watchingwildlife/index.htm", label: "U.S. National Park Service: Watching wildlife" },
  { href: "https://www.fisheries.noaa.gov/topic/marine-life-viewing-guidelines", label: "NOAA Fisheries: Marine life viewing guidelines" },
]

const privacySources: ArticlePrimarySource[] = [
  { href: "https://www.w3.org/TR/privacy-principles/", label: "W3C: Privacy Principles" },
  { href: "https://cheatsheetseries.owasp.org/cheatsheets/User_Privacy_Protection_Cheat_Sheet.html", label: "OWASP: User Privacy Protection Cheat Sheet" },
]

const embedSources: ArticlePrimarySource[] = [
  { href: "https://help.shopify.com/en/manual/online-store/themes/theme-structure", label: "Shopify Help Center: Theme structure" },
  { href: "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe", label: "MDN Web Docs: iframe element" },
]

export function getArticlePrimarySources(article: ArticleLike): ArticlePrimarySource[] {
  if (Object.hasOwn(astrophotographyArticleSources, article.slug)) return astrophotographyArticleSources[article.slug]
  const haystack = articleSearchText(article)
  if (/embed|iframe|shopify|squarespace|webflow|wix/.test(haystack)) return embedSources
  if (/wildlife|telephoto|national park|animal/.test(haystack)) return wildlifeSources
  if (/private|privacy|password|client access|secure sharing/.test(haystack)) return privacySources
  if (/adobe bridge|webp/.test(haystack)) return bridgeSources
  if (/lightroom|adobe bridge|smart folder|file system|import|export/.test(haystack)) return workflowSources
  if (/camera|lens|exposure|portrait|landscape|culling|color grading|weather sealed|natural light/.test(haystack)) return cameraSources
  return portfolioSources
}

function countWords(html: string) {
  return html.replace(/<[^>]*>/g, " ").replace(/&[a-z0-9#]+;/gi, " ").split(/\s+/).filter(Boolean).length
}

function tagAttributes(tag: string) {
  return Object.fromEntries([...tag.matchAll(/([a-z-]+)\s*=\s*["']([^"']*)["']/gi)].map((match) => [match[1].toLowerCase(), match[2]]))
}

function isModernArticleImageSource(value: string) {
  if (/\.(?:avif|webp)(?:[?#].*)?$/i.test(value)) return true

  try {
    const url = new URL(value, "https://photoview.io")
    return url.origin === "https://photoview.io" && url.pathname === "/api/marketing/image" && url.searchParams.has("src")
  } catch {
    return false
  }
}

export function evaluateArticleEditorialQuality({ contentHtml, title }: { contentHtml: string; title: string }) {
  const issues = new Set<EditorialIssue>()
  if (countWords(contentHtml) < 800) issues.add("thin-content")

  const headings = [...contentHtml.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)]
  if (!headings.some((match) => /\?\s*(?:<[^>]+>\s*)*$/.test(match[1].replace(/<[^>]*>/g, "").trim()))) {
    issues.add("missing-question-heading")
  }
  const normalizedHeadings = headings.map((match) => match[1].replace(/<[^>]*>/g, "").trim().toLowerCase())
  const genericStructureHeadings = normalizedHeadings.filter((heading) => /^(?:tl;dr|table of contents|faq|sources|recommended)$/.test(heading))
  if (genericStructureHeadings.length >= 4) issues.add("template-heavy-structure")

  const repeatedCheckpointCount = (contentHtml.match(/apply this checkpoint to[\s\S]{0,220}?not to the topic cluster in the abstract/gi) || []).length
  if (repeatedCheckpointCount >= 2) issues.add("boilerplate-heavy")

  const externalHosts = new Set([...contentHtml.matchAll(/<a\b[^>]*href=["'](https:\/\/[^"']+)["'][^>]*>/gi)].flatMap((match) => {
    try {
      const host = new URL(match[1]).hostname.replace(/^www\./, "")
      return host === "photoview.io" || host.endsWith(".photoview.io") ? [] : [host]
    } catch {
      return []
    }
  }))
  if (externalHosts.size < 2) issues.add("insufficient-primary-links")

  const firstParagraph = [...contentHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((match) => match[1].replace(/<[^>]*>/g, "").trim())
    .find(Boolean) || ""
  if (!title.trim() || !firstParagraph || /^(this|that|these|those|they|it|such)\b/i.test(firstParagraph)) issues.add("vague-opening")

  const images = [...contentHtml.matchAll(/<img\b[^>]*>/gi)].map((match) => tagAttributes(match[0]))
  if (images.some((image) => !image.width || !image.height)) issues.add("image-missing-dimensions")
  if (images.length > 0) {
    const modernCount = images.filter((image) => isModernArticleImageSource(image.src || "")).length
    if (modernCount / images.length < 0.5) issues.add("legacy-image-format")
  }

  if (/build a cleaner portfolio without rebuilding your whole website/i.test(contentHtml)) issues.add("repetitive-ending")

  return { issues: [...issues].sort(), passes: issues.size === 0 }
}

export function publicationStateForSyndicatedArticle({
  editorialPasses,
  existingPublished,
  sourcePublished,
}: {
  editorialPasses: boolean
  existingPublished: boolean | null
  sourcePublished: boolean
}) {
  if (!sourcePublished) return false
  if (existingPublished !== null) return existingPublished
  return editorialPasses
}

export function buildArticleStructuredData(article: StructuredArticle) {
  const citations = getArticlePrimarySources(article)
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    author: {
      "@type": "Person",
      name: ARTICLE_AUTHOR.name,
      sameAs: [...ARTICLE_AUTHOR.sameAs],
      url: ARTICLE_AUTHOR.url,
    },
    citation: citations.map((source) => source.href),
    dateModified: article.updatedAt,
    datePublished: article.publishedAt,
    description: article.description,
    headline: article.title,
    image: article.heroImageUrl,
    keywords: article.keywords.join(", "),
    mainEntityOfPage: `https://photoview.io/articles/${article.slug}`,
    publisher: {
      "@id": "https://photoview.io/#organization",
      "@type": "Organization",
      name: "PhotoView.io",
      sameAs: [...PHOTOVIEW_ORGANIZATION_SAME_AS],
      url: "https://photoview.io/",
    },
  }
}

export function getArticleNextStep(article: ArticleLike) {
  if (article.slug === "build-a-photography-portfolio-with-photos-and-video") {
    return {
      body: "See how PhotoView keeps still photographs and purposeful motion together in one responsive portfolio, including poster images and mobile playback.",
      featureHref: "/solutions/photography-portfolio-with-video",
      featureLabel: "See photo and video portfolios",
      heading: "Ready to build a portfolio with still photographs and video?",
    }
  }
  if (article.slug === "present-photography-portfolio") {
    return {
      body: "Compare presentation structures with your own photographs, then review the complete sequence on desktop and mobile before publishing.",
      featureHref: "/photography-website-templates",
      featureLabel: "Explore all portfolio designs",
      heading: "Ready to choose the presentation that fits the work?",
    }
  }
  const topic = getArticleTopic(article).slug
  if (topic === "lightroom-publishing-workflow") {
    return {
      body: "Keep finishing photographs in the tools you know, then send only the selected work to PhotoView for presentation and publishing.",
      featureHref: "/solutions/lightroom-portfolio-website",
      featureLabel: "See Lightroom publishing",
      heading: "Ready to shorten the path from edit to portfolio?",
    }
  }
  if (topic === "sharing-privacy") {
    return {
      body: "PhotoView gives each portfolio its own visibility, download, watermark, and sharing controls without exposing the rest of your library.",
      featureHref: "/solutions/private-photo-sharing-for-photographers",
      featureLabel: "See private sharing",
      heading: "Ready to share the right work with the right people?",
    }
  }
  if (topic === "photography-technique") {
    return {
      body: "Put the finished photographs into a focused sequence, review it on a phone, and publish only the work that supports the story.",
      featureHref: "/photography-website-templates",
      featureLabel: "Explore portfolio designs",
      heading: "What should you do with the finished photographs?",
    }
  }
  if (topic === "publishing-audience") {
    return {
      body: "Publish a complete photography website or place a live PhotoView portfolio inside the site you already use.",
      featureHref: "/solutions/embed-photography-portfolio",
      featureLabel: "See live embeds",
      heading: "Ready to publish the work where people will see it?",
    }
  }
  return {
    body: "Choose a responsive starting design, arrange the photographs once, and preview the complete portfolio on desktop and mobile.",
    featureHref: "/solutions/photography-portfolio-with-video",
    featureLabel: "See photo and video portfolios",
    heading: "Ready to build a portfolio around the photographs?",
  }
}
