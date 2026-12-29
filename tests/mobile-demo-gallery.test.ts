import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import test from "node:test"
import { runInNewContext } from "node:vm"
import * as React from "react"
import ts from "typescript"

import type { PublicGalleryView } from "../src/components/portfolio/public-gallery-view.tsx"
import type { PortfolioGallery } from "../src/lib/gallery-utils.ts"

const require = createRequire(import.meta.url)
const executable = ts.transpileModule(
  readFileSync(new URL("../src/components/portfolio/public-gallery-view.tsx", import.meta.url), "utf8"),
  { compilerOptions: { esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS } },
).outputText

type Element = React.ReactElement<Record<string, unknown>>

function elements(node: React.ReactNode): Element[] {
  if (Array.isArray(node)) return node.flatMap(elements)
  if (!React.isValidElement<Record<string, unknown>>(node)) return []
  return [node, ...elements(node.props.children as React.ReactNode)]
}

function createMobileDemoViewer({ cachedInitial = false, demoMode = true } = {}) {
  const demoRoot = "https://rgn4fum6n5kjfahz.public.blob.vercel-storage.com/smugmug/italy"
  const gallery: PortfolioGallery = {
    id: "italy",
    name: "Italy",
    client: "Photographer",
    status: "Delivered",
    privacy: "Public",
    images: 3,
    favorites: 0,
    revenue: "$0",
    description: "Mobile demo",
    cover: `${demoRoot}/display/cover.webp`,
    coverPhotoId: "cover",
    photos: ["cover", "one", "two"].map((id) => ({
      blobUrl: `${demoRoot}/${id}.jpg`,
      bytes: 1,
      displayUrl: `${demoRoot}/display/${id}.webp`,
      downloadUrl: `${demoRoot}/${id}.jpg`,
      fileName: `${id}.jpg`,
      height: 800,
      id,
      kind: "Image",
      sourceUrl: `${demoRoot}/${id}.jpg`,
      thumbnailUrl: `${demoRoot}/thumb/${id}.webp`,
      title: id,
      width: 1200,
    })),
  }
  const state: unknown[] = []
  const refs: { current: unknown }[] = []
  const effects: { cleanup?: () => void; dependencies?: unknown[] }[] = []
  const preloadedSources: string[] = []
  let fullscreenRequests = 0
  let fullscreenExits = 0
  let stateIndex = 0
  let refIndex = 0
  let effectIndex = 0
  let pendingEffects: Array<() => void> = []
  const Image = (props: Record<string, unknown>) => React.createElement("img", props)
  const Link = ({ children, href, ...props }: React.ComponentProps<"a">) => React.createElement("a", { ...props, href }, children)
  const exports = {} as { PublicGalleryView: typeof PublicGalleryView }
  const documentElement = {
    requestFullscreen: () => {
      fullscreenRequests += 1
      documentMock.fullscreenElement = documentElement
      return Promise.resolve()
    },
  }
  const documentMock = {
    body: { style: { overflow: "" } },
    documentElement,
    exitFullscreen: () => {
      fullscreenExits += 1
      documentMock.fullscreenElement = null
      return Promise.resolve()
    },
    fullscreenElement: null as null | typeof documentElement,
  }

  runInNewContext(executable, {
    document: documentMock,
    exports,
    queueMicrotask: (callback: () => void) => callback(),
    window: {
      Image: class {
        decoding = "auto"
        set src(value: string) { preloadedSources.push(value) }
      },
      addEventListener: () => {},
      localStorage: { getItem: () => null, setItem: () => {} },
      location: { href: "https://photoview.io/demo/italy", search: "" },
      matchMedia: () => ({ matches: true }),
      removeEventListener: () => {},
    },
    require: (name: string) => {
      if (name === "@/components/portfolio/client-selection-panel") return { ClientSelectionPanel: () => null }
      if (name === "react") return {
        ...React,
        useCallback: (callback: unknown) => callback,
        useEffect: (effect: () => (() => void) | undefined, dependencies?: unknown[]) => {
          const index = effectIndex++
          const previous = effects[index]
          if (previous && dependencies?.every((value, dependencyIndex) => Object.is(value, previous.dependencies?.[dependencyIndex]))) return
          pendingEffects.push(() => {
            previous?.cleanup?.()
            effects[index] = { cleanup: effect(), dependencies }
          })
        },
        useMemo: (create: () => unknown) => create(),
        useRef: (initial: unknown) => refs[refIndex++] ?? (refs[refIndex - 1] = { current: initial }),
        useState: (initial: unknown) => {
          const index = stateIndex++
          if (!(index in state)) state[index] = typeof initial === "function" ? initial() : initial
          return [state[index], (next: unknown) => {
            state[index] = typeof next === "function" ? next(state[index]) : next
          }]
        },
      }
      if (name === "next/image") return Image
      if (name === "next/link") return Link
      if (name === "@/components/portfolio/safe-image") return { SafeImage: Image }
      if (name.startsWith("@/lib/")) return require(join(process.cwd(), "src", `${name.slice(2)}.ts`))
      return require(name)
    },
  })

  let tree: React.ReactNode
  function render() {
    stateIndex = refIndex = effectIndex = 0
    tree = exports.PublicGalleryView({ demoMode, gallery, galleryGridHref: "/portfolio" })
    if (cachedInitial) {
      const image = elements(tree).find((element) => (
        element.type === "img" && element.props["data-demo-responsive"] === true
      )) ?? elements(tree).find((element) => element.type === Image && element.props.priority === true)
      const imageRef = image?.props.ref as { current: unknown } | undefined
      if (imageRef) imageRef.current = { complete: true, naturalWidth: 1200 }
    }
    const scheduled = pendingEffects
    pendingEffects = []
    scheduled.forEach((effect) => effect())
  }
  function activeImage() {
    const image = elements(tree).find((element) => (
      element.type === "img" && element.props["data-demo-responsive"] === true
    )) ?? elements(tree).find((element) => element.type === Image && element.props.priority === true)
    assert.ok(image, "the active demo photograph must render")
    return image
  }
  function imageFrame() {
    const frame = elements(tree).find((element) => element.props["data-gallery-image-status"])
    assert.ok(frame, "the active photograph frame must expose its loading state")
    return frame
  }
  function clickNext() {
    const button = elements(tree).find((element) => element.props["aria-label"] === "Next photo")
    assert.ok(button)
    ;(button.props.onClick as () => void)()
    render()
  }
  function lightbox() {
    const dialog = elements(tree).find((element) => element.props.role === "dialog")
    assert.ok(dialog, "the full-screen photo viewer must render")
    return dialog
  }

  render()
  render()

  return {
    activeImage,
    clickNext,
    closeLightbox() {
      const button = elements(lightbox()).find((element) => element.props["aria-label"] === "Return to portfolio")
      assert.ok(button, "mobile viewers need an upper-left return control")
      ;(button.props.onClick as () => void)()
      render()
    },
    fullscreenExits: () => fullscreenExits,
    fullscreenRequests: () => fullscreenRequests,
    imageFrame,
    lightbox,
    loadActive() {
      ;(activeImage().props.onLoad as () => void)()
      render()
    },
    preloadedSources,
    openLightbox() {
      const button = elements(tree).find((element) => element.props["aria-label"] === "Open lightbox")
      assert.ok(button)
      ;(button.props.onClick as (event: { currentTarget: object }) => void)({ currentTarget: { focus: () => {} } })
      render()
    },
    pinchLightbox() {
      let dialog = lightbox()
      ;(dialog.props.onTouchStart as (event: unknown) => void)({
        touches: [{ clientX: 360 }, { clientX: 620 }],
      })
      render()
      dialog = lightbox()
      ;(dialog.props.onTouchEnd as (event: unknown) => void)({
        changedTouches: [{ clientX: 220 }],
        touches: [{ clientX: 500 }],
      })
      render()
      dialog = lightbox()
      ;(dialog.props.onTouchEnd as (event: unknown) => void)({
        changedTouches: [{ clientX: 500 }],
        touches: [],
      })
      render()
    },
    tree: () => tree,
  }
}

test("mobile demo navigation always shows progress until the requested photograph loads", () => {
  const viewer = createMobileDemoViewer()

  assert.equal(viewer.imageFrame().props["data-gallery-image-status"], "loading")

  viewer.loadActive()
  assert.equal(viewer.imageFrame().props["data-gallery-image-status"], "ready")
  assert.match(viewer.preloadedSources.at(-1) ?? "", /^\/api\/marketing\/image\?src=.*&w=1280$/)
  assert.match(String(viewer.activeImage().props.srcSet), /&w=720 720w/)
  assert.match(String(viewer.activeImage().props.srcSet), /&w=1280 1280w/)

  viewer.clickNext()
  assert.equal(viewer.activeImage().props.alt, "one")
  assert.equal(viewer.imageFrame().props["data-gallery-image-status"], "loading")

  viewer.clickNext()
  assert.equal(viewer.activeImage().props.alt, "two")
  assert.equal(viewer.imageFrame().props["data-gallery-image-status"], "loading")

  viewer.loadActive()
  assert.equal(viewer.imageFrame().props["data-gallery-image-status"], "ready")
  assert.ok(!elements(viewer.tree()).some((element) => element.props.role === "status"))
})

test("a cached first photograph cannot leave the mobile loading status stuck", () => {
  const viewer = createMobileDemoViewer({ cachedInitial: true })

  assert.equal(viewer.imageFrame().props["data-gallery-image-status"], "ready")
  assert.ok(!elements(viewer.tree()).some((element) => element.props.role === "status"))
})

test("subscriber galleries retain their existing metered image delivery path", () => {
  const viewer = createMobileDemoViewer({ demoMode: false })
  const image = viewer.activeImage()

  assert.equal(image.props["data-demo-responsive"], undefined)
  assert.match(String(image.props.src), /^\/api\/media\/italy\//)
  assert.doesNotMatch(String(image.props.src), /^\/api\/marketing\/image/)
})

test("mobile gallery actions use one horizontal row with 44px targets", () => {
  const viewer = createMobileDemoViewer()
  const actions = elements(viewer.tree()).find((element) => element.type === "nav" && element.props["aria-label"] === "Gallery actions")
  assert.ok(actions)
  assert.match(String(actions.props.className), /flex-nowrap/)
  assert.match(String(actions.props.className), /overflow-x-auto/)

  const controls = elements(actions).filter((element) => element.type === "button" || element.type === "a")
  assert.ok(controls.length >= 5)
  controls.forEach((control) => assert.match(String(control.props.className), /h-11/))
})

test("mobile landscape lightbox requests fullscreen, keeps clean controls, and preserves pinch zoom", () => {
  const viewer = createMobileDemoViewer()

  viewer.openLightbox()
  assert.equal(viewer.fullscreenRequests(), 1)

  const dialog = viewer.lightbox()
  assert.equal((dialog.props.style as React.CSSProperties).touchAction, "pan-x pan-y pinch-zoom")
  assert.ok(elements(dialog).some((element) => element.props["aria-label"] === "Return to portfolio"))
  assert.ok(elements(dialog).some((element) => element.props["aria-label"] === "Previous lightbox photo"))
  assert.ok(elements(dialog).some((element) => element.props["aria-label"] === "Next lightbox photo"))

  const initialPhoto = elements(dialog).find((element) => element.type === "img")?.props.alt
  viewer.pinchLightbox()
  const photoAfterPinch = elements(viewer.lightbox()).find((element) => element.type === "img")?.props.alt
  assert.equal(photoAfterPinch, initialPhoto, "two-finger zoom must not advance the portfolio")

  viewer.closeLightbox()
  assert.equal(viewer.fullscreenExits(), 1)
  assert.ok(!elements(viewer.tree()).some((element) => element.props.role === "dialog"))
})
