import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

test("Builderify connect script is loaded globally before interaction", () => {
  const layout = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8")

  assert.match(layout, /id="builderify-connect"/)
  assert.match(layout, /https:\/\/app\.builderify\.com\/bdf-connect\.js\?id=79644150-45b0-4df5-8a80-7ea26d118545/)
  assert.match(layout, /<Script\s+async/)
  assert.match(layout, /strategy="beforeInteractive"/)
})
