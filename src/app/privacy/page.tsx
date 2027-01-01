import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { JsonLd } from "@/components/seo/json-ld"
import Link from "next/link"

export const metadata = {
  title: "PhotoView.io Privacy Policy: Data Use and Security",
  description: "Learn how PhotoView.io collects, uses, stores, and protects data for visitors and subscribers, including payments, analytics, email, and public galleries.",
  alternates: { canonical: "/privacy" },
}

const sections = [
  {
    title: "Information we collect",
    body: "We may collect account details such as name, email address, phone number, website, plan selection, billing status, login activity, storage usage, legal acceptance records, and support or contact messages. Subscribers may also upload photographs, gallery names, captions, watermarks, social links, and portfolio settings.",
  },
  {
    title: "How we use information",
    body: "We use information to provide the service, process trial registrations and subscriptions, send login links and onboarding emails, meter usage, prevent abuse, improve the product, respond to support requests, and communicate important account or billing updates.",
  },
  {
    title: "AI and model training",
    body: "PhotoView.io does not use subscriber data, uploaded photographs, videos, captions, or portfolio content to train AI models. Subscriber images remain the subscriber's work and are processed only as needed to provide the PhotoView.io service and features the subscriber chooses to use.",
  },
  {
    title: "Payments",
    body: "Payment details are processed by Stripe or another payment provider. PhotoView.io does not store full credit card numbers on its own servers. Billing providers may collect payment, tax, fraud-prevention, and compliance information according to their own policies.",
  },
  {
    title: "Email and automations",
    body: "We may send transactional emails, onboarding messages, trial education, usage alerts, upgrade prompts, and account notices. Marketing messages should include an unsubscribe or preference option when required.",
  },
  {
    title: "Storage and service providers",
    body: "We use service providers for hosting, database storage, file storage, email delivery, payments, analytics, and infrastructure operations. These providers may process data only as needed to operate PhotoView.io.",
  },
  {
    title: "Analytics and advertising measurement",
    body: "PhotoView.io offers optional HeyCatch, Google Analytics, Rybbit analytics, the Reddit Pixel, the Meta Pixel and Conversions API, and an OpenAI conversion pixel to measure page visits, registration-page views, completed registration forms, successful trial activations, campaign performance, and advertising attribution. For public marketing pages and published articles, our server also sends PostHog a public page or article label and a pseudonymous identifier that changes daily. We exclude signed-in browsing. With optional analytics enabled, a first-party cookie remembers the last qualifying public view for seven days. Pricing keeps an earlier source. At registration we replace the view reference with a withdrawal handle and use a temporary internal link for up to 28 days to count trial activations and first paid subscriptions. Privacy Choices can remove pending attribution in that browser. PostHog receives daily conversion totals by public label. For tagged PhotoView social links, we also report the platform and post date on arrival and in separate daily conversion totals. The last tagged social visit can receive credit for seven days before registration. Another tagged campaign replaces it. We do not send photographs, page content, URLs, account details, or payment information to PostHog. These tools stay off until a visitor accepts optional analytics. They may receive page, browser, device, network, referrer, cookie, or similar pixel information according to the provider's own privacy terms. PhotoView.io does not send names, email addresses, phone numbers, or subscriber account identifiers through these tools.",
  },
  {
    title: "Public galleries",
    body: "Content that a subscriber marks public may be visible to visitors and shareable through public links, embeds, search previews, and social sharing tools. Subscribers should not publish private, sensitive, or third-party content unless they have the right to do so.",
  },
  {
    title: "Subscriber-published websites",
    body: "This Privacy Policy describes how PhotoView.io processes information as the platform provider. It is not a privacy policy created for an individual subscriber's website. Subscribers are responsible for their website content, external services, and any additional privacy notices or disclosures their own activities require.",
  },
  {
    title: "Data retention and security",
    body: "We use reasonable technical and organizational measures to protect account and gallery data. No system is perfectly secure. We retain information as needed for account operation, legal obligations, backups, abuse prevention, and business records.",
  },
  {
    title: "Your choices",
    body: "Visitors can accept or reject optional analytics at any time through Privacy Choices. PhotoView.io also honors the browser's Global Privacy Control signal by keeping optional analytics and advertising tools disabled. Subscribers may update account settings, change public/private gallery status, remove content, cancel subscriptions, and contact us about data questions. Some information may be retained where required for billing, security, dispute, or legal reasons.",
  },
  {
    title: "Privacy and data requests",
    body: "To request access to, correction of, export of, or deletion of personal information associated with your PhotoView.io account, email support@photoview.io with the subject Privacy Request. We may need to verify your identity before fulfilling a request. We respond within the time required by applicable law and may retain information when necessary for billing, security, fraud prevention, disputes, or legal obligations.",
  },
]

export default function PrivacyPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Privacy Policy",
    description: metadata.description,
    dateModified: "2026-11-19",
    publisher: { "@type": "Organization", name: "PhotoView.io", url: "https://photoview.io/" },
    url: "https://photoview.io/privacy",
  }
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <JsonLd data={structuredData} />
      <SiteHeader />
      <article className="mx-auto max-w-4xl px-6 py-14 md:px-10">
        <p className="text-sm uppercase tracking-[0.2em] text-[#d8a84f]">Legal</p>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Privacy Policy</h1>
        <p className="mt-4 text-base leading-8 text-[#5f594f]">
          Last updated December 31, 2026. This policy explains how PhotoView.io collects, uses, and protects information from visitors, trial users, and subscribers.
        </p>
        <div className="mt-10 grid gap-5">
          {sections.map((section) => (
            <section
              className="scroll-mt-24 rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm"
              id={
                section.title === "Privacy and data requests"
                  ? "privacy-requests"
                  : section.title === "Data retention and security"
                    ? "data-retention-security"
                    : undefined
              }
              key={section.title}
            >
              <h2 className="text-xl font-semibold">{section.title}</h2>
              <p className="mt-3 text-base leading-8 text-[#5f594f]">{section.body}</p>
            </section>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-4 text-sm font-semibold">
          <Link className="underline underline-offset-4" href="/privacy-choices">Manage optional analytics</Link>
          <a className="underline underline-offset-4" href="mailto:support@photoview.io?subject=Privacy%20Request">Send a privacy request</a>
        </div>
      </article>
      <SiteFooter />
    </main>
  )
}
