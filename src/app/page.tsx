import { ClientProofingShowcase } from "@/components/site/client-proofing-showcase"
import type { Metadata } from "next"
import { HomeHero } from "@/components/site/home-hero"
import { MobileHomepage } from "@/components/site/mobile-homepage"
import { HomeVideoShowcase } from "@/components/site/home-video-showcase"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { SettingsCapabilitiesShowcase } from "@/components/site/settings-capabilities-showcase"
import { ThirdPartyValidationStrip } from "@/components/site/third-party-validation-strip"
import { PriorityArticleGuideLinks } from "@/components/site/priority-article-guide-links"
import { WebsiteTemplateMiniPreview } from "@/components/portfolio/website-template-mini-preview"
import { marketingFaqs, marketingFaqStructuredData } from "@/data/marketing-faqs"
import { TestimonialCarousel } from "@/components/testimonials/testimonial-carousel"
import { getFeaturedPublicTestimonials } from "@/lib/public-testimonials"
import { ARTICLE_AUTHOR, PHOTOVIEW_ORGANIZATION_SAME_AS } from "@/lib/article-audit"
import { ARCHIVE_PLAN_USAGE_SUMMARY, ARCHIVE_PRICING_SUMMARY } from "@/lib/archive-storage"
import { SELECTABLE_WEBSITE_TEMPLATE_IDS, type WebsiteTemplate } from "@/lib/website-builder-rules"
import {
  Aperture,
  ArrowRight,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Code2,
  GalleryHorizontalEnd,
  Globe2,
  Gauge,
  GripVertical,
  Images,
  Layers3,
  LayoutTemplate,
  Link2,
  LockKeyhole,
  Megaphone,
  MonitorSmartphone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Smartphone,
  TimerReset,
  UploadCloud,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { FaLinkedinIn } from "react-icons/fa"
import {
  SiFacebook,
  SiInstagram,
  SiPinterest,
  SiTiktok,
  SiX,
  SiYoutube,
} from "react-icons/si"

const pageTitle = "Photography Website & Portfolio Builder | PhotoView.io"
const pageDescription = "Build a photography website for finished photos and video with portfolios, blogs, trip reports, gear pages, social campaigns, and a 14-day PhotoView trial."

export const dynamic = "force-dynamic"

const includedFeatureGroups = [
  {
    eyebrow: "Publish",
    title: "A complete photography website",
    features: [
      "Website hosting and SSL included",
      `${SELECTABLE_WEBSITE_TEMPLATE_IDS.length} responsive photography templates`,
      "Custom domains plus your PhotoView.io address",
      "About, Contact, Trips / Blog, articles, and custom pages",
      "Unlimited website drafts and one included live website",
    ],
  },
  {
    eyebrow: "Bring work in",
    title: "Finished photographs, without busywork",
    features: [
      "Photo and video portfolios",
      "Lightroom Classic and Adobe Bridge imports, including Publish Service sync",
      "Phone uploads and watched Smart Folders",
      "A central library shared across your websites",
      "Original files preserved securely",
      "Optional private Archive with integrity checks and 30-day deleted-file recovery",
    ],
  },
  {
    eyebrow: "Protect and share",
    title: "Controls for every audience",
    features: [
      "Private links, passwords, and email verification",
      "Client photo selections, private notes, and completed-review notifications",
      "Watermarks, lightweight favorites, and download controls",
      "Live embeds that stay current when your portfolio changes",
      "Full-screen desktop and mobile presentation",
      "Mobile companion links for selected portfolios",
    ],
  },
  {
    eyebrow: "Grow and get help",
    title: "Useful tools, not a marketing maze",
    features: [
      "Email signup forms from your existing email provider",
      "Portfolio SEO titles and descriptions",
      "Social campaign designer and scheduler",
      "Guided tours and support email",
      "Additional live websites using the same photo library",
    ],
  },
] as const

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: pageDescription,
  openGraph: {
    description: pageDescription,
    images: [{ alt: "PhotoView.io photography portfolio website builder", height: 630, url: "/opengraph-image", width: 1200 }],
    siteName: "PhotoView.io",
    title: pageTitle,
    type: "website",
    url: "https://photoview.io/",
  },
  title: pageTitle,
  twitter: {
    card: "summary_large_image",
    description: pageDescription,
    images: ["/opengraph-image"],
    title: pageTitle,
  },
}

const homePageStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@id": "https://photoview.io/#organization",
      "@type": "Organization",
      founder: { "@type": "Person", name: ARTICLE_AUTHOR.name, sameAs: [...ARTICLE_AUTHOR.sameAs], url: ARTICLE_AUTHOR.url },
      name: "PhotoView.io",
      sameAs: [...PHOTOVIEW_ORGANIZATION_SAME_AS],
      url: "https://photoview.io/",
    },
    {
      "@id": "https://photoview.io/#website",
      "@type": "WebSite",
      name: "PhotoView.io",
      publisher: { "@id": "https://photoview.io/#organization" },
      url: "https://photoview.io/",
    },
    {
      "@id": "https://photoview.io/#software",
      "@type": "SoftwareApplication",
      applicationCategory: "Photography Website Builder",
      description: pageDescription,
      featureList: [
        "Secure photo and video storage",
        `${SELECTABLE_WEBSITE_TEMPLATE_IDS.length} responsive photography website templates`,
        "Website hosting and SSL",
        "Lightroom Classic plugin",
        "Adobe Bridge imports",
        "Phone uploads and Smart Folder imports",
        "Live website embeds",
        "Custom domains",
        "Email signup form integrations",
        "Portfolio SEO titles and descriptions",
        "Trips, blog, article, and custom pages",
        "Affiliate-ready What's in My Bag gear pages",
        "Multiple websites from one central photo library",
        "Social campaign design, scheduling, and eligible direct publishing",
        "MP4 and MOV video portfolios",
        "Desktop and mobile portfolio presentation",
        "Private sharing, favorites, watermark, and download controls",
      ],
      name: "PhotoView",
      offers: {
        "@type": "Offer",
        availability: "https://schema.org/InStock",
        category: "Annual subscription",
        description: "Starter plan billed annually. Every feature is included, with a 14-day trial and no charge until day 14.",
        price: "39.99",
        priceCurrency: "USD",
        url: "https://photoview.io/register",
      },
      operatingSystem: "All",
      url: "https://photoview.io/",
    },
    {
      "@id": "https://photoview.io/#webpage",
      "@type": "WebPage",
      description: pageDescription,
      isPartOf: { "@id": "https://photoview.io/#website" },
      mainEntity: { "@id": "https://photoview.io/#software" },
      name: pageTitle,
      url: "https://photoview.io/",
    },
  ],
}

const productShots = [
  { label: "Destination Portfolio", image: "/marketing-preview/gallery-sloss-furnaces.webp", count: "24 images" },
  { label: "Travel Collection", image: "/marketing-preview/gallery-brazil.webp", count: "36 images" },
  { label: "Fine Art Series", image: "/marketing-preview/gallery-moab-night-sky.webp", count: "18 images" },
  { label: "Mobile Portfolio", image: "/marketing-preview/gallery-greenland.webp", count: "12 images" },
]

const featureCards = [
  {
    icon: Images,
    title: "Multiple portfolio galleries",
    body: "Create separate portfolios for travel, landscape, street, wildlife, fine art, family collections, or any curated series, each with its own cover, order, visibility, and sharing controls.",
  },
  {
    icon: MonitorSmartphone,
    title: "Show photographs and motion together",
    body: "Present photographs and video in the same curated portfolio, with responsive playback, poster thumbnails, full-screen viewing, and no distracting third-party branding.",
  },
  {
    icon: ShieldCheck,
    title: "Curate without losing your work",
    body: "Choose covers, reorder images, hide weaker photos, write captions, and keep originals protected while showing only the version of the portfolio you want visitors to see.",
  },
  {
    icon: Smartphone,
    title: "Direct phone import",
    body: "Choose photographs, MP4 files, and MOV files from a mobile device, import only the keepers, then arrange, hide, move, download, or share them with the same familiar controls.",
  },
  {
    icon: Code2,
    title: "Embed anywhere",
    body: "Copy one block of code to place a PhotoView.io portfolio or full gallery grid inside an existing website without rebuilding the photographer's whole site.",
  },
  {
    icon: LayoutTemplate,
    title: "Build a complete photography website",
    body: "Choose a visual style, work beside a live responsive canvas, and build a site with your own hero, portfolios, galleries, About page, gear, trips, articles, contact form, colors, type, and personal PhotoView.io address. Your website header can use a photograph or an uploaded looping MP4 video.",
  },
  {
    icon: CalendarClock,
    title: "Run an automated social campaign",
    body: "Turn curated photographs into a complete campaign with designed layouts, custom messages, calls to action, destination links, exact photo selection, multiple connected accounts, and a schedule you approve before anything publishes.",
  },
  {
    icon: UploadCloud,
    title: "Import from the tools you already use",
    body: "Bring work in from a phone, publish through the Lightroom plugin, or watch a desktop export folder used by Capture One, Photoshop, Affinity, Photo Mechanic, DxO, or ON1.",
  },
]

const comparisonRows = [
  {
    area: "Best fit",
    photoViewPro: "Passionate photographers publishing a carefully selected body of work",
    smugMug: "Photographers who want unlimited JPEG storage, delivery, and print sales",
    zenfolio: "Studios that need proofing, sales, marketing, booking, and client workflows",
    photoShelter: "Individual photographers who want a website, storage, delivery, proofing, and image sales",
  },
  {
    area: "Relevant price",
    photoViewPro: "$3.99/month for 5 GB or $5.99/month for 20 GB. Larger storage plans are also available.",
    smugMug: "$23.50/month billed annually ($282/year) for the Portfolio plan",
    zenfolio: "$7/month billed annually ($84/year) for Basic; $9 month-to-month",
    photoShelter: "$10/month billed annually ($120/year) for Basic; Standard is $25/month and Pro is $45/month when billed annually",
  },
  {
    area: "Storage approach",
    photoViewPro: "Sensible tiers from 5 to 150 GB shared by published work and the optional private Archive",
    smugMug: "Unlimited full-resolution JPEG storage; RAW storage is a paid add-on",
    zenfolio: "15 GB Basic, 150 GB Professional, unlimited JPEG on Advanced",
    photoShelter: "4 GB Basic, 100 GB Standard, and 500 GB Pro, with additional storage available",
  },
  {
    area: "Private source-file Archive",
    photoViewPro: `${ARCHIVE_PRICING_SUMMARY} ${ARCHIVE_PLAN_USAGE_SUMMARY}`,
    smugMug: "RAW storage is offered separately; check current storage pricing, file support, and limits",
    zenfolio: "Check the current plan for RAW or source-file support, storage pricing, and limits",
    photoShelter: "Check the current plan for source-file support, storage pricing, and limits",
  },
  {
    area: "Portfolio presentation",
    photoViewPro: `${SELECTABLE_WEBSITE_TEMPLATE_IDS.length} distinctive website templates, cinematic desktop viewing, and clean vertical and horizontal mobile lightboxes`,
    smugMug: "Professional portfolio or storefront with customizable templates",
    zenfolio: "Website and client-gallery templates designed for proofing and selling",
    photoShelter: "Nine customizable, responsive templates paired with public, protected, and private galleries",
  },
  {
    area: "Website builder",
    photoViewPro: "Included at every tier with a live canvas, editable sections, flexible pages, a personal PhotoView.io address, and one uploaded MP4 Hero video",
    smugMug: "Customizable website templates on Portfolio and Pro",
    zenfolio: "Custom website, domain, and logo included on all plans",
    photoShelter: "Responsive website templates, a custom domain, and Instagram, WordPress, Vimeo, and Tumblr integrations",
  },
  {
    area: "Getting photographs in",
    photoViewPro: "Direct phone selection, Lightroom Plugin, and watched desktop export folders",
    smugMug: "Lightroom integration plus automatic upload through SmugMug apps",
    zenfolio: "Lightroom plugin, uploader app, and gallery organization tools",
    photoShelter: "Lightroom and Photo Mechanic plugins plus desktop and web uploaders",
  },
  {
    area: "Guided help",
    photoViewPro: "Contextual Edit Hints, guided Tours, and contact support available 24/7 for questions, comments, or suggestions",
    smugMug: "24/7 live human support",
    zenfolio: "24/7 support plus AI gallery creation and tagging",
    photoShelter: "Help resources plus access to independent PhotoShelter Certified Consultants for setup and design",
  },
  {
    area: "Sharing beyond the platform",
    photoViewPro: "Embeddable portfolios plus designed, multi-account social campaigns with exact scheduling and direct publishing for eligible connected accounts",
    smugMug: "Gallery delivery, QR codes, downloads, and storefront sharing",
    zenfolio: "Client galleries, SMS delivery, invitations, and marketing tools",
    photoShelter: "Public, password-protected, and private galleries with integrated SEO and social sharing",
  },
  {
    area: "Proofing and commerce",
    photoViewPro: "Client yes/no selections, private notes, completed-review notifications, and a Client Proofs template. Contracts, invoicing, and print sales are not included.",
    smugMug: "Print and digital sales, fulfillment, pricelists, packages, and client favoriting",
    zenfolio: "Proofing, print and digital sales, booking, payments, and studio management",
    photoShelter: "Print, product, download, and license sales on every tier; client proofing on Standard and Pro",
  },
]

const storageTiers = [
  ["Starter", "5 GB storage", "$3.99/mo or $39.99/year"],
  ["Growth", "20 GB storage", "$5.99/mo or $59.99/year"],
  ["Studio", "50 GB storage", "$7.99/mo or $79.99/year"],
  ["Premier", "150 GB storage", "$11.99/mo or $119.99/year"],
  ["Custom", "More than 150 GB", "Contact us"],
]

const mobilePreviewImages = {
  portrait: "/marketing-preview/mobile-tree-milky-way.webp",
  landscape: "/marketing-preview/mobile-ice-cave.webp",
}

const socialPlatforms = [
  { label: "Facebook", icon: SiFacebook, className: "bg-[#1877f2]" },
  { label: "Instagram", icon: SiInstagram, className: "bg-gradient-to-br from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]" },
  { label: "LinkedIn", icon: FaLinkedinIn, className: "bg-[#0a66c2]" },
  { label: "Pinterest", icon: SiPinterest, className: "bg-[#e60023]" },
  { label: "X", icon: SiX, className: "bg-black" },
  { label: "TikTok", icon: SiTiktok, className: "bg-[#111111]" },
  { label: "YouTube", icon: SiYoutube, className: "bg-[#ff0000]" },
]

const homepageWebsiteTemplates: Array<{ id: WebsiteTemplate; label: string }> = [
  { id: "scroll-stack", label: "Scroll stack" },
  { id: "kinetic-headline", label: "Kinetic headline" },
  { id: "atelier-split", label: "Atelier split" },
  { id: "triptych-stage", label: "Triptych stage" },
  { id: "commercial-casebook", label: "Commercial casebook" },
  { id: "studio-split", label: "Studio split" },
  { id: "swiss-sequence", label: "Swiss sequence" },
  { id: "object-stage", label: "Object stage" },
  { id: "specimen-wall", label: "Specimen wall" },
  { id: "quiet-sequence", label: "Quiet sequence" },
  { id: "acclaim-portfolio", label: "Acclaim portfolio" },
  { id: "cinematic-home", label: "Cinematic home" },
  { id: "editorial-rail", label: "Editorial rail" },
  { id: "masonry-journal", label: "Masonry journal" },
  { id: "dark-filmstrip", label: "Dark filmstrip" },
  { id: "coral-panorama", label: "Coral panorama" },
  { id: "editorial-story", label: "Editorial story" },
  { id: "cinematic-chapters", label: "Cinematic chapters" },
  { id: "museum-index", label: "Museum index" },
  { id: "quiet-portfolio-index", label: "Quiet portfolio index" },
  { id: "split-hero", label: "Split hero" },
  { id: "gallery-wall", label: "Gallery wall" },
  { id: "gallery-room", label: "Gallery room" },
  { id: "clean-grid", label: "Clean portfolio grid" },
  { id: "editorial-magazine", label: "Editorial magazine" },
  { id: "story-journal", label: "Story journal" },
  { id: "travel-atlas", label: "Travel atlas" },
  { id: "panorama-scroll", label: "Panorama scroll" },
  { id: "museum-wall", label: "Museum wall" },
  { id: "portrait-card", label: "Portrait card" },
  { id: "gear-notebook", label: "Gear notebook" },
  { id: "bold-color", label: "Bold color" },
]

const websiteBuilderPages = [
  { label: "Home", detail: "Hero image or video, galleries, and featured work with its own description." },
  { label: "About me", detail: "Your story, portrait, and creative point of view." },
  { label: "What's in My Bag", detail: "Gear, recommendations, and product links.", href: "/whats-in-my-bag" },
  { label: "Trips / Blog", detail: "Reorderable stories linked to the photographs or portfolios that illustrate them.", href: "/trips" },
  { label: "Useful Articles", detail: "Publish one simple article or an ordered collection with summaries and Library cover images." },
  { label: "Contact", detail: "A contact form delivered to your private email." },
  { label: "Custom pages", detail: "Add up to five pages for workshops, services, press, licensing, or anything else." },
  { label: "Custom branding", detail: "Your logo, site name, colors, typography, and image style." },
]

const visitorIntentPaths = [
  { icon: LayoutTemplate, title: "Build a portfolio website", body: `Compare ${SELECTABLE_WEBSITE_TEMPLATE_IDS.length} presentation styles made for finished photography.`, href: "/photography-website-templates", cta: "Explore templates" },
  { icon: Images, title: "Find a presentation style", body: "See how different portfolio patterns support different kinds of work.", href: "/articles/photography-portfolio-examples", cta: "See examples" },
  { icon: UploadCloud, title: "Sync from Lightroom", body: "Publish finished photographs, replacements, and removals from Lightroom Classic into a responsive portfolio.", href: "/solutions/lightroom-portfolio-website", cta: "View the workflow" },
  { icon: Link2, title: "Improve an existing website", body: "Place a live PhotoView portfolio inside the website you already use.", href: "/solutions/embed-photography-portfolio", cta: "Explore live embeds" },
  { icon: LockKeyhole, title: "Share photographs privately", body: "Choose public, private, password, or verified email access.", href: "/solutions/private-photo-sharing-for-photographers", cta: "Explore private sharing" },
  { icon: Smartphone, title: "Present work on mobile", body: "Keep a responsive, selected portfolio ready for the moment someone asks.", href: "/solutions/mobile-photography-portfolio", cta: "Explore mobile presentation" },
]

const workflowSteps = [
  {
    icon: UploadCloud,
    label: "Import",
    detail: "Photos and video from phone or direct upload, plus Lightroom and watched folders",
  },
  {
    icon: Images,
    label: "Organize",
    detail: "Build separate portfolios and keep every photograph in its place",
  },
  {
    icon: GalleryHorizontalEnd,
    label: "Curate",
    detail: "Choose covers, order images, add captions, and hide weaker work",
  },
  {
    icon: LayoutTemplate,
    label: "Design",
    detail: "Select a template and shape a complete responsive photography site",
  },
  {
    icon: Megaphone,
    label: "Share",
    detail: "Publish, embed, send a private link, or schedule a social campaign",
  },
]

const presentationCards = [
  {
    icon: LayoutTemplate,
    title: "Your complete photography website",
    body: "Build a polished responsive site with a Hero image or video, About page, stories, articles, contact form, custom pages, and your own domain.",
  },
  {
    icon: MonitorSmartphone,
    title: "Gorgeous desktop presentation",
    body: "Show photographs at full frame with cinematic lightboxes, clean navigation, captions, filmstrips, and layouts that respect the original shape of every image.",
  },
  {
    icon: Smartphone,
    title: "Mobile that feels designed",
    body: "Give phone visitors a full-screen, swipeable presentation with clear navigation and mobile-optimized display files that never compete with the photograph.",
  },
  {
    icon: Gauge,
    title: "Mobile photo portfolios that load quickly, display full screen, and look gorgeous.",
    body: "PhotoView serves right-sized display files in modern WebP format, so mobile visitors can move through your galleries without downloading every full-size original.",
  },
  {
    icon: Code2,
    title: "Live embeds for sites you already use",
    body: "Place one portfolio or your complete portfolio grid in an existing website, blog, Shopify page, or campaign. Update PhotoView once and every connected embed updates.",
  },
]

const importMethods = [
  {
    icon: Aperture,
    title: "Publish and synchronize from Lightroom Classic",
    body: "Use the PhotoView Publish Service to add finished photographs, replace revised files in place, and remove unpublished work. Rendered files up to 50 MB arrive without resizing or cropping.",
  },
  {
    icon: RefreshCw,
    title: "Automate desktop exports with Smart Folders",
    body: "Create up to 12 watched-folder routes for different subjects, clients, websites, or destinations. Export from the editor you already trust and let the desktop uploader deliver the files.",
  },
  {
    icon: Smartphone,
    title: "Import from your phone",
    body: "Choose photographs, MP4 files, and MOV files from your mobile device, review the keepers, and add them directly to the right portfolio.",
  },
  {
    icon: UploadCloud,
    title: "Bring existing work with you",
    body: "Import from SmugMug or upload directly from your computer whenever a one-time transfer is the better choice.",
  },
]

export default async function HomePage() {
  const testimonials = await getFeaturedPublicTestimonials()

  return (
    <main className="min-h-screen bg-[#f7f8f5] text-[#1f211e]" data-marketing-home>
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homePageStructuredData).replace(/</g, "\\u003c") }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(marketingFaqStructuredData("https://photoview.io/")).replace(/</g, "\\u003c") }}
        type="application/ld+json"
      />
      <SiteHeader />
      <div className="hidden border-b border-[#d8a84f] bg-[#fff4d7] md:block">
        <Link
          className="group mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-2 gap-y-1 px-5 py-2.5 text-center text-xs font-semibold leading-5 text-[#59400f] transition-colors hover:bg-[#ffedbd] sm:text-sm"
          href="#multiple-websites"
        >
          <span className="shrink-0 uppercase tracking-[0.16em]">New</span>
          <span aria-hidden="true" className="shrink-0 text-[#b37a1a]">·</span>
          <span className="min-w-0 sm:hidden">Multiple websites. One PhotoView account.</span>
          <span className="hidden min-w-0 sm:inline">Build multiple photography websites from one PhotoView account</span>
          <ArrowRight aria-hidden="true" className="hidden size-4 shrink-0 transition-transform group-hover:translate-x-0.5 sm:block" />
        </Link>
      </div>
      <MobileHomepage testimonials={testimonials} />
      <div className="hidden md:block">
        <HomeHero />
        <ThirdPartyValidationStrip placement="hero" />
        <div id="testimonials">
          <TestimonialCarousel initialTestimonials={testimonials} limit={2} />
        </div>

      <section className="border-b border-[#d7e2dc] bg-[#fbfaf7] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Start with your goal</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl">What do you want your photography to do next?</h2>
            </div>
            <p className="max-w-3xl text-lg leading-8 text-[#5f594f]">Choose the path that fits the work you already have and the people you want to reach.</p>
          </div>
          <div className="mt-9 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visitorIntentPaths.map(({ body, cta, href, icon: Icon, title }) => (
              <article className="flex flex-col rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm" key={title}>
                <Icon className="size-5 text-[#b37a1a]" />
                <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-[#5f594f]">{body}</p>
                <Link className="mt-5 inline-flex items-center gap-2 text-sm font-semibold underline decoration-[#d8a84f] underline-offset-4" href={href}>
                  {cta}
                  <ArrowRight className="size-4" />
                </Link>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-sm leading-6 text-[#5f594f]">
            Not sure whether the workflow fits your work? <Link className="font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/for-photographers">See who PhotoView is built for.</Link>
          </p>
        </div>
      </section>

      <section className="border-b border-[#d7e2dc] bg-[#17241d] px-6 py-16 text-white md:px-10">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#ffd86a]">Your best work should not disappear</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl">
              A folder stores photographs. A feed forgets them. PhotoView presents them.
            </h2>
          </div>
          <div className="space-y-5 text-lg leading-8 text-white/72">
            <p>
              You invested your eye, your time, and your skill in every finished image. Yet too often the work ends up trapped in a folder, compressed into a social feed, or squeezed into a website template that looks like everyone else&apos;s.
            </p>
            <p>
              PhotoView is built for what happens after the edit: choosing the work that matters, shaping how it is experienced, and placing it in front of the people you want to reach.
            </p>
            <p className="font-semibold text-white">
              This is not another place to edit photographs. It is the place finished photographs go to be seen.
            </p>
          </div>
        </div>
      </section>

      <PriorityArticleGuideLinks
        description="Compare private sharing, secure hosting, high-volume storage, and mixed photo-and-video presentation before choosing the workflow that fits your work."
        heading="Practical guides for the decisions photographers face"
      />

      <section id="features" className="scroll-mt-24 border-b border-[#d7e2dc] bg-[#fff8f4] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">One body of work · beautiful everywhere</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl">
              Give every photograph the space it deserves wherever people discover you.
            </h2>
            <p className="mt-4 text-lg leading-8 text-[#5f594f]">
              Create once in PhotoView, then present your work beautifully across every important screen and destination.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {presentationCards.map(({ icon: Icon, title, body }) => (
              <article className="rounded-md border border-[#ded8cc] bg-white p-6 shadow-sm" key={title}>
                <span className="flex size-11 items-center justify-center rounded-md bg-[#1d2b22] text-white">
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                <p className="mt-3 text-base leading-7 text-[#5f594f]">{body}</p>
              </article>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link className="inline-flex h-11 items-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white hover:bg-[#26382d]" href="/register">
              Start your free trial
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section id="templates" className="border-y border-[#d7e2dc] bg-[#eef7f3] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">{SELECTABLE_WEBSITE_TEMPLATE_IDS.length} distinctive starting points</p>
              <h2 className="mt-3 text-3xl font-semibold md:text-5xl">Choose a website that feels like your photography, not a generic portfolio template.</h2>
              <p className="mt-4 text-sm font-semibold text-[#6f685d]">A portfolio home built around the photographs themselves.</p>
            </div>
            <p className="max-w-3xl text-lg leading-8 text-[#5f594f]">
              Minimal or cinematic. Editorial or immersive. Quiet and museum-like or bold and kinetic. Every template creates a genuinely different experience using the portfolios, pages, and content you have already built.
            </p>
          </div>

          <div className="mt-10">
            <div className="flex gap-3 overflow-x-auto pb-3" role="list" aria-label="Website template previews">
              {homepageWebsiteTemplates.map((template) => (
                <div className="w-44 shrink-0 rounded-md border border-[#ded8cc] bg-white p-2 shadow-sm" key={template.id} role="listitem">
                  <WebsiteTemplateMiniPreview isSelected={false} templateId={template.id} />
                  <span className="block truncate text-xs font-semibold">{template.label}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-col items-center gap-3 text-center">
              <p className="max-w-3xl text-sm leading-6 text-[#6f685d]">
                Switch designs without rebuilding your content. Every template is included with every plan and adapts to desktop and mobile.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <Link className="inline-flex h-10 items-center gap-2 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white hover:bg-[#26382d]" href="/photography-website-templates">
                  Explore all {SELECTABLE_WEBSITE_TEMPLATE_IDS.length} templates
                  <ArrowRight className="size-4" />
                </Link>
                <Link className="inline-flex h-10 items-center rounded-md border border-[#cfc7ba] bg-white px-4 text-sm font-semibold hover:bg-[#f5f1ea]" href="/articles/photography-portfolio-examples">
                  See portfolio examples
                </Link>
              </div>
            </div>
          </div>

          <section
            className="mt-14 scroll-mt-20 overflow-hidden rounded-lg border border-[#d8a84f] bg-[#fffaf0] shadow-[0_24px_70px_rgba(80,65,45,0.12)]"
            data-testid="homepage-multiple-websites"
            id="multiple-websites"
          >
            <div className="grid lg:grid-cols-[0.82fr_1.18fr]">
              <div className="flex flex-col justify-center border-b border-[#ead8b5] p-6 sm:p-8 lg:border-b-0 lg:border-r lg:p-10">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">One account. More than one website.</p>
                <h2 className="mt-4 text-3xl font-semibold leading-[1.08] text-[#1f211e] sm:text-4xl lg:text-5xl">
                  One body of work. A website for every audience.
                </h2>
                <p className="mt-5 text-base leading-7 text-[#5f594f] sm:text-lg sm:leading-8">
                  Create focused websites for different clients, subjects, or brands—all from the portfolios already in PhotoView.
                </p>

                <div className="mt-7 border-y border-[#dfcda9] py-5">
                  <p className="text-lg font-semibold text-[#1f211e]">Your first live website is included.</p>
                  <p className="mt-1 text-base leading-7 text-[#5f594f]">
                    Each additional active website is <strong className="font-semibold text-[#352b1b]">$1.29 per month</strong>.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-[#5f594f]">
                  {[
                    "Create unlimited website drafts",
                    "PhotoView.io address on activation",
                    "Connect a custom domain",
                  ].map((benefit) => (
                    <span className="inline-flex items-center gap-2" key={benefit}>
                      <Check aria-hidden="true" className="size-4 shrink-0 text-[#9a6813]" />
                      {benefit}
                    </span>
                  ))}
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white hover:bg-[#26382d]" href="/register">
                    Start your free trial
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                  <Link className="inline-flex h-11 items-center justify-center rounded-md border border-[#cfc1a8] bg-white px-5 text-sm font-semibold text-[#1f211e] hover:bg-[#f7f3eb]" href="/pricing">
                    See pricing details
                  </Link>
                </div>
              </div>

              <div className="flex flex-col justify-center bg-[#17241d] p-5 sm:p-7 lg:p-8">
                <div className="flex items-center justify-between gap-4 text-white">
                  <div className="inline-flex items-center gap-2 text-sm font-semibold">
                    <span className="flex size-8 items-center justify-center rounded-md bg-white/10">
                      <Images aria-hidden="true" className="size-4 text-[#ffd86a]" />
                    </span>
                    One PhotoView library
                  </div>
                  <span className="text-xs font-semibold uppercase tracking-[0.16em] text-white/55">Three focused sites</span>
                </div>

                <div
                  aria-label="Example websites created from one PhotoView library"
                  className="mt-5 grid auto-cols-[88%] grid-flow-col gap-4 overflow-x-auto pb-3 snap-x snap-mandatory sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-1 sm:overflow-visible sm:pb-0"
                  role="list"
                >
                  {[
                    {
                      brand: "M.R. Fine Art",
                      cta: "View collection",
                      domain: "fineart.photoview.io",
                      eyebrow: "Greenland · 2026",
                      headline: "Edge of silence",
                      image: "/marketing-preview/gallery-greenland.webp",
                      nav: ["Work", "About"],
                      title: "Fine Art",
                      variant: "gallery",
                    },
                    {
                      brand: "Russo / Studio",
                      cta: "View case study",
                      domain: "studio.photoview.io",
                      eyebrow: "Commissioned work",
                      headline: "Industry, observed",
                      image: "/marketing-preview/gallery-sloss-furnaces.webp",
                      nav: ["Projects", "Contact"],
                      title: "Commercial",
                      variant: "studio",
                    },
                    {
                      brand: "Field Notes",
                      cta: "Read the story",
                      domain: "journeys.photoview.io",
                      eyebrow: "West · Journal 04",
                      headline: "Chasing the last light",
                      image: "/marketing-preview/sunset-panorama.webp",
                      nav: ["Stories", "Journal"],
                      title: "Travel Stories",
                      variant: "journal",
                    },
                  ].map((site) => (
                    <article
                      className={site.variant === "gallery"
                        ? "snap-start overflow-hidden border border-white/25 bg-black shadow-[0_16px_36px_rgba(0,0,0,0.34)]"
                        : site.variant === "studio"
                          ? "snap-start overflow-hidden border-2 border-[#111] bg-white shadow-[8px_8px_0_#e23c2a]"
                          : "snap-start overflow-hidden rounded-[18px] border-2 border-[#65e4d1] bg-[#0757d6] shadow-[0_16px_36px_rgba(0,34,96,0.38)]"
                      }
                      key={site.title}
                      role="listitem"
                    >
                      {site.variant === "gallery" ? (
                        <div className="flex h-[118px] flex-col bg-black text-white sm:h-auto sm:aspect-[16/6]">
                          <header className="flex h-7 shrink-0 items-center justify-between gap-3 border-b border-white/25 px-3 sm:h-9 sm:px-4">
                            <span className="shrink-0 font-serif text-[8px] font-semibold tracking-[0.1em] sm:text-[10px]">{site.brand}</span>
                            <span className="hidden min-w-0 truncate text-[6px] uppercase tracking-[0.12em] text-white/75 min-[390px]:block sm:text-[7px]">{site.domain}</span>
                            <nav aria-label={`${site.title} example navigation`} className="flex shrink-0 gap-3 text-[6px] font-semibold uppercase tracking-[0.12em] text-white sm:text-[7px]">
                              {site.nav.map((item) => <span key={item}>{item}</span>)}
                            </nav>
                          </header>
                          <div className="grid min-h-0 flex-1 grid-cols-[0.42fr_1.58fr]">
                            <div className="flex min-w-0 flex-col justify-end border-r border-white/25 p-3 sm:p-4">
                            <div>
                              <p className="text-[6px] uppercase tracking-[0.18em] text-white/55 sm:text-[7px]">{site.eyebrow}</p>
                              <h3 className="mt-1 font-serif text-sm leading-none sm:text-xl">{site.headline}</h3>
                              <p className="mt-2 inline-flex items-center gap-1 text-[6px] uppercase tracking-[0.12em] text-white/70 sm:text-[7px]">
                                {site.cta} <ArrowRight aria-hidden="true" className="size-2" />
                              </p>
                            </div>
                          </div>
                          <div className="relative min-w-0 overflow-hidden">
                            <Image alt={`${site.brand} ${site.title} photography website example`} className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]" height={1000} loading="eager" sizes="(min-width: 1024px) 36vw, (min-width: 640px) 68vw, 64vw" src={site.image} width={1600} />
                          </div>
                          </div>
                        </div>
                      ) : null}

                      {site.variant === "studio" ? (
                        <div className="flex h-[118px] flex-col bg-white text-[#111] sm:h-auto sm:aspect-[16/6]">
                          <header className="flex h-7 shrink-0 items-center justify-between gap-3 border-b-2 border-[#111] px-3 sm:h-9 sm:px-4">
                            <span className="shrink-0 text-[8px] font-black uppercase tracking-[-0.02em] sm:text-[10px]">{site.brand}</span>
                            <span className="hidden min-w-0 truncate text-[6px] font-semibold text-black/70 min-[390px]:block sm:text-[7px]">{site.domain}</span>
                            <nav aria-label={`${site.title} example navigation`} className="flex shrink-0 gap-3 text-[6px] font-black uppercase tracking-[0.06em] sm:text-[7px]">
                              {site.nav.map((item) => <span key={item}>{item}</span>)}
                            </nav>
                          </header>
                          <div className="grid min-h-0 flex-1 grid-cols-[0.8fr_1.2fr]">
                            <div className="flex min-w-0 flex-col justify-end p-3 sm:p-4">
                              <p className="text-[6px] font-black uppercase tracking-[0.1em] text-[#e23c2a] sm:text-[7px]">01 / {site.eyebrow}</p>
                              <h3 className="mt-1 text-lg font-black uppercase leading-[0.82] tracking-[-0.06em] sm:text-[27px]">{site.headline}</h3>
                              <p className="mt-2 inline-flex items-center gap-1 bg-[#e23c2a] px-2 py-1 text-[6px] font-black uppercase tracking-[0.08em] text-white sm:text-[7px]">
                                {site.cta} <ArrowRight aria-hidden="true" className="size-2" />
                              </p>
                            </div>
                            <div className="relative min-w-0 overflow-hidden border-l-2 border-[#111]">
                              <Image alt={`${site.brand} ${site.title} photography website example`} className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]" height={1000} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 54vw, 54vw" src={site.image} width={1600} />
                              <span className="absolute right-3 top-3 bg-white px-2 py-1 text-[6px] font-black uppercase tracking-[0.12em] text-black sm:text-[7px]">Selected project</span>
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {site.variant === "journal" ? (
                        <div className="flex h-[118px] flex-col bg-[#0757d6] text-white sm:h-auto sm:aspect-[16/6]">
                          <header className="flex h-7 shrink-0 items-center justify-between gap-3 border-b-2 border-[#65e4d1] px-3 sm:h-9 sm:px-4">
                            <span className="shrink-0 text-[8px] font-black uppercase tracking-[0.15em] text-[#65e4d1] sm:text-[10px]">{site.brand}</span>
                            <span className="hidden min-w-0 truncate text-[6px] text-white/60 min-[390px]:block sm:text-[7px]">{site.domain}</span>
                            <nav aria-label={`${site.title} example navigation`} className="flex shrink-0 gap-3 text-[6px] font-bold uppercase tracking-[0.1em] text-white sm:text-[7px]">
                              {site.nav.map((item) => <span key={item}>{item}</span>)}
                            </nav>
                          </header>
                          <div className="grid min-h-0 flex-1 grid-cols-[1.35fr_0.65fr]">
                            <div className="relative min-w-0 overflow-hidden border-r-2 border-[#65e4d1]">
                              <Image alt={`${site.brand} ${site.title} photography website example`} className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.02]" height={1000} sizes="(min-width: 1024px) 34vw, (min-width: 640px) 58vw, 58vw" src={site.image} width={1600} />
                              <div className="absolute bottom-3 left-3 bg-[#65e4d1] px-2 py-1 text-[6px] font-black uppercase tracking-[0.12em] text-[#063579] sm:text-[7px]">Travel journal · 04</div>
                            </div>
                            <div className="flex min-w-0 flex-col justify-end bg-[#0757d6] p-3 sm:p-4">
                              <p className="text-[6px] font-bold uppercase tracking-[0.13em] text-[#65e4d1] sm:text-[7px]">{site.eyebrow}</p>
                              <h3 className="mt-1 text-sm font-black leading-[0.9] sm:text-xl">{site.headline}</h3>
                              <p className="mt-2 inline-flex items-center gap-1 bg-[#ff6b4a] px-2 py-1 text-[6px] font-black uppercase tracking-[0.08em] text-white sm:text-[7px]">
                                {site.cta} <ArrowRight aria-hidden="true" className="size-2" />
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : null}
                    </article>
                  ))}
                </div>

                <div className="mt-5 grid gap-2 text-xs sm:grid-cols-3">
                  <div className="rounded-md border border-[#ffd86a]/35 bg-[#ffd86a]/10 px-3 py-2.5 text-[#ffe59b]">
                    <span className="font-semibold">First live site</span>
                    <span className="mt-0.5 block text-white/65">Included</span>
                  </div>
                  <div className="rounded-md border border-white/15 bg-white/[0.06] px-3 py-2.5 text-white">
                    <span className="font-semibold">Additional live sites</span>
                    <span className="mt-0.5 block text-white/60">$1.29/month each</span>
                  </div>
                  <div className="rounded-md border border-white/15 bg-white/[0.06] px-3 py-2.5 text-white">
                    <span className="font-semibold">Website drafts</span>
                    <span className="mt-0.5 block text-white/60">Unlimited, no charge</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <div className="mx-auto mt-14 max-w-4xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">From finished work to a finished website</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-4xl">One clear workflow for your library, portfolio website, and audience.</h2>
            <p className="mt-4 text-lg leading-8 text-[#5f594f]">Start with the finished photographs you already have. PhotoView keeps the practical work of organizing, presenting, and publishing them connected.</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {featureCards.map(({ icon: Icon, title, body }) => (
              <div className="rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm" key={title}>
                <Icon className="size-5 text-[#d8a84f]" />
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-3 text-base leading-7 text-[#5f594f]">{body}</p>
              </div>
            ))}
          </div>

          <HomeVideoShowcase />

          <SettingsCapabilitiesShowcase />
        </div>
      </section>

      <section id="import-workflow" className="border-b border-[#d7e2dc] bg-[#fff8f4] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">From finished file to finished portfolio</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl">Edit where you already edit. Let PhotoView handle what comes next.</h2>
            </div>
            <p className="text-lg leading-8 text-[#5f594f]">
              Send finished photographs directly to a new or existing portfolio without rebuilding folders, repeating uploads, or changing the way you process your images.
            </p>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            {importMethods.map(({ icon: Icon, title, body }) => (
              <article className="rounded-md border border-[#ded8cc] bg-white p-6 shadow-sm" key={title}>
                <Icon className="size-6 text-[#c58f2f]" />
                <h3 className="mt-4 text-xl font-semibold">{title}</h3>
                <p className="mt-3 text-base leading-7 text-[#5f594f]">{body}</p>
              </article>
            ))}
          </div>
          <p className="mt-6 text-center text-sm leading-6 text-[#6f685d]">
            Titles, captions, capture dates, and original filenames travel with supported Lightroom publishing when available. Replacements keep their PhotoView position and identity.
          </p>
        </div>
      </section>

      <section id="website-storytelling" className="border-b border-[#d7e2dc] bg-[#f7f8f5] px-6 py-14 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">More than a portfolio</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-4xl">Build the complete website around your photography.</h2>
            <p className="mt-4 text-base leading-7 text-[#5f594f] md:text-lg">
              Choose the pages you need, arrange them in your navigation, and edit every page beside the live website canvas.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-5xl overflow-hidden rounded-md border border-[#ded8cc] bg-white shadow-[0_16px_42px_rgba(80,65,45,0.10)]" data-testid="homepage-website-builder-pages">
            <div className="flex items-start gap-3 border-b border-[#ded8cc] bg-[#fbfaf7] p-4 md:p-5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-[#1d2b22] text-white">
                <LayoutTemplate className="size-5" />
              </span>
              <div>
                <h3 className="text-xl font-semibold">Build your site</h3>
                <p className="mt-1 text-sm leading-6 text-[#6f685d]">Drag pages into order. Open any page to edit its content, visibility, label, and page-specific options.</p>
              </div>
            </div>

            <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4 md:p-5">
              {websiteBuilderPages.map(({ label, detail, href }) => (
                <div className="flex items-start gap-3 rounded-md border border-[#ded8cc] bg-white p-3" key={label}>
                  <GripVertical aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#a49b8e]" />
                  <div className="min-w-0 flex-1">
                    <h4 className="text-base font-semibold text-[#1f211e]">{label}</h4>
                    <p className="mt-1 text-sm leading-5 text-[#6f685d]">{detail}</p>
                    {href ? (
                      <Link className="mt-2 inline-flex text-xs font-semibold text-[#76500b] underline decoration-[#d8a84f] underline-offset-4" href={href}>
                        View public example
                      </Link>
                    ) : null}
                  </div>
                  <ChevronRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#8a8277]" />
                </div>
              ))}
            </div>

            <div className="border-t border-[#ded8cc] bg-[#fffaf0] px-4 py-3 text-sm leading-6 text-[#6f685d] md:px-5">
              Start at your personal <strong className="font-semibold text-[#352b1b]">name.photoview.io</strong> address, then connect a custom domain when you are ready. Save up to 12 background images and switch between them without uploading again.
              Helpful original articles can improve search visibility, but no platform can guarantee search rankings.
            </div>
          </div>

        </div>
      </section>

      <section className="border-b border-[#d7e2dc] bg-[#17241d] px-6 py-16 text-white md:px-10">
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-3">
          <article className="rounded-md border border-white/12 bg-white/[0.05] p-6">
            <Globe2 className="size-6 text-[#ffd86a]" />
            <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#ffd86a]">Custom domains</p>
            <h2 className="mt-3 text-2xl font-semibold">Your photographs. Your website. Your domain.</h2>
            <p className="mt-4 leading-7 text-white/70">
              Connect a domain you already own, keep both root and www visitors headed to the same place, and use guided one-click setup with supported providers.
            </p>
          </article>
          <article className="rounded-md border border-white/12 bg-white/[0.05] p-6">
            <Layers3 className="size-6 text-[#ffd86a]" />
            <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#ffd86a]">Accordion Story</p>
            <h2 className="mt-3 text-2xl font-semibold">Let visitors move through the meaning behind the images.</h2>
            <p className="mt-4 leading-7 text-white/70">
              Add an optional story experience to any template. Visitors open chapters such as Origin, Process, Place, or whatever structure fits your work without leaving the page.
            </p>
          </article>
          <article id="sharing" className="scroll-mt-24 rounded-md border border-white/12 bg-white/[0.05] p-6">
            <LockKeyhole className="size-6 text-[#ffd86a]" />
            <p className="mt-5 text-sm font-semibold uppercase tracking-[0.18em] text-[#ffd86a]">Sharing and privacy</p>
            <h2 className="mt-3 text-2xl font-semibold">Share publicly, privately, or only with the people you choose.</h2>
            <p className="mt-4 leading-7 text-white/70">
              Use private links, passwords, email verification, QR codes, multiple embed profiles, download controls, and watermarks to match the audience and purpose.
            </p>
            <div className="mt-5 border-t border-white/15 pt-5">
              <p className="font-semibold text-white">Your work is not AI training data.</p>
              <p className="mt-2 text-sm leading-6 text-white/70">
                PhotoView does not use subscriber data, photographs, or videos to train AI models. Your images remain your work.
              </p>
              <Link className="mt-3 inline-flex text-sm font-semibold text-[#ffd86a] underline decoration-[#ffd86a]/60 underline-offset-4 hover:text-white" href="/privacy">
                Read our Privacy Policy
              </Link>
            </div>
          </article>
        </div>
      </section>

      <ClientProofingShowcase />

      <section className="border-b border-[#d7e2dc] bg-[#f7f8f5] px-6 py-16 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">For passionate and commercial photographers</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-5xl">
              Give prospective clients a presentation that makes the work easy to remember.
            </h2>
            <p className="mt-5 text-lg leading-8 text-[#5f594f]">
              A PhotoView site can be a personal body of work, a polished commercial presentation, or both. Build separate portfolios for the audiences you serve and send each person directly to the work that matters.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ["Wedding and people", "Create emotional, story-led collections that feel complete on phones, tablets, and large screens."],
              ["Product and commercial", "Separate campaigns, categories, or clients, then embed the right portfolio into a proposal or existing company site."],
              ["Fine-art and editorial", "Use restrained layouts, captions, private previews, and story chapters to give a series context and authority."],
            ].map(([title, body]) => (
              <article className="rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm" key={title}>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#5f594f]">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="social-campaigns" className="border-b border-[#d7e2dc] bg-[#eef7f3] px-6 py-14 md:px-10">
        <div className="mx-auto max-w-6xl rounded-md border border-[#ded8cc] bg-white p-6 shadow-sm md:p-8">
          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:gap-10">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#76500b]">
                <Megaphone className="size-5" />
                Social campaign studio
              </div>
              <h2 className="mt-3 text-2xl font-semibold leading-tight md:text-3xl">
                Turn one portfolio into a complete social campaign.
              </h2>
              <p className="mt-3 text-base leading-7 text-[#5f594f]">
                Choose a campaign layout, message, photographs, connected accounts, and schedule. Preview every post before publishing begins.
              </p>
              <div className="mt-4 grid gap-x-5 gap-y-2 text-sm text-[#4f4a42] sm:grid-cols-2">
                {[
                  [Layers3, "Five campaign layouts"],
                  [Link2, "Your message and call to action"],
                  [TimerReset, "Automatic scheduling"],
                  [ShieldCheck, "Review, activate, or pause"],
                ].map(([Icon, title]) => (
                  <div className="flex items-center gap-2" key={title as string}>
                    <Icon className="size-4 shrink-0 text-[#c58f2f]" />
                    <span className="font-medium">{title as string}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-[#e5ded2] pt-6 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-0">
              <p className="text-sm font-semibold text-[#4f4a42]">Create once. Publish across your channels.</p>
              <div className="mt-3 flex flex-wrap gap-2" aria-label="Supported social platforms">
                {socialPlatforms.map(({ label, icon: Icon, className }) => (
                  <span
                    className={`flex size-9 items-center justify-center rounded-lg text-white shadow-sm ${className}`}
                    key={label}
                    title={label}
                  >
                    <Icon aria-hidden="true" className="size-[18px]" />
                    <span className="sr-only">{label}</span>
                  </span>
                ))}
              </div>
              <Link className="mt-4 inline-flex h-10 w-fit items-center gap-2 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white hover:bg-[#26382d]" href="/register">
                Start your free trial
                <ArrowRight className="size-4" />
              </Link>
              <p className="mt-3 max-w-md text-xs leading-5 text-[#777064]">
                Direct publishing currently supports multiple eligible Facebook Pages and Instagram Professional accounts connected through Meta.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#fff8f4] px-6 py-14 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-3">
          {[
            {
              icon: Smartphone,
              label: "Phone to portfolio",
              text: "Start on the device where the photos already are. Select mobile images, review 50 thumbnails at a time, and turn the best ones into a new portfolio.",
            },
            {
              icon: LayoutTemplate,
              label: "Build here or embed anywhere",
              text: "Create a complete photography website inside PhotoView.io, or embed one portfolio or your entire portfolio grid on a site you already use.",
            },
          ].map(({ icon: Icon, label, text }) => (
            <div className="rounded-md border border-[#ded8cc] bg-[#fbfaf7] p-5 shadow-sm" key={label}>
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-md bg-[#1d2b22] text-white">
                  <Icon className="size-5" />
                </span>
                <h2 className="text-lg font-semibold">{label}</h2>
              </div>
              <p className="mt-4 text-base leading-7 text-[#5f594f]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="product" className="bg-[#11130f] px-6 py-16 text-white md:px-10">
        <div className="mx-auto grid max-w-6xl gap-8 xl:grid-cols-[1.15fr_0.85fr] xl:items-center">
          <div className="rounded-md border border-white/10 bg-[#070707] p-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-3 py-2 text-xs text-white/75">
              <span>Portfolio grid preview</span>
              <span>PhotoView.io</span>
            </div>
            <div className="grid gap-2 pt-3 sm:grid-cols-2">
              {productShots.map((shot) => (
                <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-white/10" key={shot.label}>
                  {shot.image && <Image alt={`${shot.label} preview`} className="h-full w-full object-cover" height={1000} sizes="420px" src={shot.image} width={1600} />}
                  <div className="absolute inset-x-0 bottom-0 bg-black/64 px-3 py-2">
                    <p className="text-sm font-semibold">{shot.label}</p>
                    <p className="text-xs text-white/55">{shot.count}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-[#d8a84f]">Product</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">From homepage hero to lightbox, every screen is built around the photograph.</h2>
            <p className="mt-4 text-lg leading-8 text-white/70">
              The public experience can open with a rotating hero, move into gallery covers, then present each gallery with a centered image, left/right navigation, a bottom filmstrip, and a clean mobile lightbox.
            </p>
            <div className="mt-6 grid gap-3 text-sm text-white/70">
              {["Homepage Hero image or looping MP4 video", "Live website builder with editable pages and sections", "Full-frame gallery covers and adjustable preview sizes", "Captions, portfolio information, ordering, and hidden-photo controls", "Subscriber settings for privacy, downloads, HDR, and watermarks", "Designed social campaigns"].map((item) => (
                <div className="flex items-center gap-3" key={item}>
                  <Sparkles className="size-4 text-[#d8a84f]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col">
      <section className="order-3 border-y border-[#ded8e7] bg-[#f6f3fb] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Why different</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Pay for the portfolio you need. Not the photography business you don’t.</h2>
            <p className="mt-4 text-lg leading-8 text-[#5f594f]">
              Most passionate photographers cull and finish their work in Lightroom or another editor, then publish only their strongest photographs. For many, 5 to 10 GB is enough for an entire curated collection. PhotoView.io is built for that real workflow: keep the selected work, shape the presentation, build a beautiful photography website, and share it anywhere.
            </p>
            <p className="mt-4 text-base leading-7 text-[#6a6359]">
              SmugMug, Zenfolio, and PhotoShelter are capable platforms when you need advanced proofing, print fulfillment, booking, licensing, or a complete studio-business system. PhotoView now includes client photo selections and private notes. When your priority is presenting your best work without paying for that larger operational stack, PhotoView.io is the more direct choice.
            </p>
          </div>
          <div className="mt-8 overflow-x-auto rounded-md border border-[#ded8cc] bg-white shadow-sm">
            <div className="min-w-[1240px]">
              <div className="grid grid-cols-[0.72fr_1.18fr_1fr_1fr_1fr] bg-[#f5f1ea] text-sm font-semibold text-[#1f211e]">
                <span className="px-4 py-4">Compare</span>
                <span className="border-x border-[#d8a84f] bg-[#fff6dc] px-4 py-4 text-[#735223]">PhotoView.io</span>
                <span className="px-4 py-4">SmugMug</span>
                <span className="px-4 py-4">Zenfolio</span>
                <a className="px-4 py-4 underline decoration-[#d8a84f] underline-offset-4 hover:text-[#735223]" href="https://go.photoshelter.com/photographers/" rel="noreferrer" target="_blank">
                  PhotoShelter
                </a>
              </div>
              {comparisonRows.map(({ area, photoViewPro, smugMug, zenfolio, photoShelter }) => (
                <div className="grid grid-cols-[0.72fr_1.18fr_1fr_1fr_1fr] border-t border-[#e8dfd2] text-sm leading-6 text-[#5f594f]" key={area}>
                  <span className="px-4 py-4 font-semibold text-[#1f211e]">{area}</span>
                  <span className="border-x border-[#ead7aa] bg-[#fffaf0] px-4 py-4 font-medium text-[#352b1b]">{photoViewPro}</span>
                  <span className="px-4 py-4">{smugMug}</span>
                  <span className="px-4 py-4">{zenfolio}</span>
                  <span className="px-4 py-4">{photoShelter}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-5 text-base font-semibold text-[#1d2b22]">
            All PhotoView.io creative features are available at every price tier. PhotoView Archive has one disclosed $19.97 setup fee, no other Archive-specific fees, and uses the storage included with your plan.
          </p>
          <p className="mt-5 text-sm leading-6 text-[#6f685d]">
            SmugMug and Zenfolio details checked July 2026. PhotoShelter details checked August 2026. Promotional pricing and features may change.
          </p>
        </div>
      </section>

      <section className="order-2 bg-[#edf7f5] px-6 py-16 md:px-10">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Mobile</p>
            <h2 className="mt-3 max-w-xl text-3xl font-semibold leading-tight md:text-[2.35rem]">
              A phone gallery that feels intentional, not squeezed down.
            </h2>
            <p className="mt-4 text-lg leading-8 text-[#5f594f]">
              The mobile viewer is designed around the way people actually browse images: full-screen, swipeable, quick to exit, and simple enough that the controls do not compete with the photograph.
            </p>
            <p className="mt-5 rounded-lg border border-[#d8c9a9] bg-[#fff8e8] px-4 py-3 text-sm leading-6 text-[#5f491d]"><strong>Coming soon:</strong> iOS app for gallery display and direct iPhone image uploads.</p>
            <div className="mt-6 grid gap-3 text-base text-[#4f4a42]">
              {["Full-screen vertical and landscape lightbox", "Swipe plus visible left/right navigation", "Mobile-optimized display files", "Return-to-grid controls for fast browsing"].map((item) => (
                <div className="flex items-center gap-3" key={item}>
                  <Check className="size-4 text-[#d8a84f]" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-[0.95fr_1fr] md:items-center">
            <div className="grid gap-5">
              <div className="mx-auto w-56 rounded-[2.85rem] bg-[#050505] p-3 shadow-2xl shadow-black/25 ring-1 ring-black/20">
                <div className="relative aspect-[9/19.5] overflow-hidden rounded-[2.25rem] bg-black">
                  <div className="absolute left-1/2 top-2.5 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-black shadow-[0_0_0_1px_rgba(255,255,255,0.08)]" />
                  <Image alt="Vertical phone lightbox preview with Milky Way tree photograph" className="h-full w-full object-cover" height={1950} sizes="224px" src={mobilePreviewImages.portrait} width={900} />
                  <span aria-hidden="true" className="absolute left-3 top-1/2 z-10 -translate-y-1/2 text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                    <ChevronLeft className="size-7" strokeWidth={3} />
                  </span>
                  <span aria-hidden="true" className="absolute right-3 top-1/2 z-10 -translate-y-1/2 text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                    <ChevronRight className="size-7" strokeWidth={3} />
                  </span>
                  <div className="absolute bottom-2 left-1/2 z-20 h-1 w-20 -translate-x-1/2 rounded-full bg-white/55" />
                </div>
              </div>
              <div className="mx-auto w-full max-w-sm rounded-[2.4rem] bg-[#050505] p-3 shadow-2xl shadow-black/25 ring-1 ring-black/20">
                <div className="relative aspect-[19.5/9] overflow-hidden rounded-[1.8rem] bg-black">
                  <div className="absolute left-2.5 top-1/2 z-20 h-16 w-4 -translate-y-1/2 rounded-full bg-black shadow-[0_0_0_1px_rgba(255,255,255,0.08)]" />
                  <Image alt="Landscape phone lightbox preview with blue ice cave photograph" className="h-full w-full object-cover" height={900} sizes="384px" src={mobilePreviewImages.landscape} width={1950} />
                  <span aria-hidden="true" className="absolute left-5 top-1/2 z-10 -translate-y-1/2 text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                    <ChevronLeft className="size-7" strokeWidth={3} />
                  </span>
                  <span aria-hidden="true" className="absolute right-4 top-1/2 z-10 -translate-y-1/2 text-black drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                    <ChevronRight className="size-7" strokeWidth={3} />
                  </span>
                </div>
              </div>
            </div>
            <div className="rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm">
              <Aperture className="size-5 text-[#d8a84f]" />
              <h3 className="mt-4 text-xl font-semibold">Optimized without sacrificing originals</h3>
              <p className="mt-3 text-base leading-7 text-[#5f594f]">
                Originals stay preserved in storage. Public viewing can use mobile-friendly display images by default, while HDR/original preference can be enabled by the subscriber when image quality matters more than load time.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="workflow" className="order-1 scroll-mt-24 border-y border-[#eadfd8] bg-[#fff8f4] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-4xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Workflow</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">From first import to finished audience, one connected creative flow.</h2>
            <p className="mt-4 text-lg leading-8 text-[#5f594f]">
              PhotoView.io carries your best work through every stage without forcing you to stitch together a collection of complicated tools.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-md border border-[#ded8cc] bg-white shadow-[0_18px_50px_rgba(80,65,45,0.08)]" data-testid="homepage-workflow-ribbon">
            <div className="grid md:grid-cols-5">
              {workflowSteps.map(({ icon: Icon, label, detail }, index) => (
                <div className="relative border-b border-[#eadfd8] p-5 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0" key={label}>
                  <div className="flex items-center justify-between">
                    <span className="flex size-11 items-center justify-center rounded-full bg-[#1d2b22] text-white">
                      <Icon className="size-5" />
                    </span>
                    <span className="text-xs font-semibold tracking-[0.16em] text-[#76500b]">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="mt-5 text-xl font-semibold">{label}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#6f685d]">{detail}</p>
                  {index < workflowSteps.length - 1 ? (
                    <span className="absolute -right-3 top-8 z-10 hidden size-6 items-center justify-center rounded-full border border-[#ded8cc] bg-[#fffaf0] text-[#76500b] md:flex" aria-hidden="true">
                      <ArrowRight className="size-3.5" />
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <p className="mx-auto mt-6 max-w-3xl text-center text-sm leading-6 text-[#6f685d]">
            Multiple portfolios can move through this workflow at once, each with its own cover, order, privacy, watermark, sharing controls, and destination.
          </p>
        </div>
      </section>
      </div>

      <section id="pricing" className="scroll-mt-24 bg-[#f5f3fa] px-6 py-16 md:px-10">
        <div className="mx-auto mb-8 flex max-w-6xl flex-col gap-2 rounded-md border border-[#c98c29] bg-[#1d2b22] px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-semibold">Introductory Pricing Live Now</p>
          <p className="text-sm text-white/70">The complete portfolio and website experience starts at $39.99 per year.</p>
        </div>
        <div className="mx-auto mb-10 max-w-6xl">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Included with every plan</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">The important details are included, not hidden behind add-ons.</h2>
            <p className="mt-4 text-lg leading-8 text-[#5f594f]">
              Every PhotoView plan includes the same website, publishing, sharing, and support capabilities. Choose your plan by storage—not by which tools you are allowed to use.
            </p>
          </div>
          <div className="mt-7 grid gap-4 md:grid-cols-2">
            {includedFeatureGroups.map((group) => (
              <article className="rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm" key={group.eyebrow}>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#76500b]">{group.eyebrow}</p>
                <h3 className="mt-2 text-xl font-semibold text-[#1f211e]">{group.title}</h3>
                <div className="mt-4 grid gap-3 text-sm leading-6 text-[#4f4a42]">
                  {group.features.map((feature) => (
                    <div className="flex items-start gap-3" key={feature}>
                      <Check className="mt-1 size-4 shrink-0 text-[#b47b19]" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
          <p className="mt-5 text-sm leading-6 text-[#6f685d]">
            Email signup forms work with AWeber, Mailchimp, GetResponse, Kit, ActiveCampaign, Drip, Constant Contact, MailerLite, and GoHighLevel. Your provider continues to manage subscribers and automations; PhotoView displays the form on your website.
          </p>
        </div>
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Pricing</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Choose how much storage you need. Everything else comes with it.</h2>
            <p className="mt-4 text-lg leading-8 text-[#5f594f]">
              Every plan includes all {SELECTABLE_WEBSITE_TEMPLATE_IDS.length} templates, the complete website builder, hosting and SSL, custom domains, embeds, Lightroom Publish Service syncing, Adobe Bridge and Smart Folder imports, guided help, sharing controls, and desktop and mobile presentation.
            </p>
            <p className="mt-4 text-base leading-7 text-[#5f594f]">
              Create unlimited website drafts from the same account. The first live website is included, and each additional activated website is $1.29 per month with its own PhotoView.io address and optional custom domain.
            </p>
            <Link className="mt-5 inline-flex items-center gap-2 font-semibold text-[#1d2b22] underline decoration-[#d8a84f] underline-offset-4" href="/pricing">
              Compare all plans and billing options <ArrowRight className="size-4" />
            </Link>
            <p className="mt-4 rounded-md border border-[#ded8cc] bg-white p-4 text-base leading-7 text-[#5f594f] shadow-sm">
              PhotoView.io is not trying to run your whole photography business. It is a focused place to store, curate, display, and share the photographs and video you care about most.
            </p>
            <div className="mt-6 rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-[#6f685d]">Starter plan</p>
                  <p className="mt-2 text-5xl font-semibold">$3.99</p>
                </div>
                <p className="pb-2 text-sm text-[#6f685d]">/ month</p>
              </div>
              <p className="mt-2 text-sm text-[#6f685d]">$39.99/year when billed annually. Save compared with monthly billing.</p>
              <div className="mt-5 grid gap-3 text-sm text-[#4f4a42]">
                {["5 GB portfolio storage", "Photo and video portfolios", "Original files preserved securely", "Portfolio-first public site", "Visual website builder with one Hero video", "Social campaign designer and scheduler", "Mobile and desktop gallery viewing", "Public sharing links and embeds"].map((item) => (
                  <div className="flex items-center gap-3" key={item}>
                    <Check className="size-4 text-[#d8a84f]" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <Cloud className="size-5 text-[#d8a84f]" />
              <h3 className="text-xl font-semibold">Portfolio storage</h3>
            </div>
            <div className="mt-5 overflow-hidden rounded-md border border-[#ded8cc]">
              {storageTiers.map(([name, storage, price]) => (
                <div className="grid gap-2 border-b border-[#e8dfd2] px-4 py-4 last:border-b-0 md:grid-cols-[0.7fr_1.15fr_1.15fr]" key={name}>
                  <span className="text-sm font-semibold text-[#1f211e]">{name}</span>
                  <span className="text-sm text-[#76500b]">{storage}</span>
                  {price === "Contact us" ? (
                    <Link className="text-sm font-semibold text-[#1f211e] underline decoration-[#d8a84f] underline-offset-4 hover:text-[#9c6f1d]" href="/storage-contact">
                      Contact us
                    </Link>
                  ) : (
                    <span className="text-sm leading-6 text-[#6f685d]">{price}</span>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 grid gap-2 text-sm leading-6 text-[#6f685d]">
              <p>Every plan includes photo and video portfolios, the visual website builder with one Hero video, mobile viewing, embeds, and public sharing. Choose a plan based on the storage your work needs.</p>
              <p>There is no separate PhotoView.io video-hosting charge. Original video files, web playback copies, and poster images use the storage included with the subscriber&apos;s plan.</p>
              <p>Subscribers receive a personal referral link. Each eligible trial that converts to paid access adds a permanent 1 GB storage bonus once. It never adds subscription time or recurring annual credit.</p>
              <p>Storage is metered with alerts and upgrade prompts as a subscriber approaches their plan limit. Public viewing traffic is monitored for abuse, performance, and reliability, but it is not sold as a separate plan allowance.</p>
            </div>
            <details className="mt-5 rounded-md border border-[#ded8cc] bg-[#fbfaf7] p-4 text-sm text-[#5f594f]">
              <summary className="cursor-pointer font-semibold text-[#1f211e]">Video specifications</summary>
              <div className="mt-3 grid gap-2 leading-6">
                <p>Upload MP4 files up to 5 GB. MOV files are converted to MP4 for reliable browser playback; MOV files larger than 750 MB should be exported as H.264 MP4 before upload.</p>
                <p>Videos never autoplay in a portfolio, remain available for full-screen viewing, and cannot replace the still photograph used as a portfolio cover.</p>
              </div>
            </details>
            <Link className="mt-6 inline-flex h-11 items-center gap-2 rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white hover:bg-[#26382d]" href="/register">
              Start your free trial
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="border-t border-[#d7e2dc] bg-[#f7f8f5] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Frequently asked questions</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">The practical details, before you begin.</h2>
          </div>
          <div className="mt-8 grid gap-3">
            {marketingFaqs.map(({ question, answer }) => (
              <details className="rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm" key={question}>
                <summary className="cursor-pointer list-none pr-6 text-lg font-semibold">{question}</summary>
                <p className="mt-3 leading-7 text-[#5f594f]">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[linear-gradient(115deg,#edf8f4_0%,#fff8f3_52%,#f4f1fa_100%)] px-6 py-20 text-center md:px-10">
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Your finished photographs are ready</p>
          <h2 className="mt-4 text-4xl font-semibold leading-tight md:text-6xl">Give them the home and the audience they deserve.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-[#5f594f]">
            Start with the work you already love. Choose a template, shape the experience, connect your domain, and publish a presentation that finally feels worthy of the photographs.
          </p>
          <Link className="mt-8 inline-flex h-12 items-center gap-2 rounded-md bg-[#1d2b22] px-6 text-sm font-semibold text-white hover:bg-[#26382d]" href="/register">
            Start your free trial
            <ArrowRight className="size-4" />
          </Link>
          <p className="mt-4 text-sm leading-6 text-[#6f685d]">
            A payment method starts the trial. You are not charged until day 14, and you can cancel before then.
          </p>
        </div>
      </section>
      </div>
      <div className="hidden md:block">
        <SiteFooter />
      </div>
    </main>
  )
}
