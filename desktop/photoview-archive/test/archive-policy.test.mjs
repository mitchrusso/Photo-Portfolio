import assert from "node:assert/strict"
import test from "node:test"

import { contentTypeFor, isSupportedFile, MAX_FILE_BYTES, shouldExcludeName } from "../src/archive-policy.mjs"

test("desktop policy accepts supported photographic masters and sidecars", () => {
  for (const file of ["capture.NEF", "master.psb", "edit.XMP", "print.TIFF", "profile.icc"]) assert.equal(isSupportedFile(file), true, file)
  for (const file of ["movie.mov", "catalog.lrcat", "bundle.zip", "document.pdf"]) assert.equal(isSupportedFile(file), false, file)
  assert.equal(contentTypeFor("master.psd"), "image/vnd.adobe.photoshop")
  assert.equal(MAX_FILE_BYTES, 5 * 1024 ** 3)
})

test("subscriber exclusions supplement protected system-name exclusions", () => {
  assert.equal(shouldExcludeName(".DS_Store"), true)
  assert.equal(shouldExcludeName("Exports", ["Exports"]), true)
  assert.equal(isSupportedFile("capture.nef", ["nef"]), false)
})
