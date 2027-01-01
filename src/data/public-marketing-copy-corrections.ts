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
    ["The Best Online Photo Galleries for Photographers approach depends on whether you want proofing built into a full website platform or as a standalone tool.", "Choose between a standalone proofing tool and a website builder with integrated photo proofing."],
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
  if (slug === comparisonSlug) {
    html = html.replaceAll("The Best Photography Website Builders for Working Photographers guidance platform is well suited", "The Best Website for Photographers: Builders Compared guidance platform is well suited")
  }
  const replacements = slug === comparisonSlug ? corrections : Object.hasOwn(searchDemandCorrections, slug) ? searchDemandCorrections[slug] : []
  // The replacements are exact observed sentence/heading phrases, not broad token rules.
  return replacements.reduce((result, [before, after]) => result.replaceAll(before, after), html)
}

type ArticleSearchCopy = { description: string; intro: string; fieldTest?: string }

const searchDemandCopy: Record<string, ArticleSearchCopy> = {
  ...astrophotographySearchCopy,
  "best-photo-website-hosting": {
    description: "Compare website hosting for photographers by Lightroom Classic publishing, private client proofing, mobile presentation and annual costs.",
    intro: "Compare hosts by publishing one gallery and updating a single frame. Check how quickly the change appears on your website and any embedded galleries. If you also send proofs, ask a reviewer to pick a photograph on a phone and leave a note.",
  },
  "weebly-alternatives-for-photographers": {
    description: "Compare Weebly alternatives for photographers who need Lightroom publishing, mobile portfolios and private galleries for client selections.",
    intro: "Before moving a photography website from Weebly, choose a portfolio and a private client gallery to recreate. Check the public page on a phone, then test whether a client can select a photo and leave a note. PhotoView includes those proofing features on every plan.",
  },
  "best-photo-portfolio-templates": {
    description: "Compare photo portfolio templates for wedding, travel and fine art photography. Test mobile layouts, private client proofing and accessibility.",
    intro: "Try a wide landscape, a vertical portrait and a sequence of related frames in each template. Check how the images crop on a phone. If you also share assignments with clients, test the private proofing view separately from the public portfolio.",
  },
  "wix-alternatives-for-photographers": {
    description: "Compare Wix alternatives for photographers by Lightroom publishing, private photo proofing, portfolio design and print fulfillment.",
    intro: "If clients choose photographs for retouching, test a gallery before you move your Wix site. PhotoView includes photo proofing on every plan. Have a client select a frame and leave a note, then look for both in your dashboard. If you sell prints, test the ordering process separately.",
  },
  "squarespace-alternatives-for-photographers": {
    description: "Compare Squarespace alternatives for photographers by private client proofing, Lightroom publishing, gallery design and starting price.",
    intro: "Start with the job that takes the most time on your Squarespace site. If you export edits and collect client picks by email, try publishing from Lightroom Classic to PhotoView and enabling selections on a private portfolio. For print sales, compare checkout and lab costs before you switch.",
  },
  "photo-proofing": {
    description: "Learn how to send private photo proofs, collect client selections and retouching notes, and confirm the final files with a sample client email.",
    intro: "Photo proofing lets a client choose which photographs you finish. Start with a private gallery of edited previews, give each frame a stable number and ask for a specific number of picks. The example below follows a portrait assignment from the first preview to four delivered files.",
  },
  "client-access-photo-galleries": {
    fieldTest: "Send a test message to yourself with the gallery link, the deadline and one action. Open it from your phone’s email app. Can you get from that message to a particular photograph without signing in as the photographer? If a password is required, send it through a separate channel.",
    description: "Set up an online photo gallery for clients, test private access on a phone and give clear instructions for choosing proofs or viewing finished photos.",
    intro: "When you send an online photo gallery for clients, put the next step beside the link. A portrait client might need to choose five proofs by Friday. A family receiving finished photographs needs to know how to view them and how long the link will work. Open the link on a phone while signed out before you send either message.",
  },
  "pixieset-alternatives": {
    fieldTest: "Give two reviewers the same three sample frames. Ask each to select one and leave a different note. In PhotoView, use separate browsers for the two reviews. Check that you can tell whose pick is whose. If your studio sells prints, repeat the exercise with a sample order in the store you plan to use.",
    description: "Compare Pixieset alternatives for client proofing, portfolio websites and print sales. Test a sample gallery before moving your photography business.",
    intro: "Choose a Pixieset alternative by following one job from upload to delivery. If clients choose images for retouching, try a PhotoView trial with a sample portfolio. Enable selections and notes, submit a test choice on your phone and find it in the dashboard. If print orders drive your income, walk through checkout, lab costs and fulfillment before switching.",
  },
  "smugmug-alternatives": {
    fieldTest: "Make a short list of galleries that people still visit. Include a bookmarked client link, a photograph embedded in a blog post and a portfolio page that gets search traffic. Record the destination of each before moving your domain, then retest the links before closing the old account.",
    description: "Compare SmugMug alternatives for photography portfolios, private galleries and print sales. Check image order, captions and old links before switching.",
    intro: "Start a SmugMug migration with one small gallery that includes a vertical photograph, a panorama and a captioned image. Compare the order and crops on a phone, then check a link you previously sent to a client. For a portfolio, try publishing a revision from Lightroom Classic in PhotoView. For a print business, compare the margin on an actual order.",
  },
  "best-photography-website-builders": {
    fieldTest: "Change the cover image and move the last photograph to the first position. Check the live gallery and any embedded copy from another browser. Count how many places you had to edit. A builder that looks good on launch day should also make next Friday’s update easy.",
    description: "Choose a photography website builder by testing mobile crops, Lightroom publishing, private galleries and the cost of running your site for a year.",
    intro: "Give each photography website builder the same test. Publish a portrait, a wide landscape and a detailed photograph, then replace one image and check the result on a phone. Time the update. If you publish weekly, a five-minute difference adds up to more than four hours a year. Compare that time alongside the annual cost of storage, a domain and any selling fees.",
  },
  "best-password-protected-photo-galleries": {
    fieldTest: "Try three visits to the same sample gallery. First use the link alone, then use the password, then revisit after you withdraw access. Record what a new viewer can see each time. Revoking a link cannot recover a copy someone already downloaded.",
    description: "Compare password-protected photo galleries for client work. Test who can open a link, what visitors can download and how to close access after delivery.",
    intro: "A useful test for a password-protected photo gallery starts with a forwarded link. Open it in a signed-out browser, try the wrong password and check what appears before entry. After signing in, check which photographs and download options are visible. Finally, revoke access to a sample gallery and try the old link again.",
  },
  "best-online-photo-galleries": {
    description: "Compare online photo galleries for portfolios, private sharing, client proofing and print sales. Find the right fit for your photography workflow.",
    intro: "Choose an online photo gallery based on what viewers need to do: explore your portfolio, select client images, order prints or access an archive. PhotoView includes photo proofing, Lightroom Classic publishing and live embeds. Test the same gallery on a phone and check how client picks appear in your dashboard.",
  },
  "best-image-hosting-for-photographers": {
    description: "Compare image hosting for photographers by portfolio presentation, private sharing, client delivery and storage. See the trade-offs before choosing.",
    intro: "PhotoView lets you publish from Lightroom Classic, share a private gallery and collect client picks and notes on every plan. Try a sample shoot and check how easily you can match the selected photographs to the originals. Compare print fulfillment and backup options separately.",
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
