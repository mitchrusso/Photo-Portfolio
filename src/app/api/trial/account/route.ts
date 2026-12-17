import { NextResponse } from "next/server"
import { z } from "zod"

import { isBlockedIdentity } from "@/lib/blocked-identities"
import { getPrismaClient } from "@/lib/db"
import { isReservedEmailAddress } from "@/lib/email-address-safety"
import { requestMagicLogin } from "@/lib/magic-login"
import { hasRegistrationSpamSignals } from "@/lib/registration-spam"
import { checkRequestRateLimit, requestClientKey } from "@/lib/request-rate-limit"

const accountSchema = z.object({
  billingCycle: z.enum(["monthly", "annual"]).default("monthly"),
  couponCode: z.string().trim().max(80).optional().or(z.literal("")),
  email: z.string().trim().email().max(320),
  firstName: z.string().trim().min(1).max(80),
  planSlug: z.enum(["starter", "growth", "studio", "premier"]).default("starter"),
  referralCode: z.string().trim().max(100).optional().or(z.literal("")),
  utmCampaign: z.string().trim().max(120).optional().or(z.literal("")),
  utmContent: z.string().trim().max(120).optional().or(z.literal("")),
  utmMedium: z.string().trim().max(120).optional().or(z.literal("")),
  utmSource: z.string().trim().max(120).optional().or(z.literal("")),
})

export async function POST(request: Request) {
  const rateLimit = await checkRequestRateLimit(`registration-account:${requestClientKey(request)}`, 8, 15 * 60 * 1000)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { message: "Too many signup attempts. Please wait a few minutes and try again." },
      { headers: { "Retry-After": String(rateLimit.retryAfterSeconds) }, status: 429 },
    )
  }

  const parsed = accountSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ message: "Enter your first name and a valid email address." }, { status: 400 })
  }

  const email = parsed.data.email.toLowerCase()
  if (isBlockedIdentity(email)) {
    return NextResponse.json({ message: "This email address cannot create a PhotoView account." }, { status: 403 })
  }
  if (isReservedEmailAddress(email)) {
    return NextResponse.json({ message: "Enter an email address that can receive your secure setup link." }, { status: 400 })
  }
  if (hasRegistrationSpamSignals({ firstName: parsed.data.firstName })) {
    return NextResponse.json({ message: "Enter a valid first name without links or advertising text." }, { status: 400 })
  }

  const registrationSetup = {
    billingCycle: parsed.data.billingCycle,
    couponCode: parsed.data.couponCode || "",
    firstName: parsed.data.firstName,
    planSlug: parsed.data.planSlug,
    referralCode: parsed.data.referralCode || "",
    status: "PENDING",
    utmCampaign: parsed.data.utmCampaign || "",
    utmContent: parsed.data.utmContent || "",
    utmMedium: parsed.data.utmMedium || "",
    utmSource: parsed.data.utmSource || "",
  }
  const prisma = getPrismaClient()
  const existing = await prisma.user.findUnique({
    select: { id: true, registrationSetup: true },
    where: { email },
  })
  const existingSetup = existing?.registrationSetup && typeof existing.registrationSetup === "object" && !Array.isArray(existing.registrationSetup)
    ? existing.registrationSetup as Record<string, unknown>
    : null

  let created = false
  if (existing) {
    if (existingSetup?.status !== "PENDING") {
      return NextResponse.json({
        message: "An account already exists for this email. Sign in or request a secure login link.",
      }, { status: 409 })
    }
    await prisma.user.update({
      data: { firstName: parsed.data.firstName, name: parsed.data.firstName, registrationSetup },
      where: { id: existing.id },
    })
  } else {
    try {
      await prisma.user.create({
        data: {
          email,
          firstName: parsed.data.firstName,
          name: parsed.data.firstName,
          registrationSetup,
        },
        select: { id: true },
      })
      created = true
    } catch (error) {
      if (!error || typeof error !== "object" || !("code" in error) || error.code !== "P2002") throw error
      const concurrent = await prisma.user.findUnique({
        select: { id: true, registrationSetup: true },
        where: { email },
      })
      const concurrentSetup = concurrent?.registrationSetup && typeof concurrent.registrationSetup === "object" && !Array.isArray(concurrent.registrationSetup)
        ? concurrent.registrationSetup as Record<string, unknown>
        : null
      if (!concurrent || concurrentSetup?.status !== "PENDING") {
        return NextResponse.json({
          message: "An account already exists for this email. Sign in or request a secure login link.",
        }, { status: 409 })
      }
      await prisma.user.update({
        data: { firstName: parsed.data.firstName, name: parsed.data.firstName, registrationSetup },
        where: { id: concurrent.id },
      })
    }
  }

  try {
    const login = await requestMagicLogin(email, { forceResend: true })
    if (!login.sent) {
      return NextResponse.json({ message: "We could not send your secure setup link. Please try again." }, { status: 503 })
    }
  } catch {
    return NextResponse.json({ message: "We could not send your secure setup link. Please try again." }, { status: 503 })
  }

  return NextResponse.json({
    created,
    loginEmailSent: true,
    message: "Check your email for a secure one-time link to finish setup.",
  }, { status: created ? 201 : 200 })
}
