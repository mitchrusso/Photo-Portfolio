import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import test from "node:test"
import { runInNewContext } from "node:vm"
import type { ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import ts from "typescript"

const require = createRequire(import.meta.url)
const source = ts.createSourceFile(
  "portfolio-dashboard.tsx",
  readFileSync(new URL("../src/components/portfolio/portfolio-dashboard.tsx", import.meta.url), "utf8"),
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
)

// Render the caption field and its adjacent guidance without mounting dashboard services.
let captionInput: ts.JsxSelfClosingElement | undefined
function findCaptionInput(node: ts.Node) {
  if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(source) === "input"
    && node.attributes.properties.some((attribute) => ts.isJsxAttribute(attribute)
      && attribute.name.getText(source) === "aria-label"
      && attribute.initializer && ts.isStringLiteral(attribute.initializer)
      && attribute.initializer.text === "Display caption")) {
    captionInput = node
  }
  ts.forEachChild(node, findCaptionInput)
}
findCaptionInput(source)
assert.ok(captionInput, "the portfolio photo must have a caption editor")
assert.ok(ts.isJsxElement(captionInput.parent))
const siblings = captionInput.parent.children
const guidance = siblings.slice(siblings.indexOf(captionInput) + 1).find(ts.isJsxElement)
assert.ok(guidance, "caption guidance must be beside the caption editor")
const executable = ts.transpileModule(
  `(() => (<>${captionInput.getText(source)}${guidance.getText(source)}</>))()`,
  { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.CommonJS } },
).outputText

for (const isDark of [false, true]) {
  test(`portfolio caption guidance is readable and explains how to enable captions in ${isDark ? "dark" : "light"} mode`, () => {
    const editor = runInNewContext(executable, {
      require,
      exports: {},
      isDark,
      fieldClass: "",
      mutedTextClass: "muted",
      activeGallery: { id: "architecture" },
      activePhoto: { id: "photo", caption: "Architectural study" },
      updateCurrentPhotoCaption: () => {},
      persistPhotoCaption: () => {},
    }) as ReactElement
    const html = renderToStaticMarkup(editor)
    const text = html.replace(/<[^>]+>/g, " ").replace(/&gt;/g, ">").replace(/\s+/g, " ")

    assert.match(text, /Settings\s*>\s*Portfolio/, "show the navigation path to the setting")
    assert.match(text, /select this portfolio/i, "explain which portfolio the setting affects")
    assert.match(text, /Photo display text.*check.*Caption/, "identify the control and checkbox")
    assert.match(text, /blank.*no caption text/i, "retain the explanation for empty captions")

    const paragraph = html.match(/<p\b[^>]*>/)?.[0] ?? ""
    assert.match(paragraph, /\btext-sm\b/, "use readable guidance text")
    assert.doesNotMatch(paragraph, /\btext-xs\b|\bmuted\b/)
    assert.match(paragraph, /\bborder\b.*\bbg-/, "visually distinguish the guidance")
    const descriptionId = html.match(/aria-describedby="([^"]+)"/)?.[1]
    assert.ok(descriptionId, "associate the guidance with the caption field for assistive technology")
    assert.ok(paragraph.includes(`id="${descriptionId}"`))
  })
}
