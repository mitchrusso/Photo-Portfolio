import assert from "node:assert/strict"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

const globalsCss = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8")
const sourceRoot = new URL("../src", import.meta.url)

function runtimeFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) return runtimeFiles(path)
    return /\.(?:css|js|jsx|ts|tsx)$/.test(entry.name) && entry.name !== "globals.css" ? [path] : []
  })
}

const runtimeSource = runtimeFiles(sourceRoot.pathname).map((path) => readFileSync(path, "utf8")).join("\n")

test("the shared stylesheet excludes the unused animation utility library", () => {
  assert.doesNotMatch(globalsCss, /@import\s+["']tw-animate-css["']/)
  assert.doesNotMatch(
    runtimeSource,
    /(?:^|\s)(?:animate-in|animate-out|fade-in-\d+|fade-out-\d+|zoom-in-\d+|zoom-out-\d+|slide-in-from-[^\s"'`}]+|slide-out-to-[^\s"'`}]+)/m,
  )
  assert.match(runtimeSource, /animate-(?:spin|pulse)/)
})

test("the shared theme retains used tokens and removes inactive scaffold themes", () => {
  assert.doesNotMatch(runtimeSource, /(?:^|\s)dark:[a-z]/m)
  assert.doesNotMatch(globalsCss, /@custom-variant\s+dark|\.dark\s*\{|--(?:card|popover|chart-[1-5]|sidebar)(?:-|:)/)

  for (const token of ["background", "foreground", "border", "ring", "font-sans", "font-serif", "font-mono", "radius", "shadow-sm", "shadow-2xl", "tracking-normal"]) {
    assert.match(globalsCss, new RegExp(`--${token}:`), `expected the used ${token} token to remain`)
  }
})
