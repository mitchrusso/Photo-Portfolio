import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"
import test from "node:test"
import { runInNewContext } from "node:vm"
import * as React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

import type { WebsiteGearEditor } from "../src/components/portfolio/website-gear-editor.tsx"
import type { WebsiteGearGrid } from "../src/components/website/website-gear-grid.tsx"
import {
  createDefaultWebsiteGearCategories,
  getCompletedWebsiteGearCategories,
  normalizeWebsiteGearCategories,
  type WebsiteGearCategory,
} from "../src/lib/website-gear.ts"

const require = createRequire(import.meta.url)

function loadComponent<T>(path: string, overrides: Record<string, unknown> = {}): T {
  const executable = ts.transpileModule(readFileSync(join(process.cwd(), path), "utf8"), {
    compilerOptions: {
      esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX,
      module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
    },
  }).outputText
  const exports = {}
  runInNewContext(executable, {
    exports, crypto: globalThis.crypto,
    require: (name: string) => {
      if (Object.hasOwn(overrides, name)) return overrides[name]
      if (name.startsWith("@/lib/")) return require(join(process.cwd(), "src", `${name.slice(2)}.ts`))
      return require(name)
    },
  })
  return exports as T
}

function elements(node: React.ReactNode): React.ReactElement<Record<string, unknown>>[] {
  if (Array.isArray(node)) return node.flatMap(elements)
  if (!React.isValidElement<Record<string, unknown>>(node)) return []
  return [node, ...elements(node.props.children as React.ReactNode)]
}

const { WebsiteGearEditor: Editor } = loadComponent<{ WebsiteGearEditor: typeof WebsiteGearEditor }>(
  "src/components/portfolio/website-gear-editor.tsx",
  { react: {
    ...React,
    useEffect: () => {},
    useRef: (initial: unknown) => ({ current: initial }),
    useState: (initial: unknown) => [initial, () => {}],
  } },
)
const { WebsiteGearGrid: Grid } = loadComponent<{ WebsiteGearGrid: typeof WebsiteGearGrid }>(
  "src/components/website/website-gear-grid.tsx",
)

for (const variant of ["panel", "canvas"] as const) {
  test(`${variant} gear editor adds a separate category whose products survive saving and reloading`, async () => {
    let categories = createDefaultWebsiteGearCategories()
    const originalCategories = JSON.stringify(categories)
    let saved: WebsiteGearCategory[] | undefined
    const render = () => Editor({
      categories, variant,
      onChange: (next) => { categories = next },
      onSave: async (next) => { saved = JSON.parse(JSON.stringify(next)) },
      onUploadImage: async () => {},
    })
    const click = async (label: string) => {
      const button = elements(render()).filter((element) => element.type === "button"
        && React.Children.toArray(element.props.children as React.ReactNode).includes(label)).at(-1)
      assert.ok(button, `${label} must be available`)
      await (button.props.onClick as () => unknown)()
    }
    const change = (label: string, value: string) => {
      const input = elements(render()).find((element) => element.props["aria-label"] === label)
      assert.ok(input, `${label} must be editable`)
      ;(input.props.onChange as (event: unknown) => void)({ target: { value } })
    }

    await click("Add category")
    assert.equal(categories.length, 4)
    assert.equal(JSON.stringify(categories.slice(0, 3)), originalCategories)
    const categoryId = categories[3].id
    assert.ok(categoryId)
    assert.equal(new Set(categories.map((category) => category.id)).size, 4)
    change(`${categories[3].title} category name`, "Software")
    assert.equal(categories[3].items.length, 1)
    change("Software product 1 name", "Photo editor")
    change("Photo editor description", "My editing software.")
    await click("Save product")
    assert.ok(saved)
    const reloaded = normalizeWebsiteGearCategories(saved)
    assert.equal(reloaded.length, 4)
    assert.equal(reloaded[3].id, categoryId)
    assert.equal(reloaded[3].title, "Software")
    assert.equal(reloaded[3].items[0].name, "Photo editor")
    assert.equal(reloaded[3].items[0].description, "My editing software.")
    assert.equal(getCompletedWebsiteGearCategories(reloaded)[0].title, "Software")

    await click("Add category")
    assert.equal(new Set(categories.map((category) => category.id)).size, 5)
  })
}

test("custom gear categories reload without replacing defaults or duplicating products", () => {
  const software = {
    id: "software", title: "Software",
    items: [{ id: "editor", name: "Photo editor", description: "Editing", imageUrl: "", retailer: "", url: "" }],
  }
  const categories = normalizeWebsiteGearCategories([software])
  assert.deepEqual(categories.slice(0, 3), createDefaultWebsiteGearCategories())
  assert.deepEqual(categories[3], software)
  assert.deepEqual(normalizeWebsiteGearCategories(JSON.parse(JSON.stringify(categories))), categories)
  assert.deepEqual(getCompletedWebsiteGearCategories(categories), [software])
})

test("gear normalization retains legacy categories and ignores malformed custom entries", () => {
  const categories = normalizeWebsiteGearCategories([
    { title: "My cameras", items: [{ name: "Camera" }] },
    null, 42,
    { id: "software", title: "Software", items: [null, { name: "Photo editor" }] },
    { id: "software", title: "Duplicate", items: [] },
    { id: "", title: "Invalid" },
  ])
  assert.equal(categories[0].title, "My cameras")
  assert.equal(categories[0].items[0].name, "Camera")
  assert.equal(categories[1].title, "Favorite lenses")
  assert.equal(categories.length, 4)
  assert.equal(categories[3].items.length, 1)
  assert.equal(categories[3].items[0].name, "Photo editor")
  assert.equal(categories[3].items[0].imageUrl, "")
})

for (const itemSize of ["small", "medium", "large"] as const) {
  test(`${itemSize} gear cards display descriptions beyond four lines in previews and published views`, () => {
    const description = "First line.\nSecond line.\nThird line.\nFourth line.\nFifth line.\nLast line."
    for (const interactive of [false, true]) {
      const tree = Grid({ itemSize, interactive, categories: [{
        id: "software", title: "Software",
        items: [{ id: "editor", name: "Photo editor", description, imageUrl: "", retailer: "", url: "" }],
      }] })
      const paragraph = elements(tree).find((element) => element.type === "p" && element.props.children === description)
      assert.ok(paragraph)
      assert.doesNotMatch(String(paragraph.props.className), /line-clamp|truncate|overflow-hidden|max-h-/)
      assert.match(String(paragraph.props.className), /whitespace-pre-line/)
      assert.ok(renderToStaticMarkup(tree).includes(description))
    }
  })
}
