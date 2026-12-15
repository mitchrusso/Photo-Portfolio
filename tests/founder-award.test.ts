import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

const aboutPage = readFileSync(new URL("../src/app/about/page.tsx", import.meta.url), "utf8")
const authorPage = readFileSync(new URL("../src/app/authors/mitch-russo/page.tsx", import.meta.url), "utf8")

test("founder trust pages state the verified Sierra Club award precisely", () => {
  assert.match(aboutPage, /Sierra Club Image of the Year, 1988 — Landscape/)
  assert.match(authorPage, /Sierra Club Image of the Year award in 1988 for landscape photography/)
  assert.match(authorPage, /award: "Sierra Club Image of the Year, 1988 — Landscape"/)
})
