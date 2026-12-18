import { createHash, timingSafeEqual } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { getSupportGoogleAccess } from "@/lib/support-gmail"

export const runtime = "nodejs"
export const maxDuration = 60

const EXPECTED_BEARER_HASH = "21aac2d450ce8d0821ec9118bfd2329f3a5aadce7942eaf6333185f222c3066c"
const EXPECTED_FILE_HASH = "c754ed762302e7cbb855d582ccca3fa4c2fa1c0abdf16054fb593d6225ae2823"
const EXPECTED_FILE_NAME = "20261011_Z523298-Bearbeitet.jxl"
const EXPECTED_FILE_SIZE = 6_181_683
const GMAIL_MESSAGE_ID = "1a261cdfe7f0c19c"

type GmailPart = {
  body?: { attachmentId?: string; data?: string; size?: number }
  filename?: string
  mimeType?: string
  parts?: GmailPart[]
}

function safeHashMatch(value: string) {
  const actual = Buffer.from(createHash("sha256").update(value).digest("hex"))
  const expected = Buffer.from(EXPECTED_BEARER_HASH)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

function findAttachment(part: GmailPart | undefined): GmailPart | null {
  if (!part) return null
  if (part.filename === EXPECTED_FILE_NAME && part.body?.attachmentId) return part
  for (const child of part.parts ?? []) {
    const found = findAttachment(child)
    if (found) return found
  }
  return null
}

export async function GET(request: NextRequest) {
  const bearer = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? ""
  if (!bearer || !safeHashMatch(bearer)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const google = await getSupportGoogleAccess()
  if (!google) {
    return NextResponse.json({ error: "PhotoView support Gmail is not configured." }, { status: 503 })
  }
  const messageResponse = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${GMAIL_MESSAGE_ID}?format=full`,
    { cache: "no-store", headers: { Authorization: `Bearer ${google.accessToken}` } },
  )
  if (!messageResponse.ok) {
    return NextResponse.json({ error: `Gmail message read failed (${messageResponse.status}).` }, { status: 502 })
  }
  const message = await messageResponse.json() as { payload?: GmailPart }
  const attachment = findAttachment(message.payload)
  if (!attachment?.body?.attachmentId) {
    return NextResponse.json({ error: "Exact JPEG XL attachment was not found." }, { status: 404 })
  }
  const attachmentResponse = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${GMAIL_MESSAGE_ID}/attachments/${encodeURIComponent(attachment.body.attachmentId)}`,
    { cache: "no-store", headers: { Authorization: `Bearer ${google.accessToken}` } },
  )
  if (!attachmentResponse.ok) {
    return NextResponse.json({ error: `Gmail attachment read failed (${attachmentResponse.status}).` }, { status: 502 })
  }
  const result = await attachmentResponse.json() as { data?: string }
  const payload = result.data ? Buffer.from(result.data, "base64url") : Buffer.alloc(0)
  const payloadHash = createHash("sha256").update(payload).digest("hex")
  if (payload.length !== EXPECTED_FILE_SIZE || payloadHash !== EXPECTED_FILE_HASH) {
    return NextResponse.json({ error: "The attachment did not match the customer sample." }, { status: 409 })
  }

  return new NextResponse(payload, {
    headers: {
      "Cache-Control": "no-store",
      "Content-Disposition": `attachment; filename="${EXPECTED_FILE_NAME}"`,
      "Content-Type": attachment.mimeType || "image/jxl",
      "X-Content-SHA256": payloadHash,
    },
  })
}
