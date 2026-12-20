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
  articleSlugs: readonly string[]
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
    articleSlugs: ["best-travel-photography-portfolio-sites"],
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
    articleSlugs: ["best-fine-art-portfolio-sites"],
    related: [
      { href: "/photography-website-templates", label: "Explore photography website designs" },
      { href: "/solutions/private-photo-sharing-for-photographers", label: "Private photo sharing" },
      { href: "/solutions/lightroom-portfolio-website", label: "Lightroom Classic publishing" },
      { href: "/articles/best-fine-art-portfolio-sites", label: "Compare fine-art photography portfolio sites" },
    ],
  },
  {
    slug: "landscape",
    title: "Landscape Photography Portfolio Websites",
    description: "Build a landscape photography website with panoramic galleries, full-frame viewing, curated nature collections and Lightroom Classic publishing.",
    intro: "A landscape photograph needs room to breathe. Build a website around your strongest finished landscapes, from a sweeping panorama to a quiet intimate scene, with galleries that let visitors explore your work without losing the composition.",
    hero: { src: "/marketing-preview/mobile-ice-cave.webp", alt: "Mitch Russo photograph of an ice cave with blue and copper reflections", width: 765, height: 507 },
    campaign: "landscape_photography_portfolio",
    sections: [
      { heading: "Curate landscapes by place, light or theme", body: "Create distinct portfolios for mountains, coastlines, deserts, forests or abstract details. Lead with a photograph that establishes the character of the collection; remove near-duplicates and let changes in scale, color and light create a deliberate sequence." },
      { heading: "Make panoramas and verticals feel at home", body: "Choose a layout that suits the collection rather than cropping every image into the same rectangle. Check wide panoramas and vertical compositions in PhotoView's full-screen viewer on both desktop and mobile. Keep the finished original available while the visitor sees a responsive presentation." },
      { heading: "Publish the finished edit from Lightroom Classic", body: "Build a selection in the PhotoView publishing workflow after editing, then publish or republish the photographs you want in your gallery. Keep unselected exposures, alternate edits and independent backups in your existing workflow. You can also import finished exports from your computer or a watched folder." },
      { heading: "Give the landscape context without crowding the image", body: "Use a short portfolio introduction for the story of a place and selective captions for weather, season or creative intent. Add an About page for your photographic approach and link to travel stories when they bring useful context. Avoid disclosing fragile or restricted locations unnecessarily." },
    ],
    example: "See the real public landscape collections in Mitch Russo's portfolio, including Greenland and other outdoor destinations, then compare the website designs using your own representative images.",
    faqs: [
      { question: "Can I show wide panoramas without forcing a square crop?", answer: "PhotoView offers full-frame viewing and varied portfolio layouts. Preview your horizontal and vertical photographs in your chosen layout before publishing." },
      { question: "Can I group nature photographs by region?", answer: "Yes. Build separate portfolios by region, habitat, season or project and decide which appear on your published website." },
      { question: "Can I update a portfolio after editing in Lightroom Classic?", answer: "Yes. PhotoView's Lightroom Classic publishing workflow supports publishing finished selections, replacing revised files and removing unpublished work." },
      { question: "Can I use PhotoView as my main backup?", answer: "Keep an independent backup of your original photography. PhotoView is designed to store, organize and present selected finished work; it is not a substitute for a complete backup strategy." },
    ],
    articleSlugs: ["long-exposure-landscape-photography-tips", "landscape-photo-color-grading-techniques"],
    related: [
      { href: "/articles/long-exposure-landscape-photography-tips", label: "Long-exposure landscape photography tips" },
      { href: "/articles/landscape-photo-color-grading-techniques", label: "Landscape color grading techniques" },
      { href: "/solutions/lightroom-portfolio-website", label: "Lightroom Classic publishing" },
      { href: "/photography-website-templates", label: "Explore photography website designs" },
    ],
  },
  {
    slug: "wildlife",
    title: "Wildlife Photography Portfolio Websites",
    description: "Create a wildlife photography website with curated species and habitat portfolios, photo and video galleries, captions and controlled sharing.",
    intro: "Turn a season of fieldwork into a focused wildlife portfolio. PhotoView helps you present selected photographs by species, habitat, behavior or project, so visitors can appreciate the animals and their environments without navigating an entire archive.",
    hero: { src: "/marketing-preview/gallery-greenland.webp", alt: "Mitch Russo photograph of a Greenland glacier and reflective water, an example of environmental context", width: 840, height: 436 },
    campaign: "wildlife_photography_portfolio",
    sections: [
      { heading: "Build collections around wildlife and habitat", body: "Separate birds, mammals, marine life or long-term conservation projects into curated portfolios. Pair a strong subject photograph with a habitat view and a small selection of behavior or detail photographs. Choose a sequence that explains the encounter without overwhelming the viewer." },
      { heading: "Cull the burst before publishing", body: "A long burst may contain dozens of nearly identical frames. Edit in the software you trust, select the strongest expression or behavior and publish the finished photographs through Lightroom Classic or desktop import. Keep the rest of your archive and backups in your existing system." },
      { heading: "Add useful field context and protect sensitive locations", body: "Use captions to identify a species when you are confident in the identification or explain a conservation story. Avoid including precise nest, den or vulnerable species locations in public captions, filenames or other information you choose to share. Review the visible content before distributing a link." },
      { heading: "Present stills and movement in one project", body: "A short supported MP4 or MOV clip can help explain a behavior that a single photograph cannot. Mix selected clips with still photographs in a portfolio and use a private or password-protected gallery when you need to share a draft with a collaborator." },
    ],
    example: "Mitch Russo's public portfolio illustrates how a habitat or location can provide context for a series. Its Greenland landscape is shown here as an example of environmental storytelling, not as a claim that the founder has a dedicated wildlife gallery.",
    faqs: [
      { question: "Can I make separate bird and mammal portfolios?", answer: "Yes. Organize distinct species, habitats or projects into portfolios and select the collections that appear on your website." },
      { question: "Can I combine wildlife photographs and video?", answer: "Yes. PhotoView supports mixed photo and video portfolios with supported MP4 and MOV files. Both use your plan's storage allowance." },
      { question: "Can I share a preview with a conservation organization?", answer: "Yes. Use the portfolio's appropriate sharing controls, including password protection or other private access options, and verify visibility before sending the link." },
      { question: "Should I publish exact locations of vulnerable wildlife?", answer: "Avoid publishing sensitive location information that could expose animals or habitats to disturbance. Review captions and any other information available to visitors before sharing, and follow applicable local guidance." },
    ],
    articleSlugs: ["telephoto-lens-techniques-for-wildlife-photography", "wildlife-photo-culling-and-editing-workflow", "how-to-track-and-approach-wildlife-safely-for-photography"],
    related: [
      { href: "/articles/telephoto-lens-techniques-for-wildlife-photography", label: "Telephoto lens techniques for wildlife" },
      { href: "/articles/wildlife-photo-culling-and-editing-workflow", label: "Wildlife photo culling and editing" },
      { href: "/articles/how-to-track-and-approach-wildlife-safely-for-photography", label: "Approaching wildlife responsibly" },
      { href: "/solutions/private-photo-sharing-for-photographers", label: "Private photo sharing" },
      { href: "/solutions/photography-portfolio-with-video", label: "Photo and video portfolios" },
    ],
  },
  {
    slug: "astrophotography",
    title: "Astrophotography Portfolio Websites",
    description: "Create an astrophotography website for Milky Way, aurora, star trail and night-sky collections with curated galleries and full-frame viewing.",
    intro: "Give the hours spent under dark skies a permanent home. PhotoView helps night-sky photographers publish carefully selected Milky Way landscapes, auroras, star trails and other finished images in a portfolio that puts the photograph first.",
    hero: { src: "/marketing-preview/gallery-moab-night-sky.webp", alt: "Mitch Russo night-sky photograph of the Milky Way above a natural stone arch in Moab", width: 840, height: 560 },
    campaign: "astrophotography_portfolio",
    sections: [
      { heading: "Organize your night-sky work into meaningful series", body: "Separate Milky Way landscapes, aurora displays, star trails and telescope imagery when they tell different stories. Choose a strong opening image and follow it with a deliberate set of finished photographs, rather than displaying every exposure in a session." },
      { heading: "Give dark skies and fine detail the right presentation", body: "Inspect a finished night photograph in the full-screen gallery and on a phone. Choose a layout where stars and foreground silhouettes remain easy to appreciate. Display settings, compression and screen brightness can affect the viewing experience, so test representative photographs before sharing." },
      { heading: "Keep capture and processing separate from publishing", body: "Complete stacking, calibration, noise reduction and color processing in your preferred tools before you export a finished photograph. Publish from Lightroom Classic or use direct or watched-folder imports. PhotoView is a presentation platform, not an astronomical image stacking or calibration application." },
      { heading: "Tell the story of the night", body: "Use captions or a Trips / Blog page to explain a location, observing conditions, equipment or the creative decisions behind an image. A gear page can help readers understand the setup. Keep raw captures and calibration files in your independent archive, and publish the versions that communicate your work best." },
    ],
    example: "Explore founder Mitch Russo's real night-sky photography in his public portfolio, including Moab and northern lights collections. Use those galleries to evaluate the presentation of wide night landscapes and darker scenes.",
    faqs: [
      { question: "Can I publish a Milky Way or aurora portfolio?", answer: "Yes. Create separate portfolios for Milky Way, aurora, star trails or other finished night-sky photographs and choose their order and covers." },
      { question: "Does PhotoView process or stack astronomical exposures?", answer: "No. Stack, calibrate and edit your captures using your preferred tools. PhotoView is for storing selected finished work and presenting it online." },
      { question: "Can I include astronomy time-lapse clips?", answer: "Yes. Publish finished clips in supported MP4 or MOV formats alongside photographs, subject to the platform's file specifications and storage allowance." },
      { question: "Can I use my own astronomy photography domain?", answer: "Yes. Publish with a PhotoView.io address or connect a domain you already own. You can include an About page and contact information for your work." },
    ],
    articleSlugs: ["how-to-photograph-the-milky-way", "best-equipment-for-astrophotography", "how-to-photograph-the-northern-lights", "how-to-photograph-star-trails", "how-to-build-an-astrophotography-portfolio-website"],
    related: [
      { href: "/articles/how-to-photograph-the-milky-way", label: "How to Photograph the Milky Way" },
      { href: "/articles/best-equipment-for-astrophotography", label: "Best Equipment for Astrophotography" },
      { href: "/articles/how-to-photograph-the-northern-lights", label: "How to Photograph the Northern Lights" },
      { href: "/articles/how-to-photograph-star-trails", label: "How to Photograph Star Trails" },
      { href: "/articles/how-to-build-an-astrophotography-portfolio-website", label: "How to Build an Astrophotography Portfolio Website That Gets Your Work Seen" },

      { href: "/portfolio", label: "See the founder's public night-sky collections" },
      { href: "/trips", label: "Explore photography trip stories" },
      { href: "/whats-in-my-bag", label: "See Mitch's photography gear" },
      { href: "/solutions/lightroom-portfolio-website", label: "Lightroom Classic publishing" },
      { href: "/solutions/photography-portfolio-with-video", label: "Photo and video portfolios" },
    ],
  },

]

export function getPhotographerAudience(slug: string) {
  return photographerAudiences.find((audience) => audience.slug === slug)
}

export function getPhotographerAudienceForArticle(articleSlug: string) {
  return photographerAudiences.find((audience) => audience.articleSlugs.includes(articleSlug))
}

export function photographerAudiencePath(slug: string) {
  return `/photographers/${slug}`
}
