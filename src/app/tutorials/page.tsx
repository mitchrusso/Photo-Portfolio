import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRight, BookOpenCheck, Clock3, MonitorSmartphone } from "lucide-react"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { JsonLd } from "@/components/seo/json-ld"
import { HelpTaskLibrary } from "@/components/ai/help-task-library"
import { aiHelpRecipes } from "@/lib/ai-help-recipes"
import { productTutorials } from "@/data/product-tutorials"

export const metadata: Metadata = {
  title: "PhotoView.io Help Center: Tutorials and Guides",
  description:
    "Step-by-step PhotoView help for websites, Archive uploads and recovery, desktop sync, client proofing, and mobile presentation.",
  alternates: {
    canonical: "/tutorials",
  },
  openGraph: {
    description: "Step-by-step PhotoView help for websites, Archive uploads and recovery, desktop sync, client proofing, and mobile presentation.",
    images: [{ alt: "PhotoView Help Center and tutorials", height: 630, url: "/opengraph-image", width: 1200 }],
    siteName: "PhotoView.io",
    title: "PhotoView.io Help Center: Tutorials and Guides",
    type: "website",
    url: "https://photoview.io/tutorials",
  },
  twitter: { card: "summary_large_image", description: "Illustrated PhotoView tutorials for photographers.", images: ["/opengraph-image"], title: "PhotoView.io Help Center: Tutorials and Guides" },
}

export default function TutorialsPage() {
  const tutorials = [...productTutorials].sort((left, right) => left.order - right.order)
  const series = [
    { category: "Archive, proofing, and presentation" as const, description: "Complete workflows for private backups, retrieval, client reviews, and photo presentation, with checks before you finish.", kicker: "Start with a task", title: "Archive, proofing, and presentation" },
    {
      category: "Build your website" as const,
      description: "Start with the beginner’s tour, then work through identity, layout, content, responsive review, custom-domain setup, publishing, and public verification.",
      kicker: "Series 1",
      title: "Build your website",
    },
    {
      category: "Publish from Adobe" as const,
      description: "Prepare finished photographs in Adobe, carry useful metadata into PhotoView, and verify the destination portfolio before sharing it.",
      kicker: "Publishing workflows",
      title: "Publish from Adobe",
    },
  ]
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@id": "https://photoview.io/tutorials#page",
        "@type": "CollectionPage",
        name: "PhotoView Tutorials",
        description: metadata.description,
        isPartOf: { "@id": "https://photoview.io/#website" },
        url: "https://photoview.io/tutorials",
      },
      {
        "@id": "https://photoview.io/#organization",
        "@type": "Organization",
        name: "PhotoView.io",
        url: "https://photoview.io/",
      },
    ],
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <JsonLd data={structuredData} />
      <SiteHeader />
      <section className="border-b border-[#ded8cc] bg-[#f5f1ea] px-6 py-14 md:px-10 md:py-18">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm uppercase tracking-[0.2em] text-[#b37a1a]">PhotoView Help Center</p>
          <div className="mt-4 grid gap-7 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <h1 className="max-w-4xl text-4xl font-semibold leading-tight md:text-6xl">
                Build and publish your photography with confidence.
              </h1>
              <p className="mt-5 max-w-3xl text-lg leading-8 text-[#5f594f]">
                Choose a complete workflow below, or search the task library for a specific button or result. Each lesson explains what to prepare, what to do, and how to check the result.
              </p>
            </div>
            <div className="grid gap-3 rounded-md border border-[#d7cec0] bg-white p-5 shadow-sm sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
              <div>
                <BookOpenCheck className="size-5 text-[#b37a1a]" />
                <p className="mt-2 text-2xl font-semibold">{tutorials.length}</p>
                <p className="text-sm text-[#6f685d]">guided lessons</p>
              </div>
              <div>
                <Clock3 className="size-5 text-[#b37a1a]" />
                <p className="mt-2 text-2xl font-semibold">6–12 min</p>
                <p className="text-sm text-[#6f685d]">per lesson</p>
              </div>
              <div>
                <MonitorSmartphone className="size-5 text-[#b37a1a]" />
                <p className="mt-2 text-2xl font-semibold">Practical steps</p>
                <p className="text-sm text-[#6f685d]">with completion checks</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-12 md:px-10">
        <div className="mx-auto max-w-6xl">
          <HelpTaskLibrary recipes={aiHelpRecipes} />
          <div className="space-y-14">
            {series.map((section) => {
              const sectionTutorials = tutorials.filter((tutorial) => tutorial.category === section.category)
              if (sectionTutorials.length === 0) return null

              return (
                <section key={section.category}>
                  <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.18em] text-[#8a8175]">{section.kicker}</p>
                      <h2 className="mt-2 text-3xl font-semibold">{section.title}</h2>
                    </div>
                    <p className="max-w-xl text-sm leading-6 text-[#6f685d]">{section.description}</p>
                  </div>

                  <div className="grid gap-5 md:grid-cols-2">
                    {sectionTutorials.map((tutorial) => (
                      <article className="group flex min-h-[390px] flex-col overflow-hidden rounded-md border border-[#ded8cc] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md" key={tutorial.slug}>
                        {tutorial.screenshot ? <div className="flex aspect-[16/9] items-center justify-center overflow-hidden border-b border-[#ded8cc] bg-[#e9e5dd]">
                          <Image
                            alt={tutorial.screenshot.alt}
                            className="h-full w-full object-contain"
                            height={900}
                            sizes="(max-width: 768px) 100vw, 50vw"
                            src={tutorial.screenshot.src}
                            width={1600}
                          />
                        </div> : null}
                        <div className="flex flex-1 flex-col p-6">
                          <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.16em] text-[#8a8175]">
                            <span>{tutorial.category}</span>
                            <span>{tutorial.readTime}</span>
                          </div>
                          <h3 className="mt-5 text-2xl font-semibold leading-tight">{tutorial.title}</h3>
                          <p className="mt-3 flex-1 text-base leading-7 text-[#5f594f]">{tutorial.summary}</p>
                          <p className="mt-5 border-l-2 border-[#d8a84f] pl-3 text-sm leading-6 text-[#6f685d]">
                            {tutorial.outcome}
                          </p>
                          <Link className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#1d2b22] group-hover:text-[#9c6f1d]" href={`/tutorials/${tutorial.slug}`}>
                            Start tutorial
                            <ArrowRight className="size-4" />
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-[#ded8cc] bg-white px-6 py-10 md:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 rounded-md border border-[#ded8cc] bg-[#f5f1ea] p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold">Need an answer while you work?</h2>
            <p className="mt-2 text-base leading-7 text-[#5f594f]">
              Subscribers can also use Ask AI How To, Edit Hints, and Tours inside My Website.
            </p>
          </div>
          <Link className="inline-flex h-11 shrink-0 items-center justify-center rounded-md bg-[#1d2b22] px-4 text-sm font-semibold text-white hover:bg-[#26382d]" href="/dashboard?panel=website">
            Open My Website
          </Link>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
