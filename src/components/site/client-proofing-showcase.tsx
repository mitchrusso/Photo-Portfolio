import Link from "next/link"

export function ClientProofingShowcase() {
  return (
    <section className="border-b border-[#ded8cc] bg-[#fbf8f2] px-5 py-10 md:px-10 md:py-16" aria-label="Client photo proofing">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#76500b]">Client photo proofing · included in every plan</p>
        <h2 className="mt-3 text-3xl font-semibold text-[#1f211e] md:text-4xl">Show the proofs. See the choices.</h2>
        <p className="mt-4 max-w-3xl leading-7 text-[#5f594f]">Create a portfolio or a website for your client, show only their photographs, and collect their selections and private notes in PhotoView.</p>
        <ol className="mt-7 grid gap-5 md:grid-cols-3">
          <li><h3 className="font-semibold">1. Choose what to share</h3><p className="mt-2 text-sm leading-6 text-[#5f594f]">Enable client selections for that portfolio, turn on notes if you want them, and share its link. Existing passwords and private-link controls still apply.</p></li>
          <li><h3 className="font-semibold">2. Let your client review</h3><p className="mt-2 text-sm leading-6 text-[#5f594f]">Clients enter their name once—no account needed—then select photos, mark others not selected, and add notes. They submit when finished.</p></li>
          <li><h3 className="font-semibold">3. Review the results</h3><p className="mt-2 text-sm leading-6 text-[#5f594f]">Your dashboard shows completed reviews. Filter for selected photos or photos with notes, and see each reviewer’s choices separately.</p></li>
        </ol>
        <p className="mt-6 text-sm leading-6 text-[#5f594f]">Start with the Client Proofs template or use your existing design. Client selections are optional for each portfolio. Your first live website is included; additional live websites cost $1.29 per month.</p>
        <Link className="mt-5 inline-flex min-h-11 items-center rounded-md bg-[#1d2b22] px-5 py-3 text-sm font-semibold text-white" href="/register">Start your free trial</Link>
        <p className="mt-2 text-xs text-[#5f594f]">No charge until day 14. Cancel your trial in one click from your account.</p>
      </div>
    </section>
  )
}
