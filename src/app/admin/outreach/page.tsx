import { ArrowLeft, FileCheck2, LockKeyhole, MailPlus, ShieldCheck, Upload, Users } from "lucide-react"
import Link from "next/link"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"

import { auth } from "@/auth"
import { logAdminAuditEvent } from "@/lib/admin-audit"
import { isSuperAdminSession } from "@/lib/admin-access"
import { hasValidSuperAdminMfa } from "@/lib/admin-mfa"
import { getPrismaClient } from "@/lib/db"
import { emailRecipientHash } from "@/lib/email-suppression"
import {
  defaultMarketingSequence,
  marketingAudienceSourceTypes,
  parseMarketingAudienceCsv,
  parseMarketingSequenceDraft,
  prepareMarketingAudienceImport,
  type MarketingAudienceSourceType,
  type MarketingSequenceStepDraft,
} from "@/lib/marketing-audience"

export const dynamic = "force-dynamic"

type OutreachPageProps = {
  searchParams?: Promise<{ error?: string; list?: string; saved?: string }>
}

const inputClass = "mt-1 h-11 w-full rounded-md border border-[#d7cec0] bg-white px-3 text-sm outline-none focus:border-[#b58835]"
const textareaClass = "mt-1 min-h-32 w-full rounded-md border border-[#d7cec0] bg-white p-3 text-sm leading-6 outline-none focus:border-[#b58835]"

function safeText(value: FormDataEntryValue | null, limit = 500) {
  return typeof value === "string" ? value.trim().slice(0, limit) : ""
}

function safeSourceType(value: FormDataEntryValue | null): MarketingAudienceSourceType {
  const candidate = safeText(value, 40) as MarketingAudienceSourceType
  return marketingAudienceSourceTypes.includes(candidate) ? candidate : "PURCHASED"
}

function sequenceFromForm(formData: FormData) {
  return Array.from({ length: 3 }, (_, index): MarketingSequenceStepDraft => ({
    body: safeText(formData.get(`body-${index + 1}`), 8_000),
    delayDays: Math.max(0, Math.min(60, Number(formData.get(`delay-${index + 1}`)) || 0)),
    position: index + 1,
    subject: safeText(formData.get(`subject-${index + 1}`), 160),
  })).filter((step) => step.subject && step.body)
}

async function requireOutreachAdmin(nextPath = "/admin/outreach") {
  const session = await auth()
  if (!session?.user) redirect("/login")
  if (!isSuperAdminSession(session)) redirect("/account")
  if (!(await hasValidSuperAdminMfa(session))) redirect(`/admin/verify?next=${encodeURIComponent(nextPath)}`)
  return session
}

async function importAudience(formData: FormData) {
  "use server"

  const session = await requireOutreachAdmin()
  const name = safeText(formData.get("name"), 120)
  const sourceType = safeSourceType(formData.get("sourceType"))
  const vendorName = safeText(formData.get("vendorName"), 160)
  const sourceDescription = safeText(formData.get("sourceDescription"), 1_000)
  const physicalAddress = safeText(formData.get("physicalAddress"), 500)
  const file = formData.get("file")

  if (!name || !physicalAddress || !(file instanceof File) || file.size === 0) {
    redirect("/admin/outreach?error=missing-import-fields")
  }
  if (file.size > 2_000_000) redirect("/admin/outreach?error=file-too-large")

  let rows
  try {
    rows = parseMarketingAudienceCsv(await file.text())
  } catch {
    redirect("/admin/outreach?error=invalid-csv")
  }

  const prisma = getPrismaClient()
  const normalizedCandidates = Array.from(new Set(rows.map((row) => row.email.trim().toLowerCase()).filter(Boolean)))
  const recipientHashes = normalizedCandidates.map(emailRecipientHash)
  const [users, trials, suppressions] = await Promise.all([
    prisma.user.findMany({ select: { email: true }, where: { email: { in: normalizedCandidates, mode: "insensitive" } } }),
    prisma.trialSignup.findMany({ select: { email: true }, where: { email: { in: normalizedCandidates, mode: "insensitive" } } }),
    prisma.emailSuppression.findMany({ select: { recipientHash: true }, where: { recipientHash: { in: recipientHashes } } }),
  ])
  const prepared = prepareMarketingAudienceImport({
    existingEmails: [...users.map((row) => row.email), ...trials.map((row) => row.email)],
    rows,
    sourceType,
    suppressedHashes: suppressions.map((row) => row.recipientHash),
  })
  if (prepared.recipients.length === 0) redirect("/admin/outreach?error=no-recipients")

  const audience = await prisma.$transaction(async (transaction) => {
    const created = await transaction.marketingAudienceList.create({
      data: {
        createdById: session.user.id,
        name,
        physicalAddress,
        replyTo: "mitch@photoview.io",
        senderName: "Mitch Russo",
        sequenceDraft: defaultMarketingSequence(),
        sourceDescription: sourceDescription || null,
        sourceType,
        status: sourceType === "PURCHASED" ? "QUARANTINED" : "REVIEW_REQUIRED",
        vendorName: vendorName || null,
      },
    })
    await transaction.marketingAudienceRecipient.createMany({
      data: prepared.recipients.map((recipient) => ({
        consentAt: recipient.consentAt,
        consentSource: recipient.consentSource,
        countryCode: recipient.countryCode,
        email: recipient.email,
        firstName: recipient.firstName,
        holdReason: recipient.holdReason,
        lastName: recipient.lastName,
        listId: created.id,
        normalizedEmail: recipient.normalizedEmail,
        recipientHash: recipient.recipientHash,
        status: recipient.status,
      })),
      skipDuplicates: true,
    })
    return created
  })

  const requestHeaders = await headers()
  await logAdminAuditEvent({
    action: "MARKETING_AUDIENCE_IMPORTED",
    ipAddress: requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim(),
    metadata: {
      duplicateCount: prepared.duplicateCount,
      recipientCount: prepared.recipients.length,
      sourceType,
      status: audience.status,
      summary: prepared.summary,
    },
    session,
    targetId: audience.id,
    targetType: "MarketingAudienceList",
    userAgent: requestHeaders.get("user-agent"),
  })
  revalidatePath("/admin/outreach")
  redirect(`/admin/outreach?list=${encodeURIComponent(audience.id)}&saved=imported`)
}

async function saveSequence(formData: FormData) {
  "use server"

  const session = await requireOutreachAdmin()
  const listId = safeText(formData.get("listId"), 100)
  const senderName = safeText(formData.get("senderName"), 120)
  const replyTo = safeText(formData.get("replyTo"), 254).toLowerCase()
  const physicalAddress = safeText(formData.get("physicalAddress"), 500)
  const steps = sequenceFromForm(formData)
  if (!listId || !senderName || !replyTo.includes("@") || !physicalAddress || steps.length !== 3) {
    redirect(`/admin/outreach?list=${encodeURIComponent(listId)}&error=invalid-sequence`)
  }

  const prisma = getPrismaClient()
  const updated = await prisma.marketingAudienceList.updateMany({
    data: { physicalAddress, replyTo, senderName, sequenceDraft: steps },
    where: { id: listId },
  })
  if (updated.count !== 1) redirect("/admin/outreach?error=list-not-found")

  const requestHeaders = await headers()
  await logAdminAuditEvent({
    action: "MARKETING_SEQUENCE_DRAFT_SAVED",
    ipAddress: requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim(),
    metadata: { stepCount: steps.length },
    session,
    targetId: listId,
    targetType: "MarketingAudienceList",
    userAgent: requestHeaders.get("user-agent"),
  })
  revalidatePath("/admin/outreach")
  redirect(`/admin/outreach?list=${encodeURIComponent(listId)}&saved=sequence`)
}

function sourceLabel(sourceType: string) {
  if (sourceType === "EXPLICIT_OPT_IN") return "Documented opt-in"
  if (sourceType === "EXISTING_CUSTOMER") return "Existing customer"
  return "Purchased / third-party"
}

function errorMessage(error?: string) {
  if (error === "missing-import-fields") return "Add a list name, physical mailing address, and CSV file. Nothing was imported."
  if (error === "file-too-large") return "The CSV is larger than 2 MB. Split it into smaller files. Nothing was imported."
  if (error === "invalid-csv") return "The CSV could not be read. Include an email header and check quoted values. Nothing was imported."
  if (error === "no-recipients") return "No unique recipient rows were found. Nothing was imported."
  if (error === "invalid-sequence") return "Complete all three subjects, messages, sender details, and the physical address."
  if (error === "list-not-found") return "That audience list no longer exists."
  return null
}

export default async function AudienceOutreachPage({ searchParams }: OutreachPageProps) {
  await requireOutreachAdmin()
  const params = await searchParams
  const prisma = getPrismaClient()
  const lists = await prisma.marketingAudienceList.findMany({
    include: { _count: { select: { recipients: true } } },
    orderBy: { createdAt: "desc" },
    take: 30,
  })
  const selected = lists.find((list) => list.id === params?.list) ?? lists[0] ?? null
  const statusRows = selected
    ? await prisma.marketingAudienceRecipient.groupBy({
        by: ["status"],
        _count: { _all: true },
        where: { listId: selected.id },
      })
    : []
  const statusCounts = new Map(statusRows.map((row) => [row.status, row._count._all]))
  const sequence = selected ? parseMarketingSequenceDraft(selected.sequenceDraft) : defaultMarketingSequence()
  const error = errorMessage(params?.error)

  return (
    <main className="min-h-screen bg-[#f7f5f0] px-5 py-8 text-[#1d1d1b] md:px-10">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col gap-5 border-b border-[#ded6c9] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold" href="/admin">
              <ArrowLeft className="size-4" /> Back to SuperAdmin
            </Link>
            <p className="mt-5 text-sm uppercase tracking-[0.2em] text-[#b58835]">Audience outreach</p>
            <h1 className="mt-2 text-4xl font-semibold">Photographer introduction sequences</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-[#6b6257]">Import and screen an audience, prepare a sequence, and keep opt-outs authoritative. Sending remains locked until every recipient and provider requirement is satisfied.</p>
          </div>
          <div className="rounded-md border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950 lg:max-w-md">
            <strong className="flex items-center gap-2"><LockKeyhole className="size-4" /> Purchased lists are quarantined</strong>
            PhotoView’s current provider does not permit cold outreach or purchased-list delivery. Imports are retained for review but never queued or sent.
          </div>
        </header>

        {error ? <p className="mt-5 rounded-md border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800" role="alert">{error}</p> : null}
        {params?.saved ? <p className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800" role="status">{params.saved === "sequence" ? "Sequence draft saved. Nothing was scheduled or sent." : "Audience imported and screened. Nothing was scheduled or sent."}</p> : null}

        <section className="mt-6 grid gap-4 md:grid-cols-3">
          <div className="rounded-md border border-[#ded6c9] bg-white p-5"><Users className="size-5 text-[#b58835]" /><p className="mt-4 text-xs uppercase tracking-wider text-[#8a8072]">Audience lists</p><p className="mt-2 text-3xl font-semibold">{lists.length}</p></div>
          <div className="rounded-md border border-[#ded6c9] bg-white p-5"><FileCheck2 className="size-5 text-[#b58835]" /><p className="mt-4 text-xs uppercase tracking-wider text-[#8a8072]">Selected recipients</p><p className="mt-2 text-3xl font-semibold">{selected?._count.recipients ?? 0}</p></div>
          <div className="rounded-md border border-[#ded6c9] bg-white p-5"><ShieldCheck className="size-5 text-[#b58835]" /><p className="mt-4 text-xs uppercase tracking-wider text-[#8a8072]">Eligible after screening</p><p className="mt-2 text-3xl font-semibold">{statusCounts.get("ELIGIBLE") ?? 0}</p></div>
        </section>

        <div className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_1.3fr]">
          <section className="rounded-md border border-[#ded6c9] bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold">1. Import and screen a list</h2>
            <p className="mt-2 text-sm leading-6 text-[#6b6257]">CSV headers may include email, first_name, last_name, country, consent_date, and consent_source. Duplicate, suppressed, and existing PhotoView addresses are held automatically.</p>
            <form action={importAudience} className="mt-5 grid gap-4">
              <label className="text-sm font-semibold">List name<input className={inputClass} name="name" placeholder="December photographer leads" required /></label>
              <label className="text-sm font-semibold">Source type<select className={inputClass} defaultValue="PURCHASED" name="sourceType"><option value="PURCHASED">Purchased / third-party list</option><option value="EXPLICIT_OPT_IN">Documented explicit opt-in</option><option value="EXISTING_CUSTOMER">Existing customer relationship</option></select></label>
              <label className="text-sm font-semibold">Vendor or source<input className={inputClass} name="vendorName" placeholder="List vendor or signup source" /></label>
              <label className="text-sm font-semibold">Source notes<textarea className={textareaClass} name="sourceDescription" placeholder="Where the addresses came from and what permission was represented" /></label>
              <label className="text-sm font-semibold">Business postal address<input className={inputClass} name="physicalAddress" placeholder="Required in every future commercial email" required /></label>
              <label className="rounded-md border border-dashed border-[#cdbfAA] bg-[#fbfaf7] p-4 text-sm font-semibold"><span className="flex items-center gap-2"><Upload className="size-4" /> CSV file</span><input accept=".csv,text/csv" className="mt-3 block w-full text-sm font-normal" name="file" required type="file" /></label>
              <button className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#1a211b] px-4 text-sm font-semibold text-white" type="submit"><MailPlus className="size-4" /> Import and screen—do not send</button>
            </form>
          </section>

          <section className="rounded-md border border-[#ded6c9] bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div><h2 className="text-xl font-semibold">2. Review the audience</h2><p className="mt-2 text-sm text-[#6b6257]">Every status is decided before any future enrollment.</p></div>
              {selected ? <span className="rounded-full bg-[#f2eee7] px-3 py-1 text-xs font-semibold">{selected.status}</span> : null}
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {lists.map((list) => <Link className={`rounded-md border px-3 py-2 text-sm ${selected?.id === list.id ? "border-[#b58835] bg-[#fff8e8] font-semibold" : "border-[#ded6c9]"}`} href={`/admin/outreach?list=${encodeURIComponent(list.id)}`} key={list.id}>{list.name} · {list._count.recipients}</Link>)}
              {lists.length === 0 ? <p className="rounded-md border border-dashed border-[#d7cec0] p-5 text-sm text-[#6b6257]">No audience has been imported.</p> : null}
            </div>
            {selected ? <>
              <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[['Eligible', 'ELIGIBLE'], ['Purchased hold', 'PURCHASED_HOLD'], ['Consent hold', 'CONSENT_HOLD'], ['Existing relationship', 'EXISTING_HOLD'], ['Suppressed', 'SUPPRESSED'], ['Invalid', 'INVALID']].map(([label, status]) => <div className="rounded-md bg-[#fbfaf7] p-3" key={status}><dt className="text-xs uppercase tracking-wider text-[#8a8072]">{label}</dt><dd className="mt-2 text-2xl font-semibold">{statusCounts.get(status) ?? 0}</dd></div>)}
              </dl>
              <p className="mt-4 text-xs leading-5 text-[#6b6257]">Source: {sourceLabel(selected.sourceType)}{selected.vendorName ? ` · ${selected.vendorName}` : ""}. Imported {selected.createdAt.toLocaleString("en-US", { timeZone: "America/New_York" })}.</p>
            </> : null}
          </section>
        </div>

        {selected ? <section className="mt-6 rounded-md border border-[#ded6c9] bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#eee7dc] pb-5 md:flex-row md:items-start md:justify-between">
            <div><h2 className="text-xl font-semibold">3. Prepare the sequence</h2><p className="mt-2 text-sm text-[#6b6257]">Draft up to three messages. Saving never activates delivery.</p></div>
            <span className="inline-flex items-center gap-2 rounded-md bg-[#f2eee7] px-3 py-2 text-xs font-semibold"><LockKeyhole className="size-4" /> Activation unavailable</span>
          </div>
          <form action={saveSequence} className="mt-5">
            <input name="listId" type="hidden" value={selected.id} />
            <div className="grid gap-4 md:grid-cols-3">
              <label className="text-sm font-semibold">Sender name<input className={inputClass} defaultValue={selected.senderName} name="senderName" required /></label>
              <label className="text-sm font-semibold">Reply-to address<input className={inputClass} defaultValue={selected.replyTo} name="replyTo" required type="email" /></label>
              <label className="text-sm font-semibold">Business postal address<input className={inputClass} defaultValue={selected.physicalAddress} name="physicalAddress" required /></label>
            </div>
            <div className="mt-6 grid gap-4 lg:grid-cols-3">
              {sequence.map((step) => <article className="rounded-md border border-[#eee7dc] bg-[#fbfaf7] p-4" key={step.position}>
                <div className="flex items-center justify-between gap-3"><h3 className="font-semibold">Email {step.position}</h3><label className="text-xs font-semibold">Wait <input className="ml-1 h-9 w-16 rounded border border-[#d7cec0] px-2" defaultValue={step.delayDays} max="60" min="0" name={`delay-${step.position}`} type="number" /> days</label></div>
                <label className="mt-4 block text-sm font-semibold">Subject<input className={inputClass} defaultValue={step.subject} name={`subject-${step.position}`} required /></label>
                <label className="mt-4 block text-sm font-semibold">Message<textarea className={`${textareaClass} min-h-64`} defaultValue={step.body} name={`body-${step.position}`} required /></label>
              </article>)}
            </div>
            <button className="mt-5 inline-flex h-11 items-center justify-center rounded-md bg-[#1a211b] px-5 text-sm font-semibold text-white" type="submit">Save sequence draft—do not send</button>
          </form>
        </section> : null}
      </div>
    </main>
  )
}
