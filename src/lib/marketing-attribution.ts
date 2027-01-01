import { validPost, postProperties } from "@/lib/pressmaster-source"
import { after, NextRequest, NextResponse } from "next/server"
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto"
import { getPrismaClient } from "@/lib/db"

// Only export labels from our public catalog. Never derive labels from a
// submitted URL, page title, referrer, form field, gallery or workspace.
const publicPages = new Map([
  ["/", "home"],
  ["/pricing", "pricing"],
  ["/for-photographers", "photographers"],
  ["/photography-website-templates", "templates"],
  ["/articles", "articles"],
  ["/tutorials", "tutorials"],
  ["/portfolio-comparison", "portfolio comparison"],
  ["/about", "about"],
  ["/authors/mitch-russo", "author bio"],
  ["/editorial-standards", "editorial standards"],
  ["/solutions", "solutions"],
  ["/portfolio", "example portfolio index"],
  ["/contact", "contact"],
  ["/ai-training-policy", "AI training policy"],
  ["/accessibility", "accessibility"],
  ["/terms", "terms"],
  ["/license", "license"],
  ["/privacy", "privacy policy"],
  ["/copyright", "copyright"],
  ["/whats-in-my-bag", "field kit"],
  ["/trips", "trips"],
  ["/blog", "blog"],
  ["/reddit", "Reddit landing"],
  ["/storage-contact", "custom storage"],
  ["/articles/photography-portfolio-examples", "Article · photography portfolio examples"],
])

const publicDetail = /^\/(articles\/topics|articles|solutions|tutorials|photographers)\/([a-z0-9]+(?:-[a-z0-9]+)*)$/

async function publishedLabel(section: string, slug: string, now: Date) {
  if (section === "articles") {
    const { retiredMarketingArticleSlugs } = await import("@/data/marketing-article-redirects")
    if (retiredMarketingArticleSlugs.has(slug)) return
    const { getSeoArticle, isSeoArticlePublished } = await import("@/data/articles")
    const article = getSeoArticle(slug)
    const published = article && isSeoArticlePublished(article, now)
      ? article
      : await getPrismaClient().marketingArticle.findFirst({
          where: { slug, isPublished: true, publishedAt: { lte: now } },
          select: { slug: true },
        })
    if (!published || published.slug !== slug) return
    // Keep historical series continuous, but apply publication checks to both.
    if (published.slug === "password-protected-gallery") return "gallery guide"
    if (published.slug === "cloudspot-alternatives") return "cloudspot guide"
    return "Article · " + published.slug.replaceAll("-", " ")
  }

  const entry = section === "solutions" ? (await import("@/data/marketing-solutions")).getMarketingSolution(slug)
    : section === "tutorials" ? (await import("@/data/product-tutorials")).getProductTutorial(slug)
    : section === "photographers" ? (await import("@/data/photographer-audiences")).getPhotographerAudience(slug)
    : section === "articles/topics" ? (await import("@/lib/article-audit")).ARTICLE_TOPICS.find(topic => topic.slug === slug)
    : undefined
  if (!entry || entry.slug !== slug) return
  const label = section === "articles/topics" ? "Topic" : section === "photographers" ? "Audience"
    : section === "solutions" ? "Solution" : "Tutorial"
  return label + " · " + entry.slug.replaceAll("-", " ")
}

export function reportMarketingView(request: NextRequest, payload: Record<string, unknown>, response: NextResponse, rowId: string) {
  if (process.env.VERCEL_ENV !== "production" || process.env.POSTHOG_DISABLED === "1") return
  if (payload.eventType !== "PAGE_VIEW" || typeof payload.path !== "string") return
  const fixed = publicPages.get(payload.path)
  const detail = !fixed && payload.path.length <= 300 ? publicDetail.exec(payload.path) : null
  if (!fixed && !detail) return

  const headers = request.headers
  const host = headers.get("host")
  if (host !== "photoview.io" && host !== "www.photoview.io") return
  if ((headers.get("x-forwarded-host") ?? host) !== host || headers.get("origin") !== "https://" + host) return
  if (headers.get("sec-gpc") === "1" || headers.get("dnt") === "1" || headers.has("authorization")) return
  const cookies = request.cookies
  if (cookies.get("photoview-analytics-consent")?.value !== "granted") return
  // SiteHeader checks /api/auth/session even for signed-out visitors. Auth.js
  // sets these two non-session helpers during that check. Never read their values.
  if (cookies.getAll().some(({ name }) =>
    name !== "__Host-authjs.csrf-token" && name !== "__Secure-authjs.callback-url" &&
    /session-token|authjs|next-auth/i.test(name)
  )) return
  const secret = process.env.AUTH_SECRET
  if (!secret || typeof payload.visitorId !== "string" || !/^visitor_[a-z0-9]{1,16}_[a-z0-9]{1,12}$/.test(payload.visitorId)) return

  const now = new Date()
  const previous = readSource(request)
  const landing = validPost(payload.pressmaster)
  const post = payload.pressmaster === undefined && previous?.post && recent(previous.since, 7) ? previous.post : landing
  const since = landing ? now.getTime() : previous?.since ?? 0
  if (rowId && (payload.pressmaster !== undefined || payload.path !== "/pricing" || !previous?.row || !recent(previous.time, 7))) {
    setSource(response, rowId, previous?.tag ?? randomUUID(), now.getTime(), post, since)
  }
  const day = now.toISOString().slice(0, 10)
  const id = createHmac("sha256", secret).update("posthog:marketing:" + day + ":" + payload.visitorId).digest("hex")
  after(async () => {
    try {
      const page = fixed ?? (detail && await publishedLabel(detail[1], detail[2], now))
      if (!page) return
      const body = JSON.stringify({
        api_key: "phc_APX6RCWHB8rtVNQJ6GYqtG8KHPt5sTjtGKTksfk6SJZ3",
        event: "marketing page viewed",
        distinct_id: id,
        properties: { page, ...(landing ? postProperties(landing) : {}), $process_person_profile: false, $geoip_disable: true },
      })
      const result = await fetch("https://us.i.posthog.com/i/v0/e/", {
        method: "POST", headers: { "Content-Type": "application/json" }, body,
        redirect: "error", cache: "no-store", signal: AbortSignal.timeout(1500),
      })
      if (!result.ok) console.warn("Marketing analytics rejected", result.status)
    } catch {
      console.warn("Marketing analytics unavailable")
    }
  })
}


// A seven-day lookup pointer and a separate revocation handle. Neither goes to PostHog.
const cookie = "__Host-pv-source"
const dayMs = 86400000
const states = ["PV_WAITING", "PV_STARTED"]
function recent(time: number, days: number) {
  return time <= Date.now() && Date.now() - time < days * dayMs
}
function mac(value: string) {
  return createHmac("sha256", process.env.AUTH_SECRET!).update("pv:v1:" + value).digest("hex")
}
function sameSite(request: NextRequest) {
  const h = request.headers
  const host = h.get("host")
  return process.env.VERCEL_ENV === "production" && !!process.env.AUTH_SECRET &&
    (host === "photoview.io" || host === "www.photoview.io") &&
    (h.get("x-forwarded-host") ?? host) === host && h.get("origin") === "https://" + host
}
function setSource(response: NextResponse, row: string, tag: string, time: number, post = "", since = 0) {
  const data = [row, tag, time, ...(post ? [post, since] : [])].join(".")
  response.cookies.set("pv-optional", "1", { secure: true, path: "/", sameSite: "lax", maxAge: row ? 7 * 86400 : 28 * 86400 })
  response.cookies.set(cookie, data + "." + mac("cookie:" + data), {
    path: "/", secure: true, httpOnly: true, sameSite: "lax", maxAge: row ? 7 * 86400 : 28 * 86400,
  })
}
function readSource(request: NextRequest) {
  const value = request.cookies.get(cookie)?.value
  if (!value || value.length > 220) return
  const parts = value.split(".")
  const signature = parts.pop()
  if ((parts.length !== 3 && parts.length !== 5) || !signature || !/^[a-f0-9]{64}$/.test(signature)) return
  const expected = mac("cookie:" + parts.join("."))
  if (!timingSafeEqual(Buffer.from(expected), Buffer.from(signature))) return
  return { row: parts[0], tag: parts[1], time: Number(parts[2]), post: validPost(parts[3]), since: Number(parts[4]) }
}

export async function revokeSource(request: NextRequest) {
  if (!sameSite(request)) return new NextResponse(null, { status: 403 })
  const source = readSource(request)
  const response = new NextResponse(null, { status: 204 })
  if (source) {
    await getPrismaClient().analyticsEvent.deleteMany({
      where: { eventType: { in: states }, metadata: { path: ["erase"], equals: mac("erase:" + source.tag) } },
    })
    response.cookies.set(cookie, "", { secure: true, httpOnly: true, path: "/", maxAge: 0 })
  }
  return response
}

function optional(job: () => Promise<void>) {
  try {
    after(async () => {
      try { await job() } catch { console.warn("Marketing attribution unavailable") }
    })
  } catch { /* Optional measurement cannot block registration or billing. */ }
}

export function attachSource(request: NextRequest, response: NextResponse, signup: string, activated: boolean) {
  try {
    if (!sameSite(request) || process.env.POSTHOG_DISABLED === "1" ||
      request.cookies.get("photoview-analytics-consent")?.value !== "granted" ||
      request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1") return
    const source = readSource(request)
    if (!source?.row || !recent(source.time, 7)) return
    // Consume the view pointer. Retain only a handle for withdrawing consent.
    setSource(response, "", source.tag, Date.now())
    optional(async () => {
      const db = getPrismaClient()
      const view = await db.analyticsEvent.findFirst({
        where: { id: source.row, host: "photoview.io", eventType: "PAGE_VIEW",
          websiteId: null, galleryId: null, workspaceId: null, createdAt: { gte: new Date(Date.now() - 7 * dayMs) } },
        select: { path: true },
      })
      if (!view) return
      const detail = publicDetail.exec(view.path)
      const title = publicPages.get(view.path) ?? (detail && await publishedLabel(detail[1], detail[2], new Date()))
      if (!title) return
      await db.analyticsEvent.create({ data: {
        id: mac("signup:" + signup), eventType: "PV_WAITING", path: "/api/analytics/daily",
        title, metadata: { post: recent(source.since, 7) ? source.post : "", erase: mac("erase:" + source.tag) }, deviceType: "SERVER",
      } })
      if (activated) await advance(signup, false)
    })
  } catch { /* Keep the original response. */ }
}

async function advance(signup: string, paid: boolean) {
  const db = getPrismaClient()
  const id = mac("signup:" + signup)
  await db.$transaction(async tx => {
    const marker = await tx.analyticsEvent.findUnique({ where: { id }, select: { title: true, metadata: true, createdAt: true, eventType: true } })
    if (!marker?.title || !recent(marker.createdAt.getTime(), 28)) return
    const where = { id, eventType: paid ? "PV_STARTED" : "PV_WAITING" }
    const changed = paid ? await tx.analyticsEvent.deleteMany({ where })
      : await tx.analyticsEvent.updateMany({ where, data: { eventType: "PV_STARTED" } })
    if (changed.count !== 1) return
    await tx.analyticsEvent.create({ data: {
      title: marker.title, metadata: { post: validPost(object(marker.metadata).post) }, eventType: paid ? "PV_FIRST_PAID" : "PV_TRIAL",
      deviceType: "SERVER", path: "/api/analytics/daily",
    } })
  })
}

function object(value: unknown) {
  return value && typeof value === "object" ? value as Record<string, unknown> : {}
}

// Called only after signature verification, fulfillment and webhook completion.
export function creditBilling(event: { type: string, livemode?: boolean, data: { object: Record<string, unknown> } },
  result: { persisted: boolean, subscriptionId?: string | null }) {
  if (!event.livemode || !result.persisted || !result.subscriptionId || !process.env.AUTH_SECRET ||
    process.env.VERCEL_ENV !== "production" || process.env.POSTHOG_DISABLED === "1") return
  const localId = result.subscriptionId
  const item = event.data.object
  const paid = event.type === "invoice.payment_succeeded"
  const checkout = ["checkout.session.completed", "checkout.session.async_payment_succeeded"].includes(event.type)
  if (paid) {
    if (item.status !== "paid" || typeof item.amount_paid !== "number" || item.amount_paid <= 0 ||
      !["subscription_create", "subscription_cycle", "subscription_update"].includes(String(item.billing_reason))) return
  } else if (!checkout || item.mode !== "subscription" || item.status !== "complete" ||
    object(item.metadata).source !== "trial_registration" ||
    !["paid", "no_payment_required"].includes(String(item.payment_status))) return
  const stripeId = item.subscription ?? object(object(item.parent).subscription_details).subscription
  if (typeof stripeId !== "string" || !stripeId.startsWith("sub_")) return
  optional(async () => {
    const sub = await getPrismaClient().subscription.findUnique({
      where: { id: localId },
      select: { stripeSubscriptionId: true, stripeCheckoutSessionId: true, trialStartedAt: true,
        comebackTrialRedeemedAt: true, stripePriceId: true, workspaceId: true },
    })
    if (!sub || sub.stripeSubscriptionId !== stripeId || sub.comebackTrialRedeemedAt ||
      !sub.trialStartedAt || !recent(sub.trialStartedAt.getTime(), 28) || !sub.stripeCheckoutSessionId) return
    if (!paid && sub.stripeCheckoutSessionId !== item.id) return
    if (paid) {
      const lines = object(item.lines).data
      if (!sub.stripePriceId || !Array.isArray(lines) || !lines.some(raw => {
        const line = object(raw)
        const price = object(object(line.pricing).price_details).price ?? object(line.price).id
        return price === sub.stripePriceId && typeof line.amount === "number" && line.amount > 0
      })) return
    }
    const signup = await getPrismaClient().trialSignup.findFirst({
      where: { workspaceId: sub.workspaceId, stripeCheckoutSessionId: sub.stripeCheckoutSessionId },
      select: { id: true }, orderBy: { createdAt: "asc" },
    })
    if (signup) await advance(signup.id, paid)
  })
}
