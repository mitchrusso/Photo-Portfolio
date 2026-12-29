import test, { before, after } from "node:test"
import assert from "node:assert/strict"
import { NextRequest } from "next/server"

const url = process.env.CLIENT_SELECTION_TEST_DATABASE_URL
if (!url || new URL(url).hostname !== "127.0.0.1" || new URL(url).port !== "55439") throw new Error("This test requires the isolated local database on port 55439")
process.env.DATABASE_URL = url
process.env.AUTH_SECRET = "isolated-client-selection-test-only-secret"
import { getPrismaClient } from "../../src/lib/db"
import { GET, POST } from "../../src/app/api/client-selections/[galleryId]/route"
import { getWorkspacePortfolioGalleries, replaceWorkspacePortfolioGalleries } from "../../src/lib/portfolio-persistence"
import { getClientReviewNotifications, acknowledgeClientReview, clientReviewResultsPath } from "../../src/lib/client-review-completion"
import { getClientSelectionResults } from "../../src/lib/client-selection-results"
import { createGalleryAccessToken, galleryAccessCookieName } from "../../src/lib/gallery-access"
import { createSecureShareToken } from "../../src/lib/secure-share-links"
const db = getPrismaClient()
let ownerId: string
let workspaceId: string, galleryId: string, photoId: string, otherPhotoId: string, cookie: string
function request(body?: unknown, cookies = cookie, share = "") {
  return new NextRequest(`http://localhost:3116/api/client-selections/${galleryId}${share ? `?share=${encodeURIComponent(share)}` : ""}`, { method: body ? "POST" : "GET", headers: { origin: "http://localhost:3116", ...(cookies ? { cookie: cookies } : {}), "content-type": "application/json" }, ...(body ? { body: JSON.stringify(body) } : {}) })
}
const ctx = () => ({ params: Promise.resolve({ galleryId }) })
const save = (decision: boolean | null, version: string | null, comment = "", id = photoId) => POST(request({ action: "save", photoId: id, decision, comment, version }), ctx())
before(async () => {
  const workspace = await db.workspace.create({ data: { name: "Isolated review test", slug: `review-test-${Date.now()}`, subscription: { create: { status: "ACTIVE", plan: { create: { name: "Test", slug: `review-test-plan-${Date.now()}`, monthlyPriceCents: 0, storageLimitBytes: 1000 } } } } } })
  workspaceId = workspace.id
  const owner = await db.user.create({ data: { email: `proof-review-test-${Date.now()}@example.invalid`, memberships: { create: { workspaceId, role: "OWNER" } } } })
  ownerId = owner.id
  const gallery = await db.gallery.create({ data: { workspaceId, slug: "proofs", name: "Proofs", privacy: "PUBLIC", settings: { clientSelectionsEnabled: true, clientSelectionNotesEnabled: true }, photos: { create: [{ workspaceId, title: "First", fileName: "one.jpg", originalUrl: "https://example.com/one.jpg" }, { workspaceId, title: "Second", fileName: "two.jpg", originalUrl: "https://example.com/two.jpg", isHidden: true }] } }, include: { photos: true } })
  galleryId = gallery.id; photoId = gallery.photos[0].id; otherPhotoId = gallery.photos[1].id
})
after(async () => { const reviews = await db.proofReview.findMany({ where: { galleryId }, select: { id: true } }); for (const review of reviews) await db.supportEmailOutbox.deleteMany({ where: { deliveryKey: { startsWith: `proof-review-completed:${review.id}:` } } }); await db.workspace.delete({ where: { id: workspaceId } }); await db.user.delete({ where: { id: ownerId } }); await db.$disconnect() })

test("real database: name → select + private note → reload → unselect; another reviewer cannot see or overwrite it", async () => {
  const start = await POST(request({ action: "start", name: "Test client" }, ""), ctx())
  assert.equal(start.status, 200)
  cookie = start.headers.get("set-cookie")!.split(";")[0]
  const saved = await save(true, null, "Please crop a little tighter.")
  assert.equal(saved.status, 200)
  const choice = (await saved.json()).selection
  let read = await (await GET(request(), ctx())).json()
  assert.equal(read.name, "Test client"); assert.equal(read.selections[0].decision, true)
  assert.equal(read.selections[0].comment, "Please crop a little tighter.")
  const outsider = await (await GET(request(undefined, ""), ctx())).json()
  assert.deepEqual(outsider.selections, [])
  const noSession = await POST(request({ action: "save", photoId, decision: false, comment: "", version: choice.version }, ""), ctx())
  assert.equal(noSession.status, 401)
  const changed = await save(false, choice.version)
  assert.equal(changed.status, 200)
  read = await (await GET(request(), ctx())).json(); assert.equal(read.selections[0].decision, false)
  const rows = await db.proofSelection.findMany({ where: { galleryId } })
  assert.equal(rows.length, 1); assert.equal(rows[0].isFavorite, false)
  const report = await getClientSelectionResults(workspaceId, "proofs")
  assert.equal(report!.selections[0].name, "Test client"); assert.equal(report!.selections[0].decision, false)
  assert.equal(await getClientSelectionResults("another-workspace", "proofs"), null)
})
test("repeat create and stale concurrent updates cannot silently overwrite saved choices", async () => {
  assert.equal((await save(true, null)).status, 409)
  const choice = (await (await GET(request(), ctx())).json()).selections[0]
  const responses = await Promise.all([save(true, choice.version, "First tab"), save(false, choice.version, "Second tab")])
  assert.deepEqual(responses.map(r => r.status).sort(), [200, 409])
})
test("hidden and cross-portfolio photos are rejected without creating records", async () => {
  assert.equal((await save(true, null, "", otherPhotoId)).status, 403)
  assert.equal((await save(true, null, "", "unrelated-photo")).status, 403)
  assert.equal(await db.proofSelection.count({ where: { galleryId } }), 1)
})
test("disabled notes reject notes; disabled feature rejects reads/writes but preserves owner history", async () => {
  await db.gallery.update({ where: { id: galleryId }, data: { settings: { clientSelectionsEnabled: true, clientSelectionNotesEnabled: false } } })
  const choice = (await (await GET(request(), ctx())).json()).selections[0]
  assert.equal(choice.comment, "")
  assert.equal((await save(true, choice.version, "new note")).status, 409)
  await db.gallery.update({ where: { id: galleryId }, data: { settings: {} } })
  assert.equal((await GET(request(), ctx())).status, 403)
  assert.equal((await save(true, choice.version)).status, 403)
  assert.equal((await getClientSelectionResults(workspaceId, "proofs"))!.selections.length, 1)
  await db.gallery.update({ where: { id: galleryId }, data: { settings: { clientSelectionsEnabled: true, clientSelectionNotesEnabled: true } } })
})
test("portfolio and parent passwords, private status, subscription, and workspace disabling remain enforced", async () => {
  await db.gallery.update({ where: { id: galleryId }, data: { privacy: "PASSWORD" } })
  assert.equal((await GET(request(), ctx())).status, 403)
  const access = `${galleryAccessCookieName(galleryId)}=${createGalleryAccessToken(galleryId)}`
  assert.equal((await GET(request(undefined, `${cookie}; ${access}`), ctx())).status, 200)
  await db.workspace.update({ where: { id: workspaceId }, data: { defaultGalleryPasswordHash: "test-protection" } })
  assert.equal((await GET(request(undefined, `${cookie}; ${access}`), ctx())).status, 403)
  await db.workspace.update({ where: { id: workspaceId }, data: { defaultGalleryPasswordHash: null } })
  await db.gallery.update({ where: { id: galleryId }, data: { privacy: "PRIVATE" } })
  assert.equal((await GET(request(), ctx())).status, 403)
  await db.gallery.update({ where: { id: galleryId }, data: { privacy: "PUBLIC" } })
  await db.subscription.update({ where: { workspaceId }, data: { status: "CANCELED" } })
  assert.equal((await GET(request(), ctx())).status, 402)
  await db.subscription.update({ where: { workspaceId }, data: { status: "ACTIVE" } })
  await db.workspace.update({ where: { id: workspaceId }, data: { accessDisabledAt: new Date() } })
  assert.equal((await GET(request(), ctx())).status, 403)
  await db.workspace.update({ where: { id: workspaceId }, data: { accessDisabledAt: null } })
})
test("private-link review requires matching scope; one-photo links cannot write another photo", async () => {
  const workspace = await db.workspace.findUniqueOrThrow({ where: { id: workspaceId } })
  await db.gallery.update({ where: { id: galleryId }, data: { privacy: "UNLISTED" } })
  assert.equal((await GET(request(), ctx())).status, 403)
  const share = createSecureShareToken({ type: "photo", workspaceSlug: workspace.slug, gallerySlug: "proofs", photoId })
  assert.equal((await GET(request(undefined, cookie, share), ctx())).status, 200)
  const unrelated = createSecureShareToken({ type: "gallery", workspaceSlug: "another-workspace", gallerySlug: "proofs" })
  assert.equal((await GET(request(undefined, cookie, unrelated), ctx())).status, 403)
  assert.equal((await POST(request({ action: "save", photoId: otherPhotoId, decision: true, comment: "", version: null }, cookie, share), ctx())).status, 403)
  await db.gallery.update({ where: { id: galleryId }, data: { privacy: "PUBLIC" } })
})
test("oversize notes and cross-origin writes fail without changing history", async () => {
  assert.equal((await save(true, null, "x".repeat(2001))).status, 400)
  const req = request({ action: "start", name: "Different client" }); req.headers.set("origin", "https://other.example")
  assert.equal((await POST(req, ctx())).status, 403)
  assert.equal(await db.proofSelection.count({ where: { galleryId } }), 1)
})


test("two named reviewers keep independent choices and private notes on the same photo", async () => {
  const first = (await (await GET(request(), ctx())).json()).selections[0]
  const started = await POST(request({ action: "start", name: "Second reviewer" }, ""), ctx())
  const secondCookie = started.headers.get("set-cookie")!.split(";")[0]
  const result = await POST(request({ action: "save", photoId, decision: true, comment: "Second reviewer private note", version: null }, secondCookie), ctx())
  assert.equal(result.status, 200)
  const second = await (await GET(request(undefined, secondCookie), ctx())).json()
  assert.equal(second.selections.length, 1)
  assert.equal(second.selections[0].comment, "Second reviewer private note")
  const firstAgain = await (await GET(request(), ctx())).json()
  assert.deepEqual(firstAgain.selections[0], first)
  assert.equal((await getClientSelectionResults(workspaceId, "proofs"))!.selections.length, 2)
})

test("completion is atomic, duplicate-safe, locks choices, and exposes only this workspace's notification", async () => {
  const empty = await POST(request({ action: "start", name: "Empty reviewer" }, ""), ctx())
  const emptyCookie = empty.headers.get("set-cookie")!.split(";")[0]
  assert.equal((await POST(request({ action: "complete" }, emptyCookie), ctx())).status, 400)
  const responses = await Promise.all([POST(request({ action: "complete" }), ctx()), POST(request({ action: "complete" }), ctx())])
  assert.deepEqual(responses.map(r => r.status), [200, 200])
  const first = await responses[0].json(); const second = await responses[1].json()
  assert.equal(first.completedAt, second.completedAt)
  const review = await db.proofReview.findFirstOrThrow({ where: { galleryId } })
  const emails = await db.supportEmailOutbox.findMany({ where: { deliveryKey: { startsWith: `proof-review-completed:${review.id}:` } } })
  assert.equal(emails.length, 1); assert.equal(emails[0].status, "PENDING")
  assert.match(emails[0].body, /reviewPortfolio=proofs/)
  assert.doesNotMatch(emails[0].body, /First tab|Second tab|Second reviewer private note/)
  const read = await (await GET(request(), ctx())).json()
  assert.equal(read.completedAt, first.completedAt)
  assert.equal((await save(false, read.selections[0].version, "Changed after submit")).status, 409)
  const notices = await getClientReviewNotifications(workspaceId)
  assert.equal(notices.length, 1)
  assert.equal((await getClientReviewNotifications("another-workspace")).length, 0)
  assert.equal((await acknowledgeClientReview("another-workspace", review.id)).count, 0)
  assert.equal((await getClientReviewNotifications(workspaceId)).length, 1)
  assert.equal((await acknowledgeClientReview(workspaceId, review.id)).count, 1)
  assert.equal((await getClientReviewNotifications(workspaceId)).length, 0)
  const report = await getClientSelectionResults(workspaceId, "proofs")
  assert.equal(report!.selections.filter(r => r.name === "Test client")[0].completedAt, first.completedAt)
  assert.equal(report!.selections.filter(r => r.name === "Second reviewer")[0].completedAt, null)
})

test("portfolio settings persist through the dashboard save/load path without losing client choices", async () => {
  const before = await db.proofSelection.count({ where: { galleryId } })
  const galleries = await getWorkspacePortfolioGalleries(workspaceId)
  assert.equal(galleries[0].clientSelectionsEnabled, true)
  await replaceWorkspacePortfolioGalleries(workspaceId, galleries.map(g => ({ ...g, watermarkColor: "#c32944", clientSelectionsEnabled: false, clientSelectionNotesEnabled: false })), { allowCreate: false })
  const reloaded = await getWorkspacePortfolioGalleries(workspaceId)
  assert.equal(reloaded[0].watermarkColor, "#c32944")
  assert.equal(reloaded[0].clientSelectionsEnabled, false)
  assert.equal(reloaded[0].clientSelectionNotesEnabled, false)
  assert.equal(await db.proofSelection.count({ where: { galleryId } }), before)
})


test("completion link targets the real Portfolio settings tab and result section", () => {
  const link = new URL(clientReviewResultsPath("client proofs"), "https://photoview.io")
  assert.equal(link.searchParams.get("settings"), "gallery")
  assert.equal(link.searchParams.get("reviewPortfolio"), "client proofs")
  assert.equal(link.hash, "#client-photo-selections")
})
