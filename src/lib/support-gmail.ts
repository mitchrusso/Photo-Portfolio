import crypto from "node:crypto"
import { cookies } from "next/headers"
import { getPrismaClient } from "@/lib/db"
import { buildGmailRawMessage } from "@/lib/partnership-crm/gmail-message"
import { decryptGoogleSecret, encryptGoogleSecret, googleRedirectUri, GMAIL_READ_SCOPE, GMAIL_SEND_SCOPE, hasRequiredGmailScopes } from "@/lib/partnership-crm/google"
import { supportEmailAddress } from "@/lib/support-email-branding"
import { MAX_SUPPORT_ATTACHMENT_BYTES, supportAttachmentIsSafe } from "@/lib/support-attachment-policy"
import { supportContactSender } from "@/lib/support-contact-envelope"

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth"
const TOKEN_URL = "https://oauth2.googleapis.com/token"
const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo"
const OAUTH_COOKIE = "photoview_support_google_oauth"
const SUPPORT_GMAIL_SCOPES = ["openid", "email", "profile", GMAIL_READ_SCOPE, GMAIL_SEND_SCOPE]

function required(name: "SUPPORT_GOOGLE_CLIENT_ID" | "SUPPORT_GOOGLE_CLIENT_SECRET") {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`${name} is not configured.`)
  return value
}

export function supportGmailAddress() {
  return supportEmailAddress()
}

export function supportGmailIsConfigured() {
  return Boolean(process.env.SUPPORT_GOOGLE_CLIENT_ID && process.env.SUPPORT_GOOGLE_CLIENT_SECRET && process.env.PARTNERSHIP_CRM_ENCRYPTION_KEY)
}

async function tokenRequest(params: Record<string, string>) {
  const response = await fetch(TOKEN_URL, {
    body: new URLSearchParams(params),
    cache: "no-store",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    method: "POST",
  })
  if (!response.ok) throw new Error("Google rejected the support mailbox authorization. Reconnect support Gmail and try again.")
  return response.json() as Promise<{ access_token: string; expires_in: number; refresh_token?: string; scope?: string }>
}

export function supportGoogleAuthorizationUrl(state: string) {
  const url = new URL(AUTH_URL)
  url.searchParams.set("client_id", required("SUPPORT_GOOGLE_CLIENT_ID"))
  url.searchParams.set("redirect_uri", googleRedirectUri())
  url.searchParams.set("response_type", "code")
  url.searchParams.set("scope", SUPPORT_GMAIL_SCOPES.join(" "))
  url.searchParams.set("access_type", "offline")
  url.searchParams.set("prompt", "consent")
  url.searchParams.set("include_granted_scopes", "true")
  url.searchParams.set("login_hint", supportGmailAddress())
  url.searchParams.set("state", state)
  return url.toString()
}

export async function createSupportGoogleOAuthState(userId: string) {
  const state = crypto.randomBytes(32).toString("base64url")
  const store = await cookies()
  store.set(OAUTH_COOKIE, JSON.stringify({ state, userId }), { httpOnly: true, maxAge: 600, path: "/api/google", sameSite: "lax", secure: process.env.NODE_ENV === "production" })
  return state
}

export async function consumeSupportGoogleOAuthState() {
  const store = await cookies()
  const raw = store.get(OAUTH_COOKIE)?.value
  store.delete(OAUTH_COOKIE)
  if (!raw) return null
  try { return JSON.parse(raw) as { state: string; userId: string } } catch { return null }
}

export async function exchangeSupportGoogleCode(code: string) {
  const token = await tokenRequest({
    client_id: required("SUPPORT_GOOGLE_CLIENT_ID"),
    client_secret: required("SUPPORT_GOOGLE_CLIENT_SECRET"),
    code,
    grant_type: "authorization_code",
    redirect_uri: googleRedirectUri(),
  })
  const response = await fetch(USERINFO_URL, { cache: "no-store", headers: { Authorization: `Bearer ${token.access_token}` } })
  if (!response.ok) throw new Error("Google account details could not be verified.")
  const profile = await response.json() as { email?: string }
  const email = profile.email?.trim().toLowerCase()
  if (!email || email !== supportGmailAddress()) throw new Error(`Choose ${supportGmailAddress()} when Google asks which account to authorize.`)
  return {
    accessToken: token.access_token,
    email,
    expiresAt: new Date(Date.now() + token.expires_in * 1000),
    refreshToken: token.refresh_token,
    scopes: (token.scope || SUPPORT_GMAIL_SCOPES.join(" ")).split(" "),
  }
}

export async function saveSupportGoogleConnection(userId: string, token: Awaited<ReturnType<typeof exchangeSupportGoogleCode>>) {
  const prisma = getPrismaClient()
  const previous = await prisma.supportGoogleConnection.findUnique({ where: { email: token.email } })
  const refreshTokenEncrypted = token.refreshToken ? encryptGoogleSecret(token.refreshToken) : previous?.refreshTokenEncrypted
  if (!refreshTokenEncrypted) throw new Error("Google did not issue a refresh token. Remove PhotoView from Google account access, then reconnect.")
  return prisma.supportGoogleConnection.upsert({
    create: {
      accessTokenEncrypted: encryptGoogleSecret(token.accessToken),
      connectedById: userId,
      email: token.email,
      refreshTokenEncrypted,
      scopes: token.scopes,
      tokenExpiresAt: token.expiresAt,
    },
    update: {
      accessTokenEncrypted: encryptGoogleSecret(token.accessToken),
      connectedById: userId,
      refreshTokenEncrypted,
      scopes: token.scopes,
      tokenExpiresAt: token.expiresAt,
    },
    where: { email: token.email },
  })
}

export async function getSupportGoogleAccess() {
  const prisma = getPrismaClient()
  const email = supportGmailAddress()
  const connection = await prisma.supportGoogleConnection.findUnique({ where: { email } })
  if (!connection || !hasRequiredGmailScopes(connection.scopes)) return null
  if (connection.tokenExpiresAt.getTime() > Date.now() + 60_000) {
    return { accessToken: decryptGoogleSecret(connection.accessTokenEncrypted), email }
  }
  if (!connection.refreshTokenEncrypted) return null
  const token = await tokenRequest({
    client_id: required("SUPPORT_GOOGLE_CLIENT_ID"),
    client_secret: required("SUPPORT_GOOGLE_CLIENT_SECRET"),
    grant_type: "refresh_token",
    refresh_token: decryptGoogleSecret(connection.refreshTokenEncrypted),
  })
  await prisma.supportGoogleConnection.update({
    data: { accessTokenEncrypted: encryptGoogleSecret(token.access_token), tokenExpiresAt: new Date(Date.now() + token.expires_in * 1000) },
    where: { email },
  })
  return { accessToken: token.access_token, email }
}

export function supportGmailMessageId(deliveryKey: string) {
  const digest = crypto.createHash("sha256").update(deliveryKey, "utf8").digest("hex")
  return `photoview-support-${digest}@photoview.io`
}

type GmailPayloadPart = {
  body?: { attachmentId?: string; data?: string; size?: number }
  filename?: string
  headers?: Array<{ name?: string; value?: string }>
  mimeType?: string
  parts?: GmailPayloadPart[]
}

export type SupportInboundMessage = {
  attachments: Array<{
    contentType: string
    filename: string
    payloadBase64?: string | null
    providerRef: string | null
    sizeBytes: number
  }>
  body: string
  isBulkAutomated: boolean
  fromEmail: string
  fromName: string | null
  messageId: string
  receivedAt: Date
  rfcMessageId: string | null
  subject: string
  threadId: string
}

function decodeBase64Url(value: string | undefined) {
  if (!value) return ""
  try {
    return Buffer.from(value, "base64url").toString("utf8")
  } catch {
    return ""
  }
}

function header(headers: GmailPayloadPart["headers"], name: string) {
  return headers?.find((entry) => entry.name?.toLowerCase() === name.toLowerCase())?.value?.trim() ?? ""
}

function textParts(payload: GmailPayloadPart | undefined, mimeType: string): string[] {
  if (!payload) return []
  const own = payload.mimeType === mimeType ? decodeBase64Url(payload.body?.data) : ""
  return [own, ...(payload.parts ?? []).flatMap((part) => textParts(part, mimeType))].filter(Boolean)
}

function attachmentParts(payload: GmailPayloadPart | undefined): SupportInboundMessage["attachments"] {
  if (!payload) return []
  const own = payload.filename?.trim()
    ? [{
        contentType: payload.mimeType || "application/octet-stream",
        filename: payload.filename.trim().slice(0, 180),
        providerRef: payload.body?.attachmentId ?? null,
        sizeBytes: Math.max(0, payload.body?.size ?? 0),
      }]
    : []
  return [...own, ...(payload.parts ?? []).flatMap(attachmentParts)]
}

async function downloadSupportAttachments(accessToken: string, messageId: string, attachments: SupportInboundMessage["attachments"]) {
  let totalBytes = 0
  const downloaded: SupportInboundMessage["attachments"] = []
  for (const attachment of attachments) {
    if (!attachment.providerRef || !supportAttachmentIsSafe(attachment) || totalBytes + attachment.sizeBytes > MAX_SUPPORT_ATTACHMENT_BYTES) {
      downloaded.push(attachment)
      continue
    }
    const response = await fetch(
      `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}/attachments/${encodeURIComponent(attachment.providerRef)}`,
      { cache: "no-store", headers: { Authorization: `Bearer ${accessToken}` } },
    )
    if (!response.ok) {
      downloaded.push(attachment)
      continue
    }
    const result = await response.json() as { data?: string; size?: number }
    const payload = result.data ? Buffer.from(result.data, "base64url") : null
    if (!payload || payload.length === 0 || payload.length > attachment.sizeBytes + 1_024) {
      downloaded.push(attachment)
      continue
    }
    totalBytes += payload.length
    downloaded.push({ ...attachment, payloadBase64: payload.toString("base64"), sizeBytes: payload.length })
  }
  return downloaded
}

function plainTextFromHtml(value: string) {
  return value
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
}

function parseMailbox(value: string) {
  const match = value.match(/^(.*?)\s*<([^>]+)>$/)
  return {
    email: (match?.[2] ?? value).trim().toLowerCase().slice(0, 320),
    name: match?.[1]?.replace(/^"|"$/g, "").trim().slice(0, 120) || null,
  }
}

export async function listSupportInboxMessageIds(options: { after?: Date; limit?: number } = {}) {
  const google = await getSupportGoogleAccess()
  if (!google) return { configured: false as const, messages: [] as Array<{ id: string; threadId: string }> }
  const after = Math.floor((options.after ?? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).getTime() / 1000)
  const query = encodeURIComponent(`in:inbox after:${after} -from:${google.email}`)
  const limit = Math.min(5_000, Math.max(1, options.limit ?? 1_000))
  const messages: Array<{ id: string; threadId: string }> = []
  let pageToken = ""
  do {
    const remaining = limit - messages.length
    const url = new URL("https://gmail.googleapis.com/gmail/v1/users/me/messages")
    url.searchParams.set("q", decodeURIComponent(query))
    url.searchParams.set("maxResults", String(Math.min(500, remaining)))
    if (pageToken) url.searchParams.set("pageToken", pageToken)
    const response = await fetch(url, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${google.accessToken}` },
    })
    if (!response.ok) throw new Error(`Support Gmail inbox scan failed (${response.status}).`)
    const result = await response.json() as { messages?: Array<{ id: string; threadId: string }>; nextPageToken?: string }
    messages.push(...(result.messages ?? []))
    pageToken = result.nextPageToken ?? ""
  } while (pageToken && messages.length < limit)
  return { configured: true as const, messages }
}

export async function listSupportOwnerReplyMessageIds(options: { after?: Date; limit?: number } = {}) {
  const google = await getSupportGoogleAccess()
  if (!google) return { configured: false as const, messages: [] as Array<{ id: string; threadId: string }> }
  const after = Math.floor((options.after ?? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).getTime() / 1000)
  const limit = Math.min(5_000, Math.max(1, options.limit ?? 1_000))
  const messages: Array<{ id: string; threadId: string }> = []
  let pageToken = ""
  do {
    const remaining = limit - messages.length
    const url = new URL("https://gmail.googleapis.com/gmail/v1/users/me/messages")
    url.searchParams.set("q", `in:sent after:${after} from:${google.email} subject:\"[PhotoView.io Support]\"`)
    url.searchParams.set("maxResults", String(Math.min(500, remaining)))
    if (pageToken) url.searchParams.set("pageToken", pageToken)
    const response = await fetch(url, {
      cache: "no-store",
      headers: { Authorization: `Bearer ${google.accessToken}` },
    })
    if (!response.ok) throw new Error(`Support Gmail owner-reply scan failed (${response.status}).`)
    const result = await response.json() as { messages?: Array<{ id: string; threadId: string }>; nextPageToken?: string }
    messages.push(...(result.messages ?? []))
    pageToken = result.nextPageToken ?? ""
  } while (pageToken && messages.length < limit)
  return { configured: true as const, messages }
}

export async function getSupportInboundMessage(messageId: string): Promise<SupportInboundMessage> {
  const google = await getSupportGoogleAccess()
  if (!google) throw new Error("Support Gmail is not configured.")
  const response = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}?format=full`,
    { cache: "no-store", headers: { Authorization: `Bearer ${google.accessToken}` } },
  )
  if (!response.ok) throw new Error(`Support Gmail message read failed (${response.status}).`)
  const result = await response.json() as {
    id?: string
    internalDate?: string
    payload?: GmailPayloadPart
    threadId?: string
  }
  if (!result.id || !result.threadId) throw new Error("Support Gmail returned an incomplete message.")
  const headers = result.payload?.headers
  const sender = parseMailbox(header(headers, "From"))
  const plain = textParts(result.payload, "text/plain").join("\n\n").trim()
  const html = textParts(result.payload, "text/html").join("\n\n")
  const body = (plain || plainTextFromHtml(html)).replace(/\r/g, "").trim().slice(0, 20_000)
  const contactSender = supportContactSender({
    fromEmail: sender.email,
    configuredSenderEmail: parseMailbox(process.env.EMAIL_FROM || process.env.RESEND_FROM_EMAIL || "").email,
    replyToEmail: parseMailbox(header(headers, "Reply-To")).email,
    subject: header(headers, "Subject"),
    body,
    authenticationResults: header(headers, "Authentication-Results"),
  })
  const attachments = await downloadSupportAttachments(google.accessToken, result.id, attachmentParts(result.payload))
  return {
    attachments,
    body: body || "(No readable message body)",
    fromEmail: contactSender?.email ?? sender.email,
    fromName: contactSender?.name ?? sender.name,
    isBulkAutomated: Boolean(
      header(headers, "List-ID")
      || header(headers, "List-Unsubscribe")
      || /^(bulk|list|junk)$/i.test(header(headers, "Precedence"))
      || (header(headers, "Auto-Submitted") && !/^no$/i.test(header(headers, "Auto-Submitted"))),
    ),
    messageId: result.id,
    receivedAt: new Date(Number(result.internalDate || Date.now())),
    rfcMessageId: header(headers, "Message-ID") || null,
    subject: header(headers, "Subject").slice(0, 240) || "PhotoView.io support request",
    threadId: result.threadId,
  }
}

async function findSentMessage(accessToken: string, messageId: string) {
  const query = encodeURIComponent(`in:sent rfc822msgid:${messageId}`)
  const response = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages?q=${query}&maxResults=1`, {
    cache: "no-store",
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!response.ok) throw new Error(`Gmail idempotency check failed (${response.status}).`)
  const result = await response.json() as { messages?: Array<{ id: string; threadId?: string }> }
  return result.messages?.[0] ?? null
}

export async function sendSupportGmail(input: {
  attachments?: Array<{ content: Uint8Array; contentType: string; filename: string }>
  body: string
  deliveryKey: string
  html: string
  inReplyTo?: string | null
  subject: string
  threadId?: string | null
  to: string
}) {
  const google = await getSupportGoogleAccess()
  if (!google) return { messageId: null, state: "not_configured" as const }
  const messageId = supportGmailMessageId(input.deliveryKey)
  const existing = await findSentMessage(google.accessToken, messageId)
  if (existing) return { messageId: existing.id, state: "sent" as const, threadId: existing.threadId ?? null }

  const response = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    body: JSON.stringify({
      raw: buildGmailRawMessage({
      attachments: input.attachments,
      body: input.body,
      from: google.email,
      html: input.html,
      inReplyTo: input.inReplyTo || undefined,
      messageId,
      references: input.inReplyTo || undefined,
      replyTo: google.email,
      senderName: "PhotoView.io Support",
      subject: input.subject,
      to: input.to,
      }),
      ...(input.threadId ? { threadId: input.threadId } : {}),
    }),
    cache: "no-store",
    headers: { Authorization: `Bearer ${google.accessToken}`, "Content-Type": "application/json" },
    method: "POST",
  })
  if (!response.ok) throw new Error(`Google rejected the support email (${response.status}).`)
  const result = await response.json() as { id?: string; threadId?: string }
  if (!result.id) throw new Error("Google accepted the support email without returning a message identifier.")
  return { messageId: result.id, state: "sent" as const, threadId: result.threadId ?? null }
}

export async function verifySupportGmailSentMessage(messageId: string) {
  const google = await getSupportGoogleAccess()
  if (!google) return { state: "not_configured" as const }

  const response = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}?format=minimal&fields=id,labelIds,threadId`,
    {
      cache: "no-store",
      headers: { Authorization: `Bearer ${google.accessToken}` },
    },
  )
  if (response.status === 404) return { state: "missing" as const }
  if (!response.ok) throw new Error(`Gmail sent-message verification failed (${response.status}).`)

  const result = await response.json() as { id?: string; labelIds?: string[]; threadId?: string }
  return {
    messageId: result.id ?? messageId,
    state: result.labelIds?.includes("SENT") ? "sent" as const : "sent_label_missing" as const,
    threadId: result.threadId ?? null,
  }
}
