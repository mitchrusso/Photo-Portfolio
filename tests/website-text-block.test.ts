import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import test from "node:test"
import { runInNewContext } from "node:vm"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import type { WebsiteLiveCanvas } from "../src/components/portfolio/website-builder/website-live-canvas.tsx"
import { normalizeWebsiteCustomBlocks } from "../src/lib/website-builder-rules.ts"

test("clearing a text-block heading stays cleared when website settings reload", () => {
  const blocks = [{
    body: "Wildlife photographs from the field.",
    galleryIds: [],
    id: "wildlife-intro",
    title: "",
    type: "text",
    visible: true,
  }]

  const restored = normalizeWebsiteCustomBlocks(JSON.parse(JSON.stringify(blocks)))

  assert.deepEqual(restored, blocks)
  assert.deepEqual(normalizeWebsiteCustomBlocks(JSON.parse(JSON.stringify(restored))), blocks)
})

test("text-block defaults apply only when a heading is missing, preserving edited and hidden blocks", () => {
  const blocks = normalizeWebsiteCustomBlocks([
    { id: "missing", type: "text" },
    { id: "edited", type: "text", title: "Wildlife", body: "Field notes." },
    { id: "hidden", type: "text", title: "", body: "Saved text.", visible: false },
  ])

  assert.equal(blocks[0].title, "Text block")
  assert.equal(blocks[1].title, "Wildlife")
  assert.equal(blocks[1].body, "Field notes.")
  assert.equal(blocks[2].title, "")
  assert.equal(blocks[2].body, "Saved text.")
  assert.equal(blocks[2].visible, false)
})

const require = createRequire(import.meta.url)
const executable = ts.transpileModule(readFileSync(new URL(
  "../src/components/portfolio/website-builder/website-live-canvas.tsx", import.meta.url,
), "utf8"), {
  compilerOptions: {
    esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
  },
}).outputText
const canvasExports = {} as { WebsiteLiveCanvas: typeof WebsiteLiveCanvas }
runInNewContext(executable, {
  exports: canvasExports,
  require: (name: string) => {
    if (name.startsWith("@/lib/")) return require(join(process.cwd(), "src", `${name.slice(2)}.ts`))
    if (name === "@/components/portfolio/website-template-mini-preview") {
      return { getWebsiteTemplatePreviewBackground: () => "bg-white" }
    }
    if (name.startsWith("@/components/")) return {}
    return require(name)
  },
})

function renderIntro(body: string, device: "desktop" | "mobile", showBody = true) {
  // Only the intro is enabled; unrelated website sections remain inactive.
  const props = {
    activeWebsiteSectionKey: "home:textBlock",
    activeWebsiteTemplate: { label: "Blank canvas" },
    galleries: [],
    isWebsiteSectionVisible: () => true,
    orderedWebsiteNavItems: [],
    websiteBuilderPage: "home",
    websiteBuilderSection: "textBlock",
    websiteHomeBlockOrderIndex: () => 0,
    websitePageLabels: { home: "Home" },
    websitePreviewDevice: device,
    websiteSettings: {
      customBlocks: [],
      enabledBlocks: { textBlock: true },
      headlineAlignment: { "home:textBlock": "left" },
      headlineSize: { "home:textBlock": 100 },
      homeBlockOrder: ["textBlock"],
      pageCopy: { introBody: body, introHeadline: "Introduction" },
      showSectionBodies: { "home:textBlock": showBody },
      showSectionHeadings: { "home:textBlock": true },
      siteBackgroundColor: "#ffffff",
      siteFontSize: 100,
      siteTextColor: "#222222",
      storyAccordion: { enabled: false },
      template: "blank-canvas",
    },
  } as unknown as React.ComponentProps<typeof WebsiteLiveCanvas>
  return renderToStaticMarkup(React.createElement(canvasExports.WebsiteLiveCanvas, props))
}

function renderContact(body: string, device: "desktop" | "mobile", showBody = true) {
  const props = {
    activeWebsiteSectionKey: "page:contact",
    activeWebsiteTemplate: { label: "Blank canvas" },
    galleries: [],
    isWebsiteSectionVisible: () => true,
    orderedWebsiteNavItems: [],
    websiteBuilderPage: "contact",
    websiteBuilderSection: "contact",
    websiteHomeBlockOrderIndex: () => 0,
    websitePageLabels: { contact: "Contact", home: "Home" },
    websitePreviewDevice: device,
    websiteSectionOrderIndex: () => 0,
    websiteSettings: {
      contactEmail: "support@photoview.io",
      customBlocks: [],
      enabledBlocks: { textBlock: false },
      headlineAlignment: { "page:contact": "left" },
      headlineSize: { "page:contact": 100 },
      homeBlockOrder: [],
      pageCopy: { contactHeadline: "Contact", contactIntro: body },
      showSectionBodies: { "page:contact": showBody },
      showSectionHeadings: { "page:contact": true },
      siteBackgroundColor: "#ffffff",
      siteFontSize: 100,
      siteTextColor: "#222222",
      storyAccordion: { enabled: false },
      template: "blank-canvas",
    },
  } as unknown as React.ComponentProps<typeof WebsiteLiveCanvas>
  return renderToStaticMarkup(React.createElement(canvasExports.WebsiteLiveCanvas, props))
}

for (const device of ["desktop", "mobile"] as const) {
  test(`${device} intro text blocks display line and paragraph breaks in the live canvas`, () => {
    const body = "First line.\nSecond line.\n\nA new paragraph with <strong>plain text</strong>."
    const html = renderIntro(body, device)
    const paragraph = html.match(/<p\b[^>]*data-website-edit-control="body"[^>]*>[\s\S]*?<\/p>/)?.[0]

    assert.ok(paragraph, "the intro body must appear in the live canvas")
    assert.match(paragraph, /class="[^"]*\bwhitespace-pre-wrap\b[^"]*"/,
      "the browser must preserve entered line breaks and blank lines while wrapping text")
    assert.ok(paragraph.includes("First line.\nSecond line.\n\nA new paragraph"))
    assert.ok(paragraph.includes("&lt;strong&gt;plain text&lt;/strong&gt;"))
    assert.ok(!html.includes("<strong>plain text</strong>"))
    assert.ok(!renderIntro(body, device, false).includes("First line."), "hidden body text stays hidden")
  })

  test(`${device} Contact body displays line and paragraph breaks in the live canvas`, () => {
    const body = "Questions or comments on:\n\n- this website, or\n\n- the photographs <strong>shown</strong>."
    const html = renderContact(body, device)
    const paragraph = html.match(/<p\b[^>]*data-website-edit-control="body"[^>]*>[\s\S]*?<\/p>/)?.[0]

    assert.ok(paragraph, "the Contact body must appear in the live canvas")
    assert.match(paragraph, /class="[^"]*\bwhitespace-pre-wrap\b[^"]*"/,
      "the browser must preserve entered line breaks and blank lines while wrapping text")
    assert.ok(paragraph.includes("Questions or comments on:\n\n- this website"))
    assert.ok(paragraph.includes("&lt;strong&gt;shown&lt;/strong&gt;"))
    assert.ok(!html.includes("<strong>shown</strong>"))
    assert.ok(!renderContact(body, device, false).includes("Questions or comments"), "hidden body text stays hidden")
  })
}
