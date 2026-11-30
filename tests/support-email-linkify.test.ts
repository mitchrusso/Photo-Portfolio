import assert from "node:assert/strict"
import test from "node:test"

import { linkifySupportEmailHtml } from "../src/lib/support-email-linkify.ts"

test("support email links exclude trailing sentence punctuation", () => {
  const rendered = linkifySupportEmailHtml(
    "Download https://photoview.io/downloads/PhotoViewIo-Lightroom-Plugin.zip. This works.",
  )

  assert.match(
    rendered,
    /href="https:\/\/photoview\.io\/downloads\/PhotoViewIo-Lightroom-Plugin\.zip"/,
  )
  assert.doesNotMatch(rendered, /href="[^"]+\.zip\."/)
  assert.match(rendered, /<\/a>\. This works\./)
})

test("support email links preserve URL punctuation inside the address", () => {
  const rendered = linkifySupportEmailHtml("Open https://photoview.io/help?topic=lightroom-sync&v=0.4.0")

  assert.match(
    rendered,
    /href="https:\/\/photoview\.io\/help\?topic=lightroom-sync&v=0\.4\.0"/,
  )
})
