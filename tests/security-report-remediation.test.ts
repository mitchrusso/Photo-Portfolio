import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { renderSafeArticleHtml } from "../src/lib/safe-article-html.ts"

const root = process.cwd()
const read = (path: string) => readFileSync(join(root, path), "utf8")

test("homepage blocks framing and cross-origin resource embedding without breaking public embed routes", () => {
  const nextConfig = read("next.config.ts")
  assert.match(nextConfig, /Access-Control-Allow-Origin[\s\S]+https:\/\/photoview\.io[\s\S]+source: "\/"/)
  assert.doesNotMatch(nextConfig, /Access-Control-Allow-Origin[\s\S]+value: "\*"/)
  assert.match(nextConfig, /Cross-Origin-Resource-Policy[\s\S]+same-origin[\s\S]+source: "\/"/)
  assert.match(nextConfig, /X-Frame-Options[\s\S]+DENY[\s\S]+source: "\/"/)
  assert.doesNotMatch(nextConfig, /"\/embed\/:path\*"[\s\S]+X-Frame-Options/)
})

test("public cacheable pages bypass Auth.js middleware cookies", () => {
  const proxy = read("src/proxy.ts")
  assert.match(proxy, /const authenticatedRequest(?:: NextMiddleware)? = auth\(/)
  assert.match(proxy, /export default function proxy\(req: NextRequest, event: NextFetchEvent\)/)
  assert.match(proxy, /if \(!isProtectedRoute && !isProtectedApiRoute\) \{[\s\S]*return applyPublicPageSecurityHeaders\(NextResponse\.next\(\), pathname\)/)
  assert.match(proxy, /return authenticatedRequest\(req, event\)/)
  assert.doesNotMatch(proxy, /export default auth\(/)
})

test("stored article HTML is sanitized again at the final render boundary", () => {
  const articlePage = read("src/app/articles/[slug]/page.tsx")
  assert.match(articlePage, /sanitizeBabyLoveGrowthHtml\(article\.html\)/)
  assert.match(articlePage, /renderSafeArticleHtml\(safeArticleHtml\)/)
  assert.doesNotMatch(articlePage, /dangerouslySetInnerHTML/)
})

test("article HTML renderer creates allow-listed React nodes without executable markup", () => {
  const rendered = renderToStaticMarkup(createElement("div", null, renderSafeArticleHtml(`
    <p>Safe <strong>article</strong> text.</p>
    <script>alert("xss")</script>
    <a href="javascript:alert(1)" onclick="alert(1)">unsafe link text</a>
    <a href="https://example.com/article" target="_blank">safe link</a>
    <img alt="Safe image" decoding="async" height="900" loading="lazy" onerror="alert(1)" src="/api/marketing/image?src=https%3A%2F%2Fmedia.babylovegrowth.ai%2Fphoto.jpg" width="1600">
  `)))

  assert.match(rendered, /<p>Safe <strong>article<\/strong> text\.<\/p>/)
  assert.match(rendered, /href="https:\/\/example\.com\/article"/)
  assert.match(rendered, /src="\/api\/marketing\/image\?src=/)
  assert.doesNotMatch(rendered, /<script|javascript:|onclick|onerror|alert\(/)
})

test("client analytics identifier is configured outside tracked source", () => {
  const instrumentation = read("instrumentation-client.ts")
  assert.match(instrumentation, /process\.env\.NEXT_PUBLIC_HEYCATCH_PROJECT_ID/)
  assert.match(instrumentation, /if \(heyCatchProjectId\)/)
  assert.doesNotMatch(instrumentation, /projectKey:\s*["'][^"']+["']/)
})

test("JSON-LD escapes opening delimiters without raw HTML insertion", () => {
  const jsonLd = read("src/components/seo/json-ld.tsx")
  assert.match(jsonLd, /JSON\.stringify\(data\)\.replace\(\/<\/g, "\\\\u003c"\)/)
  assert.match(jsonLd, /<script type="application\/ld\+json">\{serialized\}<\/script>/)
  assert.doesNotMatch(jsonLd, /dangerouslySetInnerHTML/)
})

test("reported dependency paths resolve to the remediated versions", () => {
  const lock = JSON.parse(read("package-lock.json")) as { packages: Record<string, { version?: string }> }
  assert.equal(lock.packages["node_modules/next"]?.version, "16.5.2")
  assert.equal(lock.packages["node_modules/openai"]?.version, "7.8.0")
  assert.equal(lock.packages["node_modules/undici"]?.version, "7.30.5")
  assert.equal(lock.packages["node_modules/jose"]?.version, "6.3.1")
  assert.equal(lock.packages["node_modules/preact-render-to-string"]?.version, "6.8.4")
})

test("all marketing JSON-LD escapes HTML opening delimiters", () => {
  for (const path of [
    "src/app/articles/page.tsx",
    "src/app/portfolio-comparison/page.tsx",
    "src/app/tutorials/[slug]/page.tsx",
  ]) {
    const source = read(path)
    assert.match(source, /JSON\.stringify\([^)]*\)\.replace\(\/<\/g, "\\\\u003c"\)/)
  }
})

test("optional analytics load only after affirmative consent and Global Privacy Control is honored", () => {
  const layout = read("src/app/layout.tsx")
  const manager = read("src/components/privacy/privacy-consent-manager.tsx")
  assert.doesNotMatch(layout, /GoogleAnalytics|MetaPixel|RedditPixel|rybbit-analytics|VisitorAnalytics/)
  assert.match(layout, /PrivacyConsentManager/)
  assert.match(manager, /consent === "granted"/)
  assert.match(manager, /globalPrivacyControl/)
  assert.doesNotMatch(manager, /import \{ analytics \} from "@heycatch\/sdk"/)
  assert.match(manager, /import\("@heycatch\/sdk"\)/)
  assert.match(manager, /nextValue === "granted"[\s\S]*loadHeyCatchAnalytics/)
  assert.match(manager, /Reject optional tracking/)
  assert.match(manager, /GoogleAnalytics/)
  assert.match(manager, /MetaPixel/)
  assert.match(manager, /RedditPixel/)
  assert.match(manager, /rybbit-analytics/)
})

test("privacy choices, data requests, and accessibility help are public and linked", () => {
  const footer = read("src/components/site/site-footer.tsx")
  const privacy = read("src/app/privacy/page.tsx")
  const privacyChoices = read("src/app/privacy-choices/page.tsx")
  const accessibility = read("src/app/accessibility/page.tsx")
  assert.match(footer, /Privacy Choices/)
  assert.match(footer, /Privacy Requests[\s\S]+\/privacy#privacy-requests/)
  assert.match(footer, /Accessibility/)
  assert.match(privacy, /Privacy and data requests/)
  assert.match(privacy, /privacy-requests/)
  assert.match(privacyChoices, /Global Privacy Control/)
  assert.match(accessibility, /WCAG 2\.1 Level AA/)
  assert.match(accessibility, /support@photoview\.io/)
})

test("registration sharing metadata and structured data use the site preview image", () => {
  const registerLayout = read("src/app/register/layout.tsx")
  assert.match(registerLayout, /images: \[\{ alt: "PhotoView\.io photography portfolio website builder", height: 630, url: "\/opengraph-image", width: 1200 \}\]/)
  assert.match(registerLayout, /"@type": "SoftwareApplication"/)
  assert.match(registerLayout, /<JsonLd data=\{structuredData\}/)
})

test("reported article uses a concise search title without changing its visible headline", () => {
  const articlePage = read("src/app/articles/[slug]/page.tsx")
  const articleTitles = read("src/data/article-seo-titles.ts")
  assert.match(articleTitles, /"upload-photos-from-phone": "Upload Photos From Your Phone to Your Portfolio"/)
  assert.match(articleTitles, /getAuditedArticleSeoTitle/)
  assert.match(articlePage, /buildArticleMetadataTitle\(article\.title, article\.slug\)/)
  assert.match(articlePage, /<h1[^>]*>\{article\.title\}<\/h1>/)
})

test("homepage eyebrow text uses an AA-safe color on light surfaces", () => {
  const sources = [
    read("src/app/page.tsx"),
    read("src/components/site/home-video-showcase.tsx"),
    read("src/components/site/settings-capabilities-showcase.tsx"),
  ].join("\n")
  assert.doesNotMatch(sources, /uppercase[^\n]+text-\[#9c6f1d\]/)
  assert.match(sources, /uppercase[^\n]+text-\[#76500b\]/)
  assert.match(sources, /text-\[#d8a84f\][^\n]*>Product</)
})

test("homepage preview labels and workflow numbers avoid the reported low-contrast colors", () => {
  const homepage = read("src/app/page.tsx")
  assert.doesNotMatch(homepage, /text-white\/45/)
  assert.doesNotMatch(homepage, /text-black\/45/)
  assert.doesNotMatch(homepage, /text-\[#b58835\]/)
  assert.match(homepage, /text-white\/75/)
  assert.match(homepage, /text-black\/70/)
})
