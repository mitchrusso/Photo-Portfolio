import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { accountFilePolicy } from "@/lib/account-policy"
import Link from "next/link"
import { JsonLd } from "@/components/seo/json-ld"

export const metadata = {
  title: "Terms and Conditions for PhotoView.io Subscribers",
  description: "Read PhotoView.io terms for subscribers and visitors, including account use, content ownership, prohibited conduct, subscriptions, storage, and service rights.",
  alternates: { canonical: "/terms" },
}

const sections = [
  {
    title: "Use of PhotoView.io",
    body: "PhotoView.io provides portfolio publishing, gallery display, storage, sharing, and related subscriber tools for photographers and creative professionals. You are responsible for the content you upload, the accuracy of your account information, and your use of the service.",
  },
  {
    title: "Subscriber accounts",
    body: "Subscribers must provide accurate registration and billing information, keep login access secure, and use the service only for lawful portfolio, gallery, and photography-related purposes. Trial accounts may be limited, modified, or ended if the account is inactive, abusive, or violates these terms.",
  },
  {
    title: "Content ownership",
    body: "You keep ownership of the photographs, text, logos, watermarks, and other materials you upload. By uploading content, you give PhotoView.io permission to host, process, resize, display, back up, and transmit that content as needed to operate the service.",
  },
  {
    title: "Subscriber-published websites and content responsibility",
    body: "Website content created or published through a subscriber account is the sole responsibility of that subscriber. This includes photographs, text, links, claims, offers, contact information, privacy disclosures, and other published material. Subscribers are responsible for having the necessary rights, keeping their content accurate, and complying with applicable laws. PhotoView.io provides hosting and publishing tools and does not create or endorse subscriber content.",
  },
  {
    title: "Prohibited content and conduct",
    body: "PhotoView.io is not a pornography, adult-content staging, illegal-content, harassment, hate, malware, or rights-infringing hosting service. Accounts using the service for prohibited content or unlawful activity may be suspended or closed immediately, with public access disabled.",
  },
  {
    title: "Copyright complaints and repeat infringement",
    body: "PhotoView.io responds expeditiously to substantially compliant copyright notices, promptly processes counter-notices, and may remove or disable access to disputed material. In appropriate circumstances, PhotoView.io may terminate subscribers or account holders who are repeat infringers. Subscribers agree not to interfere with standard technical measures used to identify or protect copyrighted works.",
  },
  {
    title: "Storage and fair use",
    body: "Plans include storage capacity. PhotoView.io may measure stored data, send alerts, pause new uploads, or require an upgrade when an account exceeds its storage capacity. We may apply reasonable safeguards to abusive or unlawful activity to protect service reliability.",
  },
  {
    title: "Billing and subscriptions",
    body: "Paid subscriptions, trials, upgrades, downgrades, cancellations, taxes, and payment methods are handled through our billing provider. Unless a plan or promotion says otherwise, subscriptions renew automatically until canceled. Optional PhotoView Archive uses one logical cloud copy with provider-managed redundancy and has a one-time $19.97 setup fee unless that fee is waived. There are no monthly Archive fees, per-file fees, restore fees, or separate Archive storage charges. Archived files use the storage allowance and remain subject to the access status of the subscriber's PhotoView plan. A subscriber who needs more capacity may choose to upgrade the existing PhotoView plan at its published price.",
  },
  {
    title: "Referral storage bonuses",
    body: "When an eligible referred trial first converts to a paid subscription, the referring subscriber receives a one-time 1 GB storage-capacity bonus. The bonus does not renew annually, does not add free subscription months, has no cash value, and cannot be transferred. Earned capacity remains available while the referring PhotoView.io account is active and in good standing.",
  },
  {
    title: "Canceled accounts, failed payments, and file retention",
    body: "PhotoView.io does not continue publicly hosting portfolios, embeds, downloads, or sharing links after paid access ends. The detailed cancellation and file-retention process below explains what happens to subscriber files when a trial is canceled, a subscription ends, or a payment method fails.",
  },
  {
    title: "Service availability",
    body: "We work to keep PhotoView.io reliable, but no online service is guaranteed to be uninterrupted or error-free. We may update, change, suspend, or discontinue features as the product evolves.",
  },
  {
    title: "Limitation of liability",
    body: "To the fullest extent allowed by law, PhotoView.io is provided as-is and we are not liable for indirect, incidental, consequential, special, or punitive damages, loss of profit, loss of data, or business interruption arising from use of the service.",
  },
]

export default function TermsPage() {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Terms and Conditions",
    description: metadata.description,
    dateModified: "2026-12-25",
    publisher: { "@type": "Organization", name: "PhotoView.io", url: "https://photoview.io/" },
    url: "https://photoview.io/terms",
  }
  return (
    <main className="min-h-screen bg-[#fbfaf7] text-[#1f211e]">
      <JsonLd data={structuredData} />
      <SiteHeader />
      <article className="mx-auto max-w-4xl px-6 py-14 md:px-10">
        <p className="text-sm uppercase tracking-[0.2em] text-[#d8a84f]">Legal</p>
        <h1 className="mt-3 text-4xl font-semibold md:text-5xl">Terms and Conditions</h1>
        <p className="mt-4 text-base leading-8 text-[#5f594f]">
          Last updated December 25, 2026. These terms explain the basic rules for using PhotoView.io as a subscriber, visitor, or account administrator.
        </p>
        <div className="mt-10 grid gap-5">
          {sections.map((section) => (
            <section
              className="scroll-mt-24 rounded-md border border-[#ded8cc] bg-white p-5 shadow-sm"
              id={
                section.title === "Content ownership"
                  ? "content-ownership"
                  : section.title === "Canceled accounts, failed payments, and file retention"
                    ? "file-retention"
                    : undefined
              }
              key={section.title}
            >
              <h2 className="text-xl font-semibold">{section.title}</h2>
              <p className="mt-3 text-base leading-8 text-[#5f594f]">{section.body}</p>
              {section.title === "Copyright complaints and repeat infringement" ? (
                <Link className="mt-3 inline-flex font-semibold text-[#6f4d12] underline" href="/copyright">
                  Read the Copyright &amp; DMCA Policy
                </Link>
              ) : null}
              {section.title === "Canceled accounts, failed payments, and file retention" ? (
                <div className="mt-5 grid gap-3">
                  {accountFilePolicy.map((item) => (
                    <div className="rounded-md border border-[#eee7dc] bg-[#fbfaf7] p-4" key={item.title}>
                      <h3 className="text-base font-semibold">{item.title}</h3>
                      <p className="mt-2 text-sm leading-7 text-[#5f594f]">{item.body}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </section>
          ))}
        </div>
      </article>
      <SiteFooter />
    </main>
  )
}
