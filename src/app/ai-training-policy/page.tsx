import type { Metadata } from "next"
import Link from "next/link"
import { ShieldCheck } from "lucide-react"

import { JsonLd } from "@/components/seo/json-ld"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"

const title = "PhotoView.io AI Training Policy"
const description = "PhotoView.io does not use subscriber photographs, videos, captions, portfolio content, or account data to train AI models."

export const metadata: Metadata = {
  alternates: { canonical: "/ai-training-policy" },
  description,
  openGraph: { description, title, type: "website", url: "/ai-training-policy" },
  title,
}

export default function AiTrainingPolicyPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    description,
    name: title,
    url: "https://photoview.io/ai-training-policy",
  }

  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <JsonLd data={structuredData} />
      <SiteHeader />
      <section className="border-b border-[#ded8cc] bg-[#f5f1ea] px-6 py-16 md:px-10">
        <div className="mx-auto max-w-4xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">Your work stays yours</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-6xl">PhotoView.io does not train AI models on subscriber work.</h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[#5f594f]">Your photographs, videos, captions, portfolio content, and private account data are not used to train PhotoView.io models or third-party AI models.</p>
        </div>
      </section>
      <section className="px-6 py-14 md:px-10">
        <div className="mx-auto max-w-4xl rounded-md border border-[#ded8cc] bg-white p-7 shadow-sm">
          <ShieldCheck className="size-8 text-[#b37a1a]" />
          <h2 className="mt-5 text-2xl font-semibold">What this commitment covers</h2>
          <ul className="mt-5 space-y-3 leading-7 text-[#5f594f]">
            <li>Subscriber photographs and videos.</li>
            <li>Captions, portfolio text, gallery structure, and website content.</li>
            <li>Private account, subscriber, and usage data.</li>
          </ul>
          <p className="mt-6 leading-7 text-[#5f594f]">PhotoView.io may provide optional AI-assisted features, but using those features does not change this training policy. For the complete data-handling terms, read the <Link className="font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/privacy">Privacy Policy</Link>.</p>
          <p className="mt-4 leading-7 text-[#5f594f]">Questions? <Link className="font-semibold underline decoration-[#d8a84f] underline-offset-4" href="/contact">Contact PhotoView.io support</Link>.</p>
        </div>
      </section>
      <SiteFooter />
    </main>
  )
}
