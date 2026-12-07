import { emailRecipientHash, normalizedEmail } from "./email-suppression.ts"

export const marketingAudienceSourceTypes = ["PURCHASED", "EXPLICIT_OPT_IN", "EXISTING_CUSTOMER"] as const
export type MarketingAudienceSourceType = typeof marketingAudienceSourceTypes[number]

export const marketingRecipientStatuses = ["ELIGIBLE", "PURCHASED_HOLD", "CONSENT_HOLD", "EXISTING_HOLD", "SUPPRESSED", "INVALID"] as const
export type MarketingRecipientStatus = typeof marketingRecipientStatuses[number]

export type ParsedMarketingAudienceRow = {
  consentAt: Date | null
  consentSource: string | null
  countryCode: string | null
  email: string
  firstName: string | null
  lastName: string | null
  rowNumber: number
}

export type PreparedMarketingRecipient = ParsedMarketingAudienceRow & {
  holdReason: string | null
  normalizedEmail: string
  recipientHash: string
  status: MarketingRecipientStatus
}

export type MarketingSequenceStepDraft = {
  body: string
  delayDays: number
  position: number
  subject: string
}

const MAX_AUDIENCE_ROWS = 10_000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const headerAliases = {
  consentAt: ["consent_at", "consent_date", "opt_in_at", "opt_in_date", "permission_date"],
  consentSource: ["consent_source", "opt_in_source", "permission_source", "permission_basis"],
  countryCode: ["country", "country_code", "countrycode"],
  email: ["email", "email_address", "emailaddress"],
  firstName: ["first_name", "firstname", "first"],
  lastName: ["last_name", "lastname", "last"],
} as const

function cleanHeader(value: string) {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "")
}

function parseCsvRecords(value: string) {
  const records: string[][] = []
  let field = ""
  let record: string[] = []
  let quoted = false

  for (let index = 0; index < value.length; index += 1) {
    const character = value[index]
    if (character === '"') {
      if (quoted && value[index + 1] === '"') {
        field += '"'
        index += 1
      } else {
        quoted = !quoted
      }
      continue
    }
    if (character === "," && !quoted) {
      record.push(field)
      field = ""
      continue
    }
    if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && value[index + 1] === "\n") index += 1
      record.push(field)
      field = ""
      if (record.some((item) => item.trim())) records.push(record)
      record = []
      continue
    }
    field += character
  }

  if (quoted) throw new Error("The CSV contains an unfinished quoted value.")
  record.push(field)
  if (record.some((item) => item.trim())) records.push(record)
  return records
}

function headerIndex(headers: string[], aliases: readonly string[]) {
  return headers.findIndex((header) => aliases.some((alias) => alias === header))
}

function cell(record: string[], index: number) {
  const value = index >= 0 ? record[index]?.trim() : ""
  return value || null
}

function parseConsentDate(value: string | null) {
  if (!value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function parseMarketingAudienceCsv(value: string) {
  const records = parseCsvRecords(value.replace(/^\uFEFF/, ""))
  if (records.length < 2) throw new Error("The CSV must include a header row and at least one photographer.")
  if (records.length - 1 > MAX_AUDIENCE_ROWS) throw new Error(`A single import may contain at most ${MAX_AUDIENCE_ROWS.toLocaleString("en-US")} photographers.`)

  const headers = records[0].map(cleanHeader)
  const indexes = {
    consentAt: headerIndex(headers, headerAliases.consentAt),
    consentSource: headerIndex(headers, headerAliases.consentSource),
    countryCode: headerIndex(headers, headerAliases.countryCode),
    email: headerIndex(headers, headerAliases.email),
    firstName: headerIndex(headers, headerAliases.firstName),
    lastName: headerIndex(headers, headerAliases.lastName),
  }
  if (indexes.email < 0) throw new Error("The CSV needs an email column.")

  return records.slice(1).map((record, index): ParsedMarketingAudienceRow => {
    const email = cell(record, indexes.email) ?? ""
    return {
      consentAt: parseConsentDate(cell(record, indexes.consentAt)),
      consentSource: cell(record, indexes.consentSource),
      countryCode: cell(record, indexes.countryCode)?.toUpperCase() ?? null,
      email,
      firstName: cell(record, indexes.firstName),
      lastName: cell(record, indexes.lastName),
      rowNumber: index + 2,
    }
  })
}

export function classifyMarketingRecipient(input: {
  existingIdentity: boolean
  row: ParsedMarketingAudienceRow
  sourceType: MarketingAudienceSourceType
  suppressed: boolean
}): Pick<PreparedMarketingRecipient, "holdReason" | "status"> {
  if (!EMAIL_PATTERN.test(normalizedEmail(input.row.email))) {
    return { holdReason: `Row ${input.row.rowNumber} does not contain a valid email address.`, status: "INVALID" }
  }
  if (input.suppressed) return { holdReason: "This address is on PhotoView's global do-not-contact list.", status: "SUPPRESSED" }
  if (input.existingIdentity) return { holdReason: "This address already belongs to a PhotoView user or trial lead.", status: "EXISTING_HOLD" }
  if (input.sourceType === "PURCHASED") {
    return { holdReason: "Purchased-list outreach is not permitted by PhotoView's current email provider.", status: "PURCHASED_HOLD" }
  }
  if (!input.row.consentAt || !input.row.consentSource) {
    return { holdReason: "Documented opt-in date and permission source are required before activation.", status: "CONSENT_HOLD" }
  }
  return { holdReason: null, status: "ELIGIBLE" }
}

export function prepareMarketingAudienceImport(input: {
  existingEmails?: Iterable<string>
  rows: ParsedMarketingAudienceRow[]
  sourceType: MarketingAudienceSourceType
  suppressedHashes?: Iterable<string>
}) {
  const existingEmails = new Set(Array.from(input.existingEmails ?? [], normalizedEmail))
  const suppressedHashes = new Set(input.suppressedHashes ?? [])
  const recipients: PreparedMarketingRecipient[] = []
  const seen = new Set<string>()
  let duplicateCount = 0

  for (const row of input.rows) {
    const normalized = normalizedEmail(row.email)
    if (seen.has(normalized)) {
      duplicateCount += 1
      continue
    }
    seen.add(normalized)
    const recipientHash = emailRecipientHash(normalized)
    const classification = classifyMarketingRecipient({
      existingIdentity: existingEmails.has(normalized),
      row,
      sourceType: input.sourceType,
      suppressed: suppressedHashes.has(recipientHash),
    })
    recipients.push({
      ...row,
      ...classification,
      email: normalized,
      normalizedEmail: normalized,
      recipientHash,
    })
  }

  return {
    duplicateCount,
    recipients,
    summary: marketingRecipientStatuses.reduce<Record<MarketingRecipientStatus, number>>((summary, status) => {
      summary[status] = recipients.filter((recipient) => recipient.status === status).length
      return summary
    }, {
      CONSENT_HOLD: 0,
      ELIGIBLE: 0,
      EXISTING_HOLD: 0,
      INVALID: 0,
      PURCHASED_HOLD: 0,
      SUPPRESSED: 0,
    }),
  }
}

export function defaultMarketingSequence(): MarketingSequenceStepDraft[] {
  return [
    {
      body: "Hi {{first_name}},\n\nI’m Mitch Russo, founder of PhotoView.io. PhotoView helps serious photographers turn finished photographs and videos into a polished portfolio website without rebuilding their work in several places.\n\nYou can see how it works and begin a 14-day trial here: https://photoview.io/register\n\nBest,\nMitch Russo",
      delayDays: 0,
      position: 1,
      subject: "A simpler way to publish your photography",
    },
    {
      body: "Hi {{first_name}},\n\nPhotoView can publish multiple websites from one Library, import from Lightroom and Adobe Bridge, and present still photographs and video together.\n\nIf you are looking for a cleaner way to keep a portfolio current, you can explore it here: https://photoview.io/register\n\nBest,\nMitch",
      delayDays: 3,
      position: 2,
      subject: "Keep your portfolio current without rebuilding it",
    },
    {
      body: "Hi {{first_name}},\n\nA PhotoView trial gives you 14 days to build and publish before deciding whether it fits your work. Plans begin at $3.99 per month.\n\nStart here: https://photoview.io/register\n\nBest,\nMitch",
      delayDays: 7,
      position: 3,
      subject: "Build your PhotoView portfolio in a 14-day trial",
    },
  ]
}

export function parseMarketingSequenceDraft(value: unknown) {
  if (!Array.isArray(value)) return defaultMarketingSequence()
  const steps = value.flatMap((step, index) => {
    if (!step || typeof step !== "object") return []
    const candidate = step as Partial<MarketingSequenceStepDraft>
    const subject = typeof candidate.subject === "string" ? candidate.subject.trim().slice(0, 160) : ""
    const body = typeof candidate.body === "string" ? candidate.body.trim().slice(0, 8_000) : ""
    const delayDays = Number.isFinite(candidate.delayDays) ? Math.max(0, Math.min(60, Number(candidate.delayDays))) : 0
    if (!subject || !body) return []
    return [{ body, delayDays, position: index + 1, subject }]
  })
  return steps.length > 0 ? steps.slice(0, 6) : defaultMarketingSequence()
}
