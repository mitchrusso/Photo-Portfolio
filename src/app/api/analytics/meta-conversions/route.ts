import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { checkRequestRateLimit, requestClientKey } from "@/lib/request-rate-limit"
import { PRIVACY_CONSENT_KEY } from "@/lib/privacy-consent"

const META_PIXEL_ID = "585605748256021"
const allowedEventNames = ["CompleteRegistration", "Lead", "PageView", "ViewContent"] as const
const payloadSchema = z.object({
  eventId: z.string().trim().min(8).max(160).regex(/^[a-zA-Z0-9._:-]+$/),
  eventName: z.enum(allowedEventNames),
  eventSourceUrl: z.string().url().max(500),
})

function cleanCookie(value: string | undefined, prefix: "fb.1." | "fb.2.") {
  if (!value || value.length > 200 || !value.startsWith(prefix) || /[\s<>]/.test(value)) return undefined
  return value
}

function eventSourceUrl(value: string) {
  const url = new URL(value)
  if (url.protocol !== "https:" || !["photoview.io", "www.photoview.io"].includes(url.hostname.toLowerCase())) return null
  url.search = ""
  url.hash = ""
  return url.toString()
}

function requestIp(request: NextRequest) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  const value = forwarded || request.headers.get("x-real-ip")?.trim()
  return value && value.length <= 64 ? value : undefined
}

export async function POST(request: NextRequest) {
  if (request.cookies.get(PRIVACY_CONSENT_KEY)?.value !== "granted" || request.headers.get("sec-gpc") === "1") {
    return NextResponse.json({ ok: true, skipped: true }, { status: 202 })
  }

  const token = process.env.META_CONVERSIONS_ACCESS_TOKEN?.trim()
  const graphVersion = process.env.META_GRAPH_API_VERSION?.trim()
  if (!token || !graphVersion || !/^v\d+\.\d+$/.test(graphVersion)) {
    return NextResponse.json({ ok: true, skipped: true }, { status: 202 })
  }

  const limit = await checkRequestRateLimit(`meta-conversions:${requestClientKey(request)}`, 60, 60 * 1000)
  if (!limit.allowed) return NextResponse.json({ ok: true, skipped: true }, { status: 202 })

  let parsed: z.infer<typeof payloadSchema>
  try {
    parsed = payloadSchema.parse(await request.json())
  } catch {
    return NextResponse.json({ error: "Invalid event" }, { status: 400 })
  }

  const sourceUrl = eventSourceUrl(parsed.eventSourceUrl)
  const userAgent = request.headers.get("user-agent")?.trim().slice(0, 500)
  if (!sourceUrl || !userAgent) return NextResponse.json({ error: "Invalid website event" }, { status: 400 })

  const userData: Record<string, string> = { client_user_agent: userAgent }
  const ip = requestIp(request)
  const fbp = cleanCookie(request.cookies.get("_fbp")?.value, "fb.1.")
  const fbc = cleanCookie(request.cookies.get("_fbc")?.value, "fb.1.") || cleanCookie(request.cookies.get("_fbc")?.value, "fb.2.")
  if (ip) userData.client_ip_address = ip
  if (fbp) userData.fbp = fbp
  if (fbc) userData.fbc = fbc

  const body: Record<string, unknown> = {
    access_token: token,
    data: [{
      action_source: "website",
      event_id: parsed.eventId,
      event_name: parsed.eventName,
      event_source_url: sourceUrl,
      event_time: Math.floor(Date.now() / 1000),
      user_data: userData,
    }],
  }
  const testEventCode = process.env.META_CONVERSIONS_TEST_EVENT_CODE?.trim()
  if (testEventCode) body.test_event_code = testEventCode

  try {
    const response = await fetch(`https://graph.facebook.com/${graphVersion}/${META_PIXEL_ID}/events`, {
      body: JSON.stringify(body),
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      method: "POST",
      signal: AbortSignal.timeout(8_000),
    })
    const result = await response.json() as { error?: { code?: number; message?: string }; events_received?: number }
    if (!response.ok || result.error) {
      console.error("Meta Conversions API rejected an event", {
        code: result.error?.code ?? response.status,
        eventName: parsed.eventName,
        message: result.error?.message?.slice(0, 240) ?? "Unknown Meta response",
      })
      return NextResponse.json({ ok: false }, { status: 202 })
    }
    return NextResponse.json({ eventsReceived: result.events_received ?? 0, ok: true })
  } catch (error) {
    console.error("Meta Conversions API request failed", {
      eventName: parsed.eventName,
      message: error instanceof Error ? error.message : "Unknown error",
    })
    return NextResponse.json({ ok: false }, { status: 202 })
  }
}
