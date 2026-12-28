import assert from "node:assert/strict"
import test from "node:test"
import { renderToStaticMarkup } from "react-dom/server"

import { ArchiveFolderSyncPreview } from "../src/components/portfolio/archive-overview"
import { ARCHIVE_RECOVERY_ARC_PATH, ArchiveRecoveryRoute } from "../src/components/portfolio/archive-recovery-route"
import { ArchiveSyncMarketing } from "../src/components/site/archive-sync-marketing"
import { getProductTutorial } from "../src/data/product-tutorials"
import { findAiHelpRecipe, formatAiHelpRecipeAnswer } from "../src/lib/ai-help-recipes"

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

test("public Archive marketing explains the two truthful paths and approved desktop availability", () => {
  const desktop = renderToStaticMarkup(<ArchiveSyncMarketing />)
  const mobile = renderToStaticMarkup(<ArchiveSyncMarketing compact />)

  for (const html of [desktop, mobile]) {
    assert.match(html, /Browser upload/)
    assert.match(html, /Desktop Folder Sync/)
    assert.match(html, /continuous one-way folder synchronization/i)
    assert.match(html, /Apple silicon and Intel Mac downloads/)
    assert.match(html, /Windows is still being validated/)
    assert.match(html, /href="\/dashboard\?panel=settings&amp;settings=archive"/)
    assert.match(html, /href="\/tutorials\/archive-and-restore-original-files"/)
    assert.doesNotMatch(html, /platform=windows/)
    assert.doesNotMatch(html, /two-way sync/i)
  }
})

test("the Archive Help Center tutorial covers the workflow from selection through secure deletion", () => {
  const tutorial = getProductTutorial("archive-and-restore-original-files")

  assert.ok(tutorial)
  assert.equal(tutorial.category, "Protect your archive")
  assert.equal(tutorial.screenshot.src, "/tutorials/archive-workflow.svg")
  assert.deepEqual(tutorial.steps.map((step) => step.heading), [
    "Understand Archive, Library, and portfolios",
    "Review access, storage, and the file policy",
    "Use browser upload for a one-time copy",
    "Install and pair Desktop Folder Sync on a Mac",
    "Control continuous folder synchronization",
    "Confirm integrity and inventory",
    "Restore a verified copy",
    "Recover or permanently delete archived files",
  ])
  const tutorialText = tutorial.steps.flatMap((step) => step.body).join(" ")
  assert.match(tutorialText, /never moves or deletes the source/i)
  assert.match(tutorialText, /Apple silicon or Intel Mac/)
  assert.match(tutorialText, /Recently deleted starts a 30-day recovery window/)
  assert.match(tutorialText, /archived item remains available and unchanged/)
  assert.match(tutorial.introduction ?? "", /continuous one-way protection of approved folders/)
  assert.deepEqual(tutorial.sources?.map((source) => source.href), [
    "/dashboard?panel=settings&settings=archive",
    "/pricing",
    "/terms",
  ])
})

test("AI help routes distinct Archive questions to exact verified task recipes", () => {
  const scenarios = [
    ["How do I upload files to Archive?", "archive-browser-upload", /Select Files or Select Folders/],
    ["How do I automatically sync a folder to Archive?", "archive-desktop-sync", /Apple silicon or Intel Mac beta/],
    ["Does restoring an archived file delete the archived original?", "archive-restore", /remains stored and unchanged/],
    ["When does deleted Archive space become available?", "archive-delete-recover", /provider deletion/],
    ["What file types and size limits does Archive support?", "archive-file-policy", /up to 5 GB/],
    ["Are there monthly Archive storage fees?", "archive-pricing-capacity", /no monthly Archive/],
  ] as const

  for (const [question, expectedId, expectedAnswer] of scenarios) {
    const recipe = findAiHelpRecipe(question)
    assert.equal(recipe?.id, expectedId, question)
    assert.match(formatAiHelpRecipeAnswer(recipe!), expectedAnswer)
  }
})
