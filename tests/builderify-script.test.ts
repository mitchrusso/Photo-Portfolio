import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

test("Builderify connect script is server-rendered globally and permitted by CSP", () => {
  const layout = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8")
  const config = readFileSync(join(process.cwd(), "next.config.ts"), "utf8")

  assert.match(layout, /id="builderify-connect"/)
  assert.match(layout, /https:\/\/app\.builderify\.com\/bdf-connect\.js\?id=79644150-45b0-4df5-8a80-7ea26d118545/)
  assert.match(layout, /<head>[\s\S]*<script[\s\S]*async[\s\S]*id="builderify-connect"[\s\S]*<\/head>/)
  assert.doesNotMatch(layout, /strategy="beforeInteractive"/)
  assert.match(config, /script-src 'self' 'unsafe-inline'[^\n]+https:\/\/app\.builderify\.com/)
})
