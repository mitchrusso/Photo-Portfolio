import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRight, Aperture, Building2, Camera, Clapperboard, Compass, Heart, Images, Mountain, ScanFace, Stars } from "lucide-react"
import { JsonLd } from "@/components/seo/json-ld"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"

const title = "Portfolio Websites for Every Kind of Photographer"
const description = "See how wedding, portrait, landscape, wildlife, astrophotography, travel, commercial, fine-art, and documentary photographers can build a focused PhotoView portfolio website."

export const metadata: Metadata = {
  alternates: { canonical: "/for-photographers" },
  description,
  openGraph: {
    description,
    images: [{ alt: "PhotoView portfolio websites for photographers", height: 630, url: "/opengraph-image", width: 1200 }],
    siteName: "PhotoView.io",
    title,
    type: "website",
    url: "https://photoview.io/for-photographers",
  },
  title,
  twitter: { card: "summary_large_image", description, images: ["/opengraph-image"], title },
}

const photographerTypes = [
  {
    body: "Lead with a complete visual story, separate signature work from client delivery, and give couples a fast mobile experience.",
    cta: "See the wedding portfolio guide",
    href: "/articles/wedding-photography-portfolio-website",
    icon: Heart,
    title: "Wedding photographers",
  },
  {
    body: "Organize headshots, families, editorial portraits, and personal projects without forcing every subject into one gallery.",
    cta: "Explore portfolio designs",
    href: "/photography-website-templates",
    icon: ScanFace,
    title: "Portrait photographers",
  },
  {
    body: "Give panoramic, vertical, black-and-white, and detail photographs enough room while keeping every collection intentional.",
    cta: "Explore landscape photography websites",
    href: "/photographers/landscape",
    icon: Mountain,
    title: "Landscape photographers",
  },
  {
    body: "Present monochrome, panoramic, and other intentional series with context for curators and collectors.",
    cta: "Explore fine-art photography websites",
    href: "/photographers/fine-art",
    icon: Images,
    title: "Fine-art photographers",
  },
  {
    body: "Build bodies of work by species, habitat, season, or location, then update the selected photographs from Lightroom Classic.",
    cta: "Explore wildlife photography websites",
    href: "/photographers/wildlife",
    icon: Aperture,
    title: "Wildlife photographers",
  },
  {
    body: "Create dedicated Milky Way, aurora, star trail, and night-sky galleries, with captions and stories that explain your finished work.",
    cta: "Explore astrophotography websites",
    href: "/photographers/astrophotography",
    icon: Stars,
    title: "Astrophotographers",
  },
  {
    body: "Combine finished portfolios with trip reports, maps, stories, and short video clips without turning the site into an endless feed.",
    cta: "Explore travel photography websites",
    href: "/photographers/travel",
    icon: Compass,
    title: "Travel photographers",
  },
  {
    body: "Create focused websites for different industries or clients and place a live portfolio inside an existing agency or company site.",
    cta: "Explore live embeds",
    href: "/solutions/embed-photography-portfolio",
    icon: Building2,
    title: "Commercial photographers",
  },
  {
    body: "Sequence essays, long-term projects, and place-based work with captions that add context without competing with the photographs.",
    cta: "Read the portfolio guides",
    href: "/articles",
    icon: Camera,
    title: "Documentary and street photographers",
  },
  {
    body: "Publish tutorials, useful articles, gear recommendations, affiliate links, and social campaigns beside the work that demonstrates your point of view.",
    cta: "See the complete website tools",
    href: "/solutions",
    icon: Clapperboard,
    title: "Educators and photography creators",
  },
]

const structuredData = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  description,
  mainEntity: {
    "@type": "ItemList",
    itemListElement: photographerTypes.map((photographer, index) => ({
      "@type": "ListItem",
      name: photographer.title,
      position: index + 1,
      url: `https://photoview.io${photographer.href}`,
    })),
  },
  name: title,
  url: "https://photoview.io/for-photographers",
}

export default function ForPhotographersPage() {
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <JsonLd data={structuredData} />
      <SiteHeader />

      <section className="border-b border-[#d7e2dc] bg-[linear-gradient(115deg,#edf8f4_0%,#fff8f3_55%,#f4f1fa_100%)] px-6 py-16 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Portfolio websites for photographers</p>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.05] md:text-6xl">A photography website should fit the work—not force the work into one generic mold.</h1>
            <p className="mt-6 max-w-3xl text-lg leading-8 text-[#5f594f]">PhotoView gives photographers one secure library, focused portfolios, complete website pages, blogs and trip reports, photo and video presentation, social campaigns, and affiliate-ready gear pages. Choose the parts that serve your audience and leave the rest out.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="inline-flex h-12 items-center gap-2 rounded-md bg-[#1d2b22] px-5 text-sm font-semibold text-white hover:bg-[#26382d]" href="/register?utm_campaign=photographer_types&utm_content=for_photographers">
                Start your free trial <ArrowRight className="size-4" />
              </Link>
              <Link className="inline-flex h-12 items-center rounded-md border border-[#b9b0a1] bg-white px-5 text-sm font-semibold" href="/photography-website-templates">Explore the designs</Link>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#6f685d]">Plans start at $39.99 annually. Every feature is included. Payment card required for a standard trial; nothing is charged until day 14.</p>
          </div>
          <div className="rounded-2xl border border-[#d8a84f] bg-[#17241d] p-7 text-white shadow-[0_24px_60px_rgba(39,55,45,0.16)] md:p-9">
            <Images className="size-8 text-[#ffd66f]" />
            <h2 className="mt-5 text-3xl font-semibold">Different photographers need different front doors.</h2>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {["Weddings", "Portraits", "Landscape", "Wildlife", "Astrophotography", "Travel", "Commercial", "Fine art", "Documentary"].map((label) => (
                <div className="rounded-md border border-white/12 bg-white/[0.05] px-4 py-3 text-sm font-semibold" key={label}>{label}</div>
              ))}
            </div>
            <p className="mt-6 text-sm leading-6 text-white/70">Create unlimited website drafts and activate focused sites for different audiences from the same PhotoView library.</p>
          </div>
        </div>
      </section>

      <section className="border-b border-[#d7e2dc] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Choose your kind of photography</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-5xl">Start with the audience you want the work to reach.</h2>
            <p className="mt-4 text-lg leading-8 text-[#5f594f]">Each specialty benefits from the same foundation—strong editing, clear sequencing, fast mobile presentation, and an obvious next step—but the website should emphasize different proof.</p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {photographerTypes.map(({ body, cta, href, icon: Icon, title: cardTitle }) => (
              <article className="flex flex-col rounded-xl border border-[#ded8cc] bg-white p-6 shadow-sm" key={cardTitle}>
                <Icon className="size-6 text-[#b37a1a]" />
                <h3 className="mt-5 text-xl font-semibold">{cardTitle}</h3>
                <p className="mt-3 flex-1 text-sm leading-6 text-[#5f594f]">{body}</p>
                <Link className="mt-6 inline-flex items-center gap-2 text-sm font-semibold underline decoration-[#d8a84f] underline-offset-4" href={href}>{cta}<ArrowRight className="size-4" /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-[#d7e2dc] bg-white px-6 py-16 md:px-10">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">A focused publishing workflow</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Finish the work in the tools you trust. Present it once in PhotoView.</h2>
            <p className="mt-5 text-lg leading-8 text-[#5f594f]">Publish selected work from Lightroom Classic, import desktop exports with Smart Folders, or upload from your computer and phone. Originals stay in the library while portfolios and websites decide what each audience sees.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["One library", "Keep photographs and video available without uploading a separate copy for every website."],
              ["Focused portfolios", "Organize work by subject, client, series, location, or purpose inside each gallery."],
              ["Complete websites", "Add About, Contact, Trips / Blog, Useful Articles, gear recommendations, and custom pages."],
              ["Share everywhere", "Publish a PhotoView site, use a custom domain, embed a live portfolio, or prepare social campaigns."],
            ].map(([heading, body]) => (
              <article className="rounded-lg border border-[#ded8cc] bg-[#fbfaf7] p-5" key={heading}>
                <h3 className="font-semibold">{heading}</h3>
                <p className="mt-2 text-sm leading-6 text-[#5f594f]">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#17241d] px-6 py-16 text-white md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#ffd66f]">Your photography already has a point of view</p>
            <h2 className="mt-3 max-w-3xl text-3xl font-semibold md:text-5xl">Build the website that lets the right people see it.</h2>
          </div>
          <Link className="inline-flex h-12 shrink-0 items-center gap-2 rounded-md bg-white px-5 text-sm font-semibold text-[#17241d]" href="/register?utm_campaign=photographer_types&utm_content=final_cta">Start your free trial <ArrowRight className="size-4" /></Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
