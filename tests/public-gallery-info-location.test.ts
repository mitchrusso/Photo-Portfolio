import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import test from "node:test"
import { runInNewContext } from "node:vm"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import type { PublicGalleryView } from "../src/components/portfolio/public-gallery-view.tsx"
import type { PortfolioGallery } from "../src/lib/gallery-utils.ts"

const require = createRequire(import.meta.url)
const executable = ts.transpileModule(readFileSync(new URL("../src/components/portfolio/public-gallery-view.tsx", import.meta.url), "utf8"), {
  compilerOptions: { esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS },
}).outputText

function elements(node: React.ReactNode): React.ReactElement<Record<string, unknown>>[] {
  if (Array.isArray(node)) return node.flatMap(elements)
  if (!React.isValidElement<Record<string, unknown>>(node)) return []
  return [node, ...elements(node.props.children as React.ReactNode)]
}

function createViewer(overrides: Partial<PortfolioGallery> = {}) {
  const gallery: PortfolioGallery = {
    id: "landscapes", name: "Landscapes", client: "Personal", status: "Delivered",
    privacy: "Public", images: 4, favorites: 0, revenue: "$0", description: "",
    cover: "/photo-0.jpg", coverPhotoId: "photo-0", infoPaneEnabled: true,
    infoLocation: "Portfolio location", photoLabelMode: "caption",
    photos: ["Cover location", "  Alpine <valley> & lake  ", undefined, "   "].map((location, index) => ({
      id: `photo-${index}`, title: `Photo ${index}`, fileName: `photo-${index}.jpg`,
      kind: "Image", bytes: 1, width: 1200, height: 800, location,
      caption: `Caption ${index}`, notes: "Private photo notes",
      blobUrl: `/photo-${index}.jpg`, displayUrl: `/photo-${index}.jpg`,
      sourceUrl: `/photo-${index}.jpg`, downloadUrl: `/photo-${index}.jpg`,
    })),
    ...overrides,
  }
  const state: unknown[] = []
  let cursor = 0
  const Image = ({ alt, src }: { alt: string; src: string }) => React.createElement("img", { alt, src })
  const exports = {} as { PublicGalleryView: typeof PublicGalleryView }
  runInNewContext(executable, {
    exports,
    require: (name: string) => {
      if (name === "@/components/portfolio/client-selection-panel") return { ClientSelectionPanel: () => null }
      if (name === "react") return {
        ...React,
        useMemo: (create: () => unknown) => create(),
        useCallback: (callback: unknown) => callback,
        useRef: (initial: unknown) => ({ current: initial }),
        useEffect: () => {},
        useState: (initial: unknown) => {
          const index = cursor++
          if (!(index in state)) state[index] = typeof initial === "function" ? initial() : initial
          return [state[index], (next: unknown) => {
            state[index] = typeof next === "function" ? next(state[index]) : next
          }]
        },
      }
      if (name === "next/image") return Image
      if (name === "next/link") return function Link({ children, href }: React.ComponentProps<"a">) {
        return React.createElement("a", { href }, children)
      }
      if (name === "@/components/portfolio/safe-image") return { SafeImage: Image }
      if (name.startsWith("@/lib/")) return require(join(process.cwd(), "src", `${name.slice(2)}.ts`))
      return require(name)
    },
  })
  const render = () => {
    cursor = 0
    return exports.PublicGalleryView({ gallery })
  }
  let tree = render()
  return {
    html: () => renderToStaticMarkup(tree),
    click(label: string) {
      const button = elements(tree).find((element) => element.type === "button"
        && (element.props["aria-label"] === label || [element.props.children].flat().includes(label)))
      assert.ok(button, `${label} must be available`)
      const onClick = button.props.onClick as () => void
      onClick()
      tree = render()
    },
  }
}

test("the info panel displays the current photo's location below its caption, including the cover", () => {
  const viewer = createViewer({ infoLocation: "" })
  assert.doesNotMatch(viewer.html(), /Cover location/)
  viewer.click("Show info")
  assert.match(viewer.html(), /<\/svg>Cover location<\/p>/)
  assert.ok(viewer.html().indexOf("Caption 0</p>") < viewer.html().indexOf("Cover location</p>"))

  viewer.click("Show Photo 1")
  assert.match(viewer.html(), /<\/svg>Alpine &lt;valley&gt; &amp; lake<\/p>/)
  assert.doesNotMatch(viewer.html(), /Cover location|Private photo notes/)
  assert.ok(viewer.html().indexOf("Caption 1</p>") < viewer.html().indexOf("Alpine &lt;valley&gt;"))

  viewer.click("Hide info")
  assert.doesNotMatch(viewer.html(), /Alpine &lt;valley&gt;/)
})

test("an owner can open the info panel by default while visitors retain the hide and show controls", () => {
  const viewer = createViewer({ infoPaneDefaultOpen: true })

  assert.match(viewer.html(), /Hide info/)
  assert.match(viewer.html(), /<\/svg>Cover location<\/p>/)

  viewer.click("Hide info")
  assert.match(viewer.html(), /Show info/)
  assert.doesNotMatch(viewer.html(), /Cover location/)

  viewer.click("Show info")
  assert.match(viewer.html(), /<\/svg>Cover location<\/p>/)
})

test("photo locations take precedence and missing or blank locations fall back to the portfolio location", () => {
  const viewer = createViewer({ infoDate: "2026-12-01", infoTime: "12:30", infoNotes: "Public portfolio notes" })
  viewer.click("Show info")
  assert.match(viewer.html(), /<\/svg>Cover location<\/p>/)
  assert.doesNotMatch(viewer.html(), /Portfolio location/)
  for (const index of [2, 3]) {
    viewer.click(`Show Photo ${index}`)
    assert.match(viewer.html(), /<\/svg>Portfolio location<\/p>/)
    assert.match(viewer.html(), /2026-12-01/)
    assert.match(viewer.html(), /12:30/)
    assert.match(viewer.html(), /Public portfolio notes/)
    assert.doesNotMatch(viewer.html(), /Cover location|Alpine|Private photo notes/)
  }
})

test("disabling the info pane keeps photo and portfolio locations hidden", () => {
  const viewer = createViewer({ infoPaneDefaultOpen: true, infoPaneEnabled: false })
  assert.doesNotMatch(viewer.html(), /Show info|Cover location|Portfolio location/)
  viewer.click("Show Photo 1")
  assert.doesNotMatch(viewer.html(), /Show info|Alpine|Portfolio location|Private photo notes/)
})
