import { NextResponse } from "next/server"
import { z } from "zod"
import { exchangeMobileLogin, validMobileCodeVerifier } from "@/lib/mobile-app-auth"

const exchangeSchema = z.object({
  code: z.string().min(1).max(256),
  verifier: z.string().refine(validMobileCodeVerifier),
})

export async function POST(request: Request) {
  const parsed = exchangeSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: "Invalid app authorization request." }, { status: 400 })
  const result = await exchangeMobileLogin(parsed.data)
  if (!result) return NextResponse.json({ error: "This app authorization is invalid or has expired." }, { status: 401 })

  return NextResponse.json({
    accessToken: result.accessToken,
    expiresAt: result.expiresAt.toISOString(),
    user: {
      email: result.subscriber.email,
      name: result.subscriber.name,
      workspaceName: result.subscriber.workspaceName,
      workspaceSlug: result.subscriber.workspaceSlug,
    },
  }, { headers: { "Cache-Control": "no-store" } })
}
