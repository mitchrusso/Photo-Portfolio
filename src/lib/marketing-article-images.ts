const APPROVED_MARKETING_IMAGE_HOSTS = new Set([
  "media.ai-fast-cdn.com",
  "media.babylovegrowth.ai",
  "csuxjmfbwmkxiegfpljm.supabase.co",
])

export function isApprovedMarketingImageUrl(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === "https:" && !url.username && !url.password && APPROVED_MARKETING_IMAGE_HOSTS.has(url.hostname)
  } catch {
    return false
  }
}

export function marketingArticleImageUrl(value: string | null | undefined) {
  if (!value || !isApprovedMarketingImageUrl(value)) return value || ""
  return `/api/marketing/image?src=${encodeURIComponent(value)}`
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
