import { NextResponse } from "next/server"
import { authorizeMobileAppRequest, revokeMobileAppSession } from "@/lib/mobile-app-auth"

export async function GET(request: Request) {
  const authorization = await authorizeMobileAppRequest(request)
  if (!authorization) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  return NextResponse.json({
    user: {
      email: authorization.subscriber.email,
      name: authorization.subscriber.name,
      workspaceName: authorization.subscriber.workspaceName,
      workspaceSlug: authorization.subscriber.workspaceSlug,
    },
  }, { headers: { "Cache-Control": "no-store" } })
}

export async function DELETE(request: Request) {
  const revoked = await revokeMobileAppSession(request)
  return revoked
    ? new NextResponse(null, { status: 204 })
    : NextResponse.json({ error: "Unauthorized" }, { status: 401 })
}
