import { validPost, postProperties } from "@/lib/pressmaster-source"
import { createHash } from "node:crypto"
import { NextResponse } from "next/server"
import { hasAuthorizedBearerSecret } from "@/lib/bearer-auth"
import { getPrismaClient } from "@/lib/db"

export async function GET(request: Request) {
  if (!hasAuthorizedBearerSecret(request, [process.env.CRON_SECRET])) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }
  if (process.env.VERCEL_ENV !== "production") return NextResponse.json({ skipped: true })
  const db = getPrismaClient()
  const day = 86400000
  const midnight = Math.floor(Date.now() / day) * day
  const disabled = process.env.POSTHOG_DISABLED === "1"
  const types = ["PV_WAITING", "PV_STARTED", "PV_FIRST_PAID", "PV_TRIAL"]
  await db.analyticsEvent.deleteMany({ where: {
    eventType: { in: types }, path: "/api/analytics/daily",
    ...(disabled ? {} : { createdAt: { lt: new Date(Date.now() - 28 * day) } }),
  } })
  if (disabled) return NextResponse.json({ skipped: true })
  const rows = await db.analyticsEvent.findMany({
    where: { eventType: { in: ["PV_FIRST_PAID", "PV_TRIAL"] }, path: "/api/analytics/daily",
      createdAt: { lt: new Date(midnight) }, deviceType: "SERVER" },
    select: { title: true, metadata: true, createdAt: true, eventType: true },
  })
  const groups = new Map<string, { page: string, date: string, trials: number, paid: number }>()
  const social = new Map<string, { post: string, date: string, trials: number, paid: number }>()
  for (const row of rows) {
    const page = row.title
    if (!page) continue
    const date = row.createdAt.toISOString().slice(0, 10)
    const key = date + ":" + page
    const group = groups.get(key) ?? { page, date, trials: 0, paid: 0 }
    if (row.eventType === "PV_TRIAL") group.trials++
    else group.paid++
    groups.set(key, group)
    const post = validPost((row.metadata as { post?: unknown } | null)?.post)
    if (post) {
      const bucket = date + ":" + post
      const counts = social.get(bucket) ?? { post, date, trials: 0, paid: 0 }
      if (row.eventType === "PV_TRIAL") counts.trials++
      else counts.paid++
      social.set(bucket, counts)
    }
  }
  if (groups.size) {
    const batch = Array.from(groups, ([key, { page, date, trials, paid }]) => ({
      event: "marketing daily conversions",
      timestamp: date + "T12:00:00.000Z",
      properties: {
        distinct_id: createHash("sha256").update("public-day:" + key).digest("hex"),
        page, date, trials, paid, $process_person_profile: false, $geoip_disable: true,
      },
    }))
    const socialBatch = Array.from(social, ([key, { post, date, trials, paid }]) => ({
      event: "marketing social conversions",
      timestamp: date + "T12:00:00.000Z",
      properties: {
        distinct_id: createHash("sha256").update("social-day:" + key).digest("hex"),
        ...postProperties(post), date, trials, paid, $process_person_profile: false, $geoip_disable: true,
      },
    }))
    const result = await fetch("https://us.i.posthog.com/batch/", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ api_key: "phc_APX6RCWHB8rtVNQJ6GYqtG8KHPt5sTjtGKTksfk6SJZ3", batch: [...batch, ...socialBatch] }),
      redirect: "error", cache: "no-store", signal: AbortSignal.timeout(8000),
    })
    if (!result.ok) return NextResponse.json({ ok: false }, { status: 502 })
    // The dashboard takes max per page/day before summing, so retries are safe.
    await db.analyticsEvent.deleteMany({ where: {
      eventType: { in: ["PV_FIRST_PAID", "PV_TRIAL"] }, path: "/api/analytics/daily",
      createdAt: { lt: new Date(midnight) }, deviceType: "SERVER",
    } })
  }
  return NextResponse.json({ groups: groups.size })
}
