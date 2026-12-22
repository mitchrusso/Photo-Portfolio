import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

test("Builderify is absent from the global layout and security policy", () => {
  const layout = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8")
  const config = readFileSync(join(process.cwd(), "next.config.ts"), "utf8")

  assert.doesNotMatch(layout, /builderify/i)
  assert.doesNotMatch(layout, /bdf-connect\.js/i)
  assert.doesNotMatch(config, /builderify/i)
})
