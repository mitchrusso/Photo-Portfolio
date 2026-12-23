import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import {
  mobileBearerToken,
  mobileCodeChallenge,
  validMobileCodeChallenge,
  validMobileCodeVerifier,
  validMobileState,
} from "../src/lib/mobile-app-security.ts"
import { mobileDemoGalleryPayload } from "../src/lib/mobile-demo-gallery.ts"
import { mobileDemoGalleryResponse, mobileGalleryResponse } from "../src/lib/mobile-gallery-api.ts"
import type { PortfolioGallery } from "../src/lib/gallery-utils.ts"

test("mobile PKCE matches the RFC 7636 verification vector", () => {
  const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk"
  assert.equal(mobileCodeChallenge(verifier), "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM")
  assert.equal(validMobileCodeVerifier(verifier), true)
  assert.equal(validMobileCodeChallenge(mobileCodeChallenge(verifier)), true)
  assert.equal(validMobileState("0123456789abcdefghij_-"), true)
  assert.equal(validMobileCodeVerifier("too-short"), false)
  assert.equal(validMobileCodeChallenge("not+a+base64url+challenge+value+at+all++++"), false)
})

test("mobile bearer parsing accepts only the 48-byte URL-safe session token shape", () => {
  const token = "a".repeat(64)
  assert.equal(mobileBearerToken(new Request("https://photoview.io", {
    headers: { authorization: `Bearer ${token}` },
  })), token)
  assert.equal(mobileBearerToken(new Request("https://photoview.io", {
    headers: { authorization: `Basic ${token}` },
  })), null)
  assert.equal(mobileBearerToken(new Request("https://photoview.io", {
    headers: { authorization: `Bearer ${token}+` },
  })), null)
})

test("mobile gallery responses expose controlled delivery URLs and opaque share links", () => {
  const gallery: PortfolioGallery = {
    allowDownloads: true,
    client: "Personal",
    cover: "/api/media/database-gallery/asset/cover?share=opaque",
    description: "Travel portfolio",
    favorites: 0,
    id: "travel",
    images: 1,
    name: "Travel",
    photos: [{
      blobUrl: "https://private-storage.example.com/original.jpg",
      deliveryUrl: "/api/media/database-gallery/photo-1?share=opaque",
      displayUrl: "/api/media/database-gallery/photo-1?share=opaque",
      downloadUrl: "/api/media/database-gallery/photo-1?share=opaque&download=1",
      fileName: "photo.jpg",
      height: 800,
      id: "photo-1",
      kind: "Image",
      bytes: 128000,
      sourceUrl: "https://private-storage.example.com/original.jpg",
      thumbnailUrl: "/api/media/database-gallery/photo-1?share=opaque&variant=thumbnail",
      title: "Photo",
      width: 1200,
    }],
    privacy: "Private link",
    revenue: "$0",
    status: "Draft",
  }
  const response = mobileGalleryResponse({
    gallery,
    request: new Request("https://photoview.io/api/mobile/galleries"),
    shareToken: "pv1.opaque.token.value",
  })
  assert.equal(response.coverUrl, "https://photoview.io/api/media/database-gallery/asset/cover?share=opaque")
  assert.equal(response.photos[0]?.displayUrl, "https://photoview.io/api/media/database-gallery/photo-1?share=opaque")
  assert.equal(response.shareUrl, "https://photoview.io/s/pv1.opaque.token.value")
  assert.doesNotMatch(JSON.stringify(response), /private-storage\.example\.com/)
})

test("the App Review demo exposes only curated PhotoView galleries and real public demo links", () => {
  const gallery: PortfolioGallery = {
    allowDownloads: true,
    client: "PhotoView",
    cover: "https://cdn.example.com/demo-cover.webp",
    description: "PhotoView-owned demo gallery",
    favorites: 0,
    id: "sloss-furnaces",
    images: 1,
    name: "Sloss Furnaces",
    photos: [{
      blobUrl: "https://cdn.example.com/private-original.jpg",
      displayUrl: "https://cdn.example.com/display.webp",
      downloadUrl: "https://cdn.example.com/private-original.jpg?download=1",
      fileName: "sloss.jpg",
      height: 800,
      id: "photo-1",
      kind: "Image",
      bytes: 128000,
      sourceUrl: "https://example.com/source",
      thumbnailUrl: "https://cdn.example.com/thumb.webp",
      title: "Sloss Furnaces",
      width: 1200,
    }],
    privacy: "Public",
    revenue: "$0",
    status: "Delivered",
  }
  const response = mobileDemoGalleryResponse({
    gallery,
    request: new Request("https://photoview.io/api/mobile/demo"),
  })
  assert.equal(response.allowDownloads, false)
  assert.equal(response.shareUrl, "https://photoview.io/demo/sloss-furnaces")
  assert.doesNotMatch(JSON.stringify(response), /private-original/)

  const demoRoute = readFileSync(join(process.cwd(), "src/app/api/mobile/demo/route.ts"), "utf8")
  assert.match(demoRoute, /mobileDemoGalleryPayload/)
  assert.doesNotMatch(demoRoute, /authorizeMobileAppRequest|workspaceId|subscriber/)

  const routePayload = mobileDemoGalleryPayload(new Request("https://photoview.io/api/mobile/demo"))
  assert.deepEqual(routePayload.galleries.map((candidate) => candidate.id), ["sloss-furnaces", "maine-and-ma", "tupper-lake"])
  assert.ok(routePayload.galleries.every((candidate) => candidate.allowDownloads === false))
  assert.ok(routePayload.galleries.every((candidate) => candidate.shareUrl === `https://photoview.io/demo/${candidate.id}`))
  assert.deepEqual(routePayload.portfolioGroups, [{
    id: "demo",
    name: "PhotoView Demo",
    portfolioIds: ["sloss-furnaces", "maine-and-ma", "tupper-lake"],
  }])
  assert.deepEqual(routePayload.workspace, { name: "PhotoView Demo", slug: "demo" })
  assert.doesNotMatch(JSON.stringify(routePayload), /blobUrl|downloadUrl|sourceUrl|private-original/)

  const signInView = readFileSync(join(process.cwd(), "ios/PhotoViewGalleries/PhotoViewGalleries/SignInView.swift"), "utf8")
  assert.match(signInView, /Explore demo galleries/)
  assert.match(signInView, /No account or email is required/)
})

test("mobile app authorization keeps email scanners read-only and requires explicit confirmation", () => {
  const authorizePage = readFileSync(join(process.cwd(), "src/app/mobile/app/authorize/page.tsx"), "utf8")
  const authorizeForm = readFileSync(join(process.cwd(), "src/app/mobile/app/authorize/mobile-authorize-form.tsx"), "utf8")
  const authorizeRoute = readFileSync(join(process.cwd(), "src/app/api/mobile/auth/authorize/route.ts"), "utf8")
  const requestRoute = readFileSync(join(process.cwd(), "src/app/api/mobile/auth/request/route.ts"), "utf8")
  const authService = readFileSync(join(process.cwd(), "src/lib/mobile-app-auth.ts"), "utf8")
  assert.match(authorizePage, /MobileAuthorizeForm/)
  assert.doesNotMatch(authorizePage, /authorizeMobileLogin/)
  assert.match(authorizeForm, /method="post"/)
  assert.match(authorizeForm, /submittingRef/)
  assert.match(authorizeForm, /disabled=\{submitting\}/)
  assert.match(authorizeForm, /Connect this iPhone/)
  assert.match(authorizeRoute, /isSameOriginRequest/)
  assert.match(authorizeRoute, /authorizeMobileLogin/)
  assert.match(authorizeRoute, /photoviewgalleries:\/\/auth/)
  assert.match(authorizeRoute, /mobileAppHandoffResponse/)
  assert.doesNotMatch(authorizeRoute, /return NextResponse\.redirect\(callback/)
  assert.match(requestRoute, /checkRequestRateLimit/)
  assert.match(requestRoute, /If that email belongs to an eligible PhotoView account/)
  assert.match(authService, /consumed\.count !== 1/)
  assert.match(authService, /findSubscriberAccessByEmail\(session\.user\.email\)/)
})

test("the mobile API lists only non-archived galleries whose privacy already allows sharing", () => {
  const persistence = readFileSync(join(process.cwd(), "src/lib/portfolio-persistence.ts"), "utf8")
  const start = persistence.indexOf("export async function getMobileSharedPortfolioGalleries")
  const end = persistence.indexOf("export async function", start + 1)
  const mobileQuery = persistence.slice(start, end)
  assert.ok(start >= 0 && end > start)
  assert.match(mobileQuery, /privacy: \{ in: \["PUBLIC", "UNLISTED", "PASSWORD"\] \}/)
  assert.match(mobileQuery, /status: \{ not: "ARCHIVED" \}/)
  assert.match(mobileQuery, /createSecureShareToken/)
  assert.doesNotMatch(mobileQuery, /update\(/)
})

test("the iOS app is read-only for portfolio content and has no purchase surface", () => {
  const projectRoot = join(process.cwd(), "ios/PhotoViewGalleries/PhotoViewGalleries")
  const apiClient = readFileSync(join(projectRoot, "APIClient.swift"), "utf8")
  const rootView = readFileSync(join(projectRoot, "GalleryListView.swift"), "utf8")
  assert.match(apiClient, /\/api\/mobile\/galleries/)
  assert.match(apiClient, /\/api\/mobile\/demo/)
  assert.doesNotMatch(apiClient, /stripe|checkout|subscription|upload|deleteGallery/i)
  assert.match(rootView, /Manage PhotoView account/)
  assert.match(rootView, /Sign out/)
})

test("the iOS viewer preserves Gallery to Portfolio to full-screen photograph navigation", () => {
  const projectRoot = join(process.cwd(), "ios/PhotoViewGalleries/PhotoViewGalleries")
  const listView = readFileSync(join(projectRoot, "GalleryListView.swift"), "utf8")
  const detailView = readFileSync(join(projectRoot, "GalleryDetailView.swift"), "utf8")
  const mediaViewer = readFileSync(join(projectRoot, "MediaViewer.swift"), "utf8")
  const mobileRoute = readFileSync(join(process.cwd(), "src/app/api/mobile/galleries/route.ts"), "utf8")

  assert.match(mobileRoute, /portfolioGroups:/)
  assert.match(mobileRoute, /portfolioIds:/)
  assert.match(listView, /GalleryBrowseLayout\.vertical/)
  assert.match(listView, /GalleryBrowseLayout\.horizontal/)
  assert.match(listView, /show-gallery-labels/)
  assert.doesNotMatch(listView, /LazyVGrid/)
  assert.match(detailView, /selectedPhoto = firstPhoto/)
  assert.match(detailView, /scaledToFit\(\)/)
  assert.doesNotMatch(detailView, /LazyVGrid/)
  assert.match(mediaViewer, /ViewerArrow\(systemName: "chevron.left"/)
  assert.match(mediaViewer, /ViewerArrow\(systemName: "chevron.right"/)
  assert.match(mediaViewer, /Back to portfolio/)
  assert.match(mediaViewer, /tabViewStyle\(\.page\(indexDisplayMode: \.never\)\)/)
  assert.match(mediaViewer, /show-photo-information/)
})
