export const marketingArticleRedirects = [
  {
    destination: "/solutions/private-photo-sharing-for-photographers",
    slug: "photo-portfolio-website-vs-client-proofing-gallery",
  },
  {
    destination: "/articles/one-photo-dashboard-multiple-websites-shopify-embeds",
    slug: "embed-a-photography-portfolio-on-your-existing-website",
  },
  {
    destination: "/solutions/mobile-photography-portfolio",
    slug: "mobile-photo-import-for-photographers",
  },
  {
    destination: "/solutions/lightroom-portfolio-website",
    slug: "lightroom-to-online-photo-portfolio-workflow",
  },
  {
    destination: "/portfolio-comparison",
    slug: "best-photo-gallery-platform-for-portfolio-first-photographers",
  },
] as const

export const retiredMarketingArticleSlugs = new Set<string>(marketingArticleRedirects.map((entry) => entry.slug))
