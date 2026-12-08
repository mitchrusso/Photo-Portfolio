import assert from "node:assert/strict"
import test from "node:test"

import {
  getGalleryPresentationMode,
  getGalleryPresentationUndo,
  normalizeGalleryPresentationDefaults,
  portfolioMatchesPresentationGroup,
  restoreGalleryPresentation,
  withGalleryPresentation,
} from "../src/lib/gallery-presentation-defaults.ts"

const centeredGrid = normalizeGalleryPresentationDefaults({
  captionAlignment: "center",
  captionSize: "large",
  photoLabelFields: ["title", "caption"],
  portfolioOpenMode: "thumbnail-grid",
  viewerThumbnailSize: "large",
})

test("saving Gallery defaults without applying them leaves customized Portfolio settings unchanged", () => {
  const customized = {
    captionAlignment: "right",
    captionSize: "small",
    galleryPresentationMode: "custom",
    photoLabelFields: ["file-name"],
    portfolioOpenMode: "viewer",
    viewerThumbnailSize: "small",
  }

  assert.deepEqual(normalizeGalleryPresentationDefaults(customized), {
    captionAlignment: "right",
    captionSize: "small",
    photoLabelFields: ["file-name"],
    portfolioOpenMode: "viewer",
    viewerThumbnailSize: "small",
  })
  assert.equal(getGalleryPresentationMode(customized), "custom")
})

test("applying Gallery defaults captures one durable restore point", () => {
  const original = {
    captionAlignment: "right",
    captionSize: "small",
    galleryPresentationMode: "custom",
    photoLabelFields: ["file-name"],
    portfolioOpenMode: "viewer",
    viewerThumbnailSize: "small",
  }
  const applied = withGalleryPresentation(original, centeredGrid, { captureUndo: true, mode: "inherit" })
  const appliedAgain = withGalleryPresentation(applied, {
    ...centeredGrid,
    captionAlignment: "left",
  }, { captureUndo: true, mode: "inherit" })

  assert.equal(applied.galleryPresentationMode, "inherit")
  assert.deepEqual(getGalleryPresentationUndo(appliedAgain), {
    captionAlignment: "right",
    captionSize: "small",
    galleryPresentationMode: "custom",
    photoLabelFields: ["file-name"],
    portfolioOpenMode: "viewer",
    viewerThumbnailSize: "small",
  })
})

test("Portfolio-specific and Gallery-wide restore reproduce the pre-application settings", () => {
  const applied = withGalleryPresentation({
    captionAlignment: "right",
    captionSize: "small",
    galleryPresentationMode: "custom",
    photoLabelFields: [],
    portfolioOpenMode: "viewer",
    viewerThumbnailSize: "small",
  }, centeredGrid, { captureUndo: true, mode: "inherit" })
  const restored = restoreGalleryPresentation(applied)

  assert.ok(restored)
  assert.equal(restored.galleryPresentationPrevious, undefined)
  assert.equal(getGalleryPresentationMode(restored), "custom")
  assert.deepEqual(normalizeGalleryPresentationDefaults(restored), {
    captionAlignment: "right",
    captionSize: "small",
    photoLabelFields: [],
    portfolioOpenMode: "viewer",
    viewerThumbnailSize: "small",
  })
})

test("invalid and legacy settings normalize to template-safe responsive values", () => {
  assert.deepEqual(normalizeGalleryPresentationDefaults({
    captionAlignment: "justify",
    captionSize: "huge",
    photoLabelMode: "none",
    portfolioOpenMode: "carousel",
    viewerThumbnailSize: "enormous",
  }), {
    captionAlignment: "left",
    captionSize: "medium",
    photoLabelFields: [],
    portfolioOpenMode: "viewer",
    viewerThumbnailSize: "medium",
  })
})

test("bulk presentation actions cannot cross Gallery membership boundaries", () => {
  assert.equal(portfolioMatchesPresentationGroup({}, "default", "My Gallery"), true)
  assert.equal(portfolioMatchesPresentationGroup({ galleryName: "Travel" }, "default", "My Gallery"), false)
  assert.equal(portfolioMatchesPresentationGroup({ galleryName: "Travel" }, "travel-id", "Travel"), true)
  assert.equal(portfolioMatchesPresentationGroup({ galleryName: "Commercial" }, "travel-id", "Travel"), false)
})
