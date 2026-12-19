// Apply only at the public article render boundary, after the existing
// sanitization and clarity pass. Never mutate imported records or generic
// references to competitor features.
const comparisonSlug = "best-photography-website-builders"

const corrections: ReadonlyArray<readonly [string, string]> = [
  [
    "The Best Website for Photographers: Builders Compared guidance platform is well suited for photographers who want a portfolio-first website with integrated business tools. It excels for anyone who needs Lightroom publishing, private client galleries, and proofing to work together from one dashboard, instead of stitching together separate apps for editing, delivery, and sales.",
    "PhotoView.io is designed for photographers who want a portfolio-first website. It brings Lightroom Classic publishing, private galleries for sharing finished photographs, and portfolio presentation together.",
  ],
  [
    "The platform includes over 30 responsive templates, private client galleries, and live embeds that automatically update on external sites, enhancing showcase consistency.",
    "PhotoView.io includes responsive templates, private galleries, and live embeds that update as the published portfolio changes.",
  ],
  [
    "It supports scalable storage plans and custom domain options, with security features such as encryption, password protection, and automatic gallery expiration for client privacy.",
    "PhotoView.io offers storage plans, custom domains, and sharing controls for private galleries.",
  ],
  [
    "Photographers should test image quality, proofing flow, and mobile performance during trial to ensure the platform aligns with their workflow and client experience.",
    "During the trial, photographers should test image quality, publishing, private gallery sharing, and mobile presentation to confirm that PhotoView.io fits their workflow.",
  ],
]

export function correctPublicMarketingArticle(html: string, slug: string): string {
  if (slug !== comparisonSlug) return html
  return corrections.reduce((result, [before, after]) => result.replaceAll(before, after), html)
}
