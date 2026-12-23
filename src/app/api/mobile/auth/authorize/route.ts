import { NextResponse } from "next/server"
import { z } from "zod"
import { authorizeMobileLogin } from "@/lib/mobile-app-auth"
import { mobileAppHandoffResponse } from "@/lib/mobile-app-handoff"
import { isSameOriginRequest } from "@/lib/request-origin"

const formSchema = z.object({ token: z.string().min(1).max(256) })

export async function POST(request: Request) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Cross-origin request blocked." }, { status: 403 })
  }
  const formData = await request.formData()
  const parsed = formSchema.safeParse({ token: formData.get("token") })
  if (!parsed.success) return NextResponse.redirect(new URL("/mobile/app/authorize?error=invalid-link", request.url), 303)

  const exchange = await authorizeMobileLogin(parsed.data.token)
  if (!exchange) return NextResponse.redirect(new URL("/mobile/app/authorize?error=invalid-link", request.url), 303)

  const callback = new URL("photoviewgalleries://auth")
  callback.searchParams.set("code", exchange.code)
  callback.searchParams.set("state", exchange.state)
  return mobileAppHandoffResponse(callback.toString())
}
