const APPROVED_MARKETING_IMAGE_HOSTS = new Set([
  "media.ai-fast-cdn.com",
  "media.babylovegrowth.ai",
  "csuxjmfbwmkxiegfpljm.supabase.co",
  "rgn4fum6n5kjfahz.public.blob.vercel-storage.com",
])

export const MARKETING_IMAGE_WIDTHS = [480, 720, 960, 1280, 1600, 1920] as const

export type MarketingImageWidth = (typeof MARKETING_IMAGE_WIDTHS)[number]

export function isApprovedMarketingImageWidth(value: number): value is MarketingImageWidth {
  return MARKETING_IMAGE_WIDTHS.includes(value as MarketingImageWidth)
}

export function isApprovedMarketingImageUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "https:" && !url.username && !url.password && APPROVED_MARKETING_IMAGE_HOSTS.has(url.hostname)
  } catch {
    return false
  }
}

export function marketingArticleImageUrl(value: string | null | undefined, width?: MarketingImageWidth) {
  if (!value || !isApprovedMarketingImageUrl(value)) return value || ""
  const query = new URLSearchParams({ src: value })
  if (width) query.set("w", String(width))
  return `/api/marketing/image?${query.toString()}`
}

export function buildMarketingImageSrcSet(
  value: string | null | undefined,
  widths: readonly MarketingImageWidth[] = [480, 720, 960, 1280],
) {
  if (!value || !isApprovedMarketingImageUrl(value)) return ""
  return widths
    .map((width) => `${marketingArticleImageUrl(value, width)} ${width}w`)
    .join(", ")
}

function addAttribute(tag: string, name: string, value: string) {
  if (new RegExp(`\\s${name}\\s*=`, "i").test(tag)) return tag
  const closing = tag.endsWith("/>") ? "/>" : ">"
  return `${tag.slice(0, -closing.length).trimEnd()} ${name}="${value}"${closing}`
}

export function transformMarketingArticleImages(html: string) {
  return html.replace(/<img\b[^>]*>/gi, (tag) => {
    const source = tag.match(/\ssrc\s*=\s*["']([^"']+)["']/i)?.[1]
    if (!source) return tag

    let transformed = tag
    const proxied = marketingArticleImageUrl(source)
    if (proxied !== source) {
      transformed = transformed.replace(/(\ssrc\s*=\s*)["'][^"']+["']/i, `$1"${proxied}"`)
    }

    transformed = addAttribute(transformed, "width", "1600")
    transformed = addAttribute(transformed, "height", "900")
    transformed = addAttribute(transformed, "loading", "lazy")
    transformed = addAttribute(transformed, "decoding", "async")
    return transformed
  })
}
