import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import test from "node:test"
import { runInNewContext } from "node:vm"
import * as React from "react"
import ts from "typescript"

import type { WebsiteTripEntry } from "../src/components/portfolio/portfolio-dashboard-model.ts"
import type { WebsiteTripControls, WebsiteTripLibraryItem } from "../src/components/portfolio/website-builder/website-trip-controls.tsx"
import { getMeteredPhotoUrl, isVisibleRenderableImage, type PortfolioGallery } from "../src/lib/gallery-utils.ts"

const require = createRequire(import.meta.url)
const dashboardSource = readFileSync(new URL("../src/components/portfolio/portfolio-dashboard.tsx", import.meta.url), "utf8")
const mapping = dashboardSource.match(/  const websiteTripLibraryItems = useMemo\([\s\S]*?(?=\n  const )/)?.[0]
assert.ok(mapping, "the test must exercise the dashboard's actual trip photo mapping")
const mappingExecutable = ts.transpileModule(`${mapping}\nwebsiteTripLibraryItems`, {
  compilerOptions: { target: ts.ScriptTarget.ES2020 },
}).outputText

const gallery: PortfolioGallery = {
  id: "canada", accessId: "unique-portfolio-id", name: "Canada", client: "Personal",
  status: "Draft", privacy: "Public", images: 1, favorites: 0, revenue: "$0",
  cover: "", description: "",
  photos: [{
    id: "lake", title: "Mountain lake", fileName: "lake.jpg", kind: "Image",
    bytes: 1, width: 1200, height: 800, blobUrl: "/lake.jpg",
    displayUrl: "/lake.webp", sourceUrl: "/lake.jpg", downloadUrl: "/lake.jpg",
    deliveryUrl: "/api/media/unique-portfolio-id/lake",
  }],
}

function libraryItems(item: PortfolioGallery): WebsiteTripLibraryItem[] {
  return runInNewContext(mappingExecutable, {
    galleries: [item], getMeteredPhotoUrl, isVisibleRenderableImage,
    useMemo: (create: () => unknown) => create(),
  })
}

test("Trips uses the photo's unique delivery address instead of a portfolio slug shared by other accounts", () => {
  const [item] = libraryItems(gallery)
  assert.equal(item.source, "/api/media/unique-portfolio-id/lake?variant=display")
  assert.equal(item.galleryId, gallery.id)
  assert.equal(item.photoId, "lake")
})

test("Trips falls back to the unique portfolio ID when a photo has no delivery address", () => {
  const [item] = libraryItems({
    ...gallery,
    photos: gallery.photos!.map((photo) => ({ ...photo, deliveryUrl: undefined })),
  })
  assert.equal(item.source, "/api/media/unique-portfolio-id/lake?variant=display")
})

test("legacy trip photo choices still work without a unique portfolio ID or delivery address", () => {
  const [item] = libraryItems({
    ...gallery, accessId: undefined,
    photos: gallery.photos!.map((photo) => ({ ...photo, deliveryUrl: undefined })),
  })
  assert.equal(item.source, "/api/media/canada/lake?variant=display")
})

test("choosing a trip photo preserves its delivery address and the independently associated portfolio", () => {
  const executable = ts.transpileModule(readFileSync(new URL(
    "../src/components/portfolio/website-builder/website-trip-controls.tsx", import.meta.url,
  ), "utf8"), {
    compilerOptions: {
      esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
    },
  }).outputText
  const state: unknown[] = []
  let cursor = 0
  const exports: { WebsiteTripControls?: typeof WebsiteTripControls } = {}
  runInNewContext(executable, {
    exports,
    require: (name: string) => name === "react" ? {
      ...React,
      useMemo: (create: () => unknown) => create(),
      useState: (initial: unknown) => {
        const index = cursor++
        if (!(index in state)) state[index] = initial
        return [state[index], (next: unknown) => {
          state[index] = typeof next === "function" ? next(state[index]) : next
        }]
      },
    } : require(name),
  })
  const trip: WebsiteTripEntry = {
    id: "trip", title: "Canada trip", body: "A field note", meta: "",
    galleryId: "another-portfolio", linkLabel: "View portfolio", linkUrl: "",
  }
  let entries = [trip]
  const Controls = exports.WebsiteTripControls!
  const render = () => {
    cursor = 0
    return Controls({
      fieldClass: "", galleries: [gallery], isDark: false, libraryItems: libraryItems(gallery),
      mutedTextClass: "", tripEntries: entries, onChange: (next) => { entries = next },
    })
  }
  type Element = React.ReactElement<Record<string, unknown>>
  function elements(node: React.ReactNode): Element[] {
    if (Array.isArray(node)) return node.flatMap(elements)
    if (!React.isValidElement<Record<string, unknown>>(node)) return []
    return [node, ...elements(node.props.children as React.ReactNode)]
  }
  const choose = elements(render()).find((element) => element.type === "button"
    && React.Children.toArray(element.props.children as React.ReactNode).includes("Choose photo"))
  assert.ok(choose)
  ;(choose.props.onClick as () => void)()
  const photo = elements(render()).find((element) => element.props["aria-label"] === "Use Mountain lake in trip 1")
  assert.ok(photo)
  ;(photo.props.onClick as () => void)()
  assert.equal(entries[0].imageUrl, "/api/media/unique-portfolio-id/lake?variant=display")
  assert.equal(entries[0].imageGalleryId, gallery.id)
  assert.equal(entries[0].imagePhotoId, "lake")
  assert.equal(entries[0].galleryId, trip.galleryId)
})
