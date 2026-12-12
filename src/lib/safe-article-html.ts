import { createElement, Fragment, type ReactNode } from "react"
import { parseDocument } from "htmlparser2"

const ALLOWED_ARTICLE_TAGS = new Set([
  "a", "blockquote", "br", "code", "em", "figcaption", "figure", "h2", "h3", "h4",
  "hr", "img", "li", "ol", "p", "pre", "strong", "table", "tbody", "td", "th", "thead", "tr", "ul",
])

const VOID_ARTICLE_TAGS = new Set(["br", "hr", "img"])

type ParsedArticleNode = ReturnType<typeof parseDocument>["children"][number]

function safeArticleHref(value: string | undefined) {
  if (!value) return null
  if ((value.startsWith("/") && !value.startsWith("//")) || value.startsWith("#")) return value

  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "mailto:" ? value : null
  } catch {
    return null
  }
}

function safeArticleImageSource(value: string | undefined) {
  if (!value) return null
  if (value.startsWith("/api/marketing/image?") && !value.startsWith("//")) return value

  try {
    return new URL(value).protocol === "https:" ? value : null
  } catch {
    return null
  }
}

function numericImageDimension(value: string | undefined) {
  if (!value || !/^\d{1,5}$/.test(value)) return undefined
  return Number(value)
}

function renderArticleNode(node: ParsedArticleNode, key: string): ReactNode {
  if (node.type === "text" && "data" in node) return node.data
  if (!("name" in node) || !("attribs" in node) || !("children" in node)) return null

  const tagName = node.name.toLowerCase()
  if (!ALLOWED_ARTICLE_TAGS.has(tagName)) return null

  const children = node.children.map((child, index) => renderArticleNode(child, `${key}-${index}`))
  const props: Record<string, unknown> = { key }

  if (tagName === "a") {
    const href = safeArticleHref(node.attribs.href)
    if (!href) return createElement(Fragment, { key }, ...children)
    props.href = href
    props.rel = "nofollow noopener noreferrer"
    if (node.attribs.target === "_blank") props.target = "_blank"
    if (node.attribs.title) props.title = node.attribs.title
  }

  if (tagName === "img") {
    const src = safeArticleImageSource(node.attribs.src)
    if (!src) return null
    props.alt = node.attribs.alt || ""
    props.decoding = node.attribs.decoding === "sync" ? "sync" : node.attribs.decoding === "auto" ? "auto" : "async"
    props.height = numericImageDimension(node.attribs.height)
    props.loading = node.attribs.loading === "eager" ? "eager" : "lazy"
    props.src = src
    if (node.attribs.title) props.title = node.attribs.title
    props.width = numericImageDimension(node.attribs.width)
  }

  return createElement(tagName, props, VOID_ARTICLE_TAGS.has(tagName) ? undefined : children)
}

export function renderSafeArticleHtml(html: string) {
  const document = parseDocument(html, { decodeEntities: true })
  return document.children.map((node, index) => renderArticleNode(node, `article-node-${index}`))
}
