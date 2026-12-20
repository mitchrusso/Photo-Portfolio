import { astrophotographySearchCopy } from "./astrophotography-articles.ts"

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

// Target only observed rendered phrases. Do not run regex replacements across
// competitor descriptions, links, IDs, or subscriber content.
const searchDemandCorrections: Record<string, ReadonlyArray<readonly [string, string]>> = {
  "best-online-photo-galleries": [
    ["What should photographers know about photoview tops best online photo galleries for portfolio photographers?", "Which online photo gallery is right for your photography workflow?"],
    ["Best overall for portfolio-first work:</strong> because it presents", "For portfolio-first work:</strong> PhotoView presents"],
    ["It combines Lightroom publishing, Smart Folders for automated organization, and 30+ portfolio templates with private sharing for client delivery", "It combines Lightroom publishing, Smart Folders for organized publishing, and portfolio templates with private sharing of finished work"],
  ],
  "best-image-hosting-for-photographers": [
    ["What should photographers know about best image hosting for photographers: 7 options compared?", "Which kind of image hosting do photographers need?"],
    ["The gives in Best Image Hosting for Photographers you three categories to sort the options into:", "There are three categories of image hosting to compare:"],
  ],
  "best-online-portfolio-builders": [
    ["What should photographers know about best online portfolio builders for photographers in 2026?", "Which portfolio website builder fits your photography workflow?"],
    ["What a photographer should look for in a portfolio builder?", "What should photographers look for in a portfolio builder?"],
  ],
  "cargo-alternatives": [
    ["What should photographers know about 10 cargo alternatives for photographers with lightroom publishing?", "Which Cargo alternatives are worth testing for photographers?"],
  ],
}

export function correctPublicMarketingArticle(html: string, slug: string): string {
  const replacements = slug === comparisonSlug ? corrections : Object.hasOwn(searchDemandCorrections, slug) ? searchDemandCorrections[slug] : []
  // The replacements are exact observed sentence/heading phrases, not broad token rules.
  return replacements.reduce((result, [before, after]) => result.replaceAll(before, after), html)
}

type ArticleSearchCopy = { description: string; intro: string }

const searchDemandCopy: Record<string, ArticleSearchCopy> = {
  ...astrophotographySearchCopy,
  "best-online-photo-galleries": {
    description: "Compare online photo galleries for portfolios, private sharing, client proofing and print sales. Find the right fit for your photography workflow.",
    intro: "Choose an online photo gallery based on what viewers need to do: explore your portfolio, select client images, order prints or access an archive. PhotoView focuses on presenting finished work, Lightroom Classic publishing and live embeds. Compare the options below, then test the same gallery on a phone before moving your work.",
  },
  "best-image-hosting-for-photographers": {
    description: "Compare image hosting for photographers by portfolio presentation, private sharing, client delivery and storage. See the trade-offs before choosing.",
    intro: "Image hosting for photographers serves three different jobs: presenting a portfolio, delivering client files and keeping an archive. PhotoView focuses on the first, with private sharing and Lightroom Classic publishing. If you need proofing, print sales or backup, evaluate those tools separately. Compare the options using a real shoot and your storage requirements.",
  },
  "best-online-portfolio-builders": {
    description: "Compare photography portfolio website builders by gallery design, Lightroom publishing, mobile presentation and cost. Choose for your real workflow.",
    intro: "A photography portfolio builder should make finished work easy to publish, organize and view on a phone. Compare photography-first platforms with general website builders based on your galleries, existing editing workflow, branding and budget. Test a representative portfolio, update its image order and check whether the changes appear consistently.",
  },
  "cargo-alternatives": {
    description: "Compare Cargo Collective alternatives for photographers, from design-led websites to Lightroom publishing and private galleries. Plan a test before switching.",
    intro: "Start with why you want to leave Cargo: more layout control, faster photo publishing or a simpler portfolio workflow. PhotoView focuses on finished photographs, Lightroom Classic publishing and private galleries; general design builders serve different priorities. Before switching, test one gallery and map the existing page URLs, images and captions you need to preserve.",
  },
}

export function getPublicArticleSearchCopy(slug: string): ArticleSearchCopy | undefined {
  return Object.hasOwn(searchDemandCopy, slug) ? searchDemandCopy[slug] : undefined
}
