import { createHash } from "node:crypto"
import { NextResponse } from "next/server"
import { z } from "zod"
import { requestMobileAppLogin, validMobileCodeChallenge, validMobileState } from "@/lib/mobile-app-auth"
import { checkRequestRateLimit, requestClientKey } from "@/lib/request-rate-limit"

const requestSchema = z.object({
  codeChallenge: z.string().refine(validMobileCodeChallenge),
  email: z.string().trim().email().max(320),
  state: z.string().refine(validMobileState),
})

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null)
  const parsed = requestSchema.safeParse(payload)
  if (!parsed.success) return NextResponse.json({ error: "A valid email and device request are required." }, { status: 400 })

  const emailKey = createHash("sha256").update(parsed.data.email.trim().toLowerCase()).digest("hex").slice(0, 24)
  const [clientLimit, emailLimit] = await Promise.all([
    checkRequestRateLimit(`mobile-login-client:${requestClientKey(request)}`, 8, 10 * 60 * 1000),
    checkRequestRateLimit(`mobile-login-email:${emailKey}`, 5, 10 * 60 * 1000),
  ])
  if (!clientLimit.allowed || !emailLimit.allowed) {
    const retryAfterSeconds = Math.max(clientLimit.retryAfterSeconds, emailLimit.retryAfterSeconds)
    return NextResponse.json(
      { error: "Too many login requests. Please wait a few minutes and try again." },
      { headers: { "Retry-After": String(retryAfterSeconds) }, status: 429 },
    )
  }

  await requestMobileAppLogin({ ...parsed.data, request })
  return NextResponse.json({
    message: "If that email belongs to an eligible PhotoView account, a secure app link is on its way.",
    sent: true,
  })
}
