type AudienceLink = { href: string; label: string }

type PhotographerAudience = {
  slug: string
  title: string
  description: string
  intro: string
  hero: { src: string; alt: string; width: number; height: number }
  campaign: string
  sections: readonly { heading: string; body: string }[]
  example: string
  faqs: readonly { question: string; answer: string }[]
  comparisonSlug: string
  related: readonly AudienceLink[]
}

// Public marketing copy only. Keep the comparison articles at their original URLs.
export const photographerAudiences: readonly PhotographerAudience[] = [
  {
    slug: "travel",
    title: "Travel Photography Portfolio Websites",
    description: "Build a travel photography website with curated destination galleries, trip stories, video and Lightroom Classic publishing. Share your finished work online.",
    intro: "Give each journey a home rather than letting its photographs disappear into a camera roll. PhotoView.io connects curated destination galleries, travel stories, and selected video in one photography website you can update as your work evolves.",
    hero: { src: "/marketing-preview/myanmar-temple.webp", alt: "Mitch Russo photograph of a Myanmar temple rising through morning mist", width: 798, height: 513 },
    campaign: "travel_photography_portfolio",
    sections: [
      { heading: "Organize your journeys by place or story", body: "Create a gallery for a destination, a neighborhood, an expedition, or a recurring theme. Lead with an establishing photograph, follow with details and people, and remove repetitions so each sequence gives visitors a reason to continue. Keep a broader collection in your library and publish the photographs that tell the story." },
      { heading: "Tell the story beyond the frame", body: "Add a Trips / Blog page for field notes, the circumstances behind a photograph, or a travel essay. Use captions to give an unfamiliar place context. Place short MP4 or MOV clips alongside still photographs when motion adds something the photographs cannot convey." },
      { heading: "Update the site when you return from a trip", body: "Choose your finished photographs in Lightroom Classic and publish them through PhotoView's plugin. Republish a revised selection or remove work from your published collection. You can also upload from a computer or phone, or use a watched export folder. Your public gallery stays separate from your unfinished work." },
      { heading: "Design for travelers viewing on a phone", body: "Check each destination gallery on a phone before publishing. A vertical photograph should have space, and a wide landscape should be easy to see in the full-screen viewer. Put your strongest destination galleries on the homepage, and use a contact page when a reader wants to ask about your work." },
    ],
    example: "Explore Mitch Russo's actual travel galleries to see how photographs can be grouped by place and viewed as individual collections. Use the example as a starting point for your own destination-led website.",
    faqs: [
      { question: "Can I create separate galleries for each destination?", answer: "Yes. Create separate portfolios for countries, regions, trips, or subjects. Choose a cover, order photographs, add captions, and select the collections you want visitors to see." },
      { question: "Can I publish both travel stories and video?", answer: "Yes. PhotoView supports Trips / Blog pages as well as mixed photo-and-video portfolios with supported MP4 and MOV files. Video and photographs use your plan's storage allowance." },
      { question: "Do I need to move my whole photography library?", answer: "No. Start with a curated set of finished photographs. PhotoView is a presentation and publishing platform rather than a replacement for your image editor or your independent backup workflow." },
      { question: "Can I use my own travel photography domain?", answer: "Yes. You can connect a domain you already own or use a PhotoView.io address when publishing your website." },
    ],
    comparisonSlug: "best-travel-photography-portfolio-sites",
    related: [
      { href: "/trips", label: "See travel stories" },
      { href: "/solutions/photography-portfolio-with-video", label: "Photo and video portfolios" },
      { href: "/solutions/lightroom-portfolio-website", label: "Lightroom Classic publishing" },
      { href: "/articles/best-travel-photography-portfolio-sites", label: "Compare travel photography portfolio sites" },
    ],
  },
  {
    slug: "fine-art",
    title: "Fine Art Photography Websites and Portfolios",
    description: "Create a fine art photography website with curated series, full-frame presentation, captions and private previews. Build a portfolio for your finished work.",
    intro: "Let the work speak before the interface does. PhotoView.io helps fine-art photographers organize finished images into intentional series, preserve the visual rhythm of their work, and show collectors, curators, and visitors a focused portfolio.",
    hero: { src: "/marketing-preview/sunset-panorama.webp", alt: "Panoramic landscape photograph by Mitch Russo", width: 1000, height: 450 },
    campaign: "fine_art_photography_portfolio",
    sections: [
      { heading: "Build collections around a visual idea", body: "Choose a theme such as isolation, movement, light, texture, or a particular place. Give each series its own portfolio and a short statement. Select images that reinforce the idea, and arrange them for visual continuity rather than the order they were captured." },
      { heading: "Give every photograph its own space", body: "A panoramic image and a small vertical detail need different amounts of room. Explore PhotoView's portfolio layouts and full-screen viewing to check both compositions. Keep monochrome and color series separate where that supports the work instead of forcing photographs into an identical crop." },
      { heading: "Make it easy for curators to understand the work", body: "Pair a selected series with captions, an About page, a concise artist statement, and a contact page. A curator should be able to understand the visual premise and reach you directly. Avoid distracting banners or lengthy descriptions on every photograph." },
      { heading: "Share a considered preview", body: "Create a private or password-protected portfolio for a selected audience; verify what is visible before distributing the link. Keep your public work available through your website, and use a separate gallery when an exhibition or collaborative project is not ready for everyone." },
    ],
    example: "See Mitch Russo's public portfolio and compare the presentation designs before choosing a layout for your own fine-art series. Test a representative panoramic, vertical, and square photograph rather than choosing a layout from a single image.",
    faqs: [
      { question: "Can I mix panoramic, vertical, and square photographs?", answer: "Yes. PhotoView supports photographs with different aspect ratios and offers full-frame viewing. Preview your chosen layout on desktop and mobile to make sure the complete series reads well." },
      { question: "Can I show monochrome and color work separately?", answer: "Yes. Create independent portfolios for distinct bodies of work and choose which collections appear on your website." },
      { question: "Can I share a private preview with a curator?", answer: "Yes. Choose the appropriate sharing controls for a selected portfolio, such as password protection or private access, and verify the viewing experience before sharing." },
      { question: "Does PhotoView sell and fulfill fine-art prints?", answer: "PhotoView focuses on presenting finished photography. It does not provide built-in print sales, fulfillment, or licensing checkout. Keep any separate sales workflow you already use, and use your PhotoView site to showcase the work and invite inquiries." },
    ],
    comparisonSlug: "best-fine-art-portfolio-sites",
    related: [
      { href: "/photography-website-templates", label: "Explore photography website designs" },
      { href: "/solutions/private-photo-sharing-for-photographers", label: "Private photo sharing" },
      { href: "/solutions/lightroom-portfolio-website", label: "Lightroom Classic publishing" },
      { href: "/articles/best-fine-art-portfolio-sites", label: "Compare fine-art photography portfolio sites" },
    ],
  },
]

export function getPhotographerAudience(slug: string) {
  return photographerAudiences.find((audience) => audience.slug === slug)
}

export function getPhotographerAudienceForComparison(articleSlug: string) {
  return photographerAudiences.find((audience) => audience.comparisonSlug === articleSlug)
}

export function photographerAudiencePath(slug: string) {
  return `/photographers/${slug}`
}
