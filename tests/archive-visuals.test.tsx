import assert from "node:assert/strict"
import test from "node:test"
import { renderToStaticMarkup } from "react-dom/server"

import { ArchiveFolderSyncPreview } from "../src/components/portfolio/archive-overview"
import { ARCHIVE_RECOVERY_ARC_PATH, ArchiveRecoveryRoute } from "../src/components/portfolio/archive-recovery-route"

test("Browser upload guidance contains a complete action-oriented workflow", () => {
  const html = renderToStaticMarkup(<ArchiveFolderSyncPreview />)

  assert.match(html, /Browser upload — available now/)
  assert.match(html, /Select.*files or an entire folder/)
  assert.match(html, /Review.*accepted and skipped files before upload/)
  assert.match(html, /Upload.*integrity-check progress/)
  assert.match(html, /href="#archive-upload-workflow"/)
  assert.match(html, /Go to browser upload/)
})

test("authenticated archive view exposes only the approved Mac desktop builds", () => {
  const html = renderToStaticMarkup(<ArchiveFolderSyncPreview desktopDownloadsEnabled />)

  assert.match(html, /Mac beta/)
  assert.match(html, /platform=mac-arm64/)
  assert.match(html, /platform=mac-x64/)
  assert.match(html, /Apple notarized/)
  assert.match(html, /Windows remains in validation/)
  assert.doesNotMatch(html, /platform=windows/)
})

test("recovery arrows and visible curve share one exact SVG path", () => {
  const html = renderToStaticMarkup(<ArchiveRecoveryRoute />)
  const encodedPath = ARCHIVE_RECOVERY_ARC_PATH.replaceAll(" ", " ")

  assert.equal(html.split(encodedPath).length - 1, 4, "one visible curve and three animated arrows must share the same path")
  assert.match(html, /<animateMotion/)
  assert.doesNotMatch(html, /offset-path/)
  assert.doesNotMatch(html, /rounded-full/)
})
