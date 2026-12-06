import assert from "node:assert/strict"
import test from "node:test"

import { revealWebsiteCustomBlockControl } from "../src/lib/website-custom-block-control.ts"

function createFakeControls(id: string) {
  const state = {
    animated: false,
    focused: "",
    open: false,
    scrolled: false,
  }
  const controls = {
    animate: () => {
      state.animated = true
    },
    dataset: { websiteCustomBlock: id },
    get open() {
      return state.open
    },
    set open(value: boolean) {
      state.open = value
    },
    querySelector: (selector: string) => {
      if (selector === '[data-website-custom-block-field="headline"]') {
        return { focus: () => { state.focused = "headline" } }
      }
      if (selector === '[data-website-custom-block-field="body"]') {
        return { focus: () => { state.focused = "body" } }
      }
      return null
    },
    scrollIntoView: () => {
      state.scrolled = true
    },
  }

  return { controls, state }
}

function createFakeRoot(controls: unknown[]) {
  return {
    querySelectorAll: () => controls,
  } as unknown as ParentNode
}

test("reveals and focuses the exact custom text block requested by an edit hint", () => {
  const first = createFakeControls("block-one")
  const requested = createFakeControls("block-post-production")
  const root = createFakeRoot([first.controls, requested.controls])

  const revealed = revealWebsiteCustomBlockControl(root, {
    control: "headline",
    customBlockId: "block-post-production",
  })

  assert.equal(revealed, true)
  assert.equal(first.state.open, false)
  assert.equal(requested.state.open, true)
  assert.equal(requested.state.scrolled, true)
  assert.equal(requested.state.focused, "headline")
  assert.equal(requested.state.animated, true)
})

test("focuses supporting text for a custom block body marker", () => {
  const requested = createFakeControls("block-copy")

  assert.equal(revealWebsiteCustomBlockControl(createFakeRoot([requested.controls]), {
    control: "body",
    customBlockId: "block-copy",
  }), true)
  assert.equal(requested.state.focused, "body")
})

test("returns false until the asynchronously rendered custom block becomes available", () => {
  const requested = createFakeControls("block-delayed")

  assert.equal(revealWebsiteCustomBlockControl(createFakeRoot([]), {
    control: "headline",
    customBlockId: "block-delayed",
  }), false)
  assert.equal(revealWebsiteCustomBlockControl(createFakeRoot([requested.controls]), {
    control: "headline",
    customBlockId: "block-delayed",
  }), true)
  assert.equal(requested.state.open, true)
})

test("repeated requests keep revealing the requested block without changing its content", () => {
  const requested = createFakeControls("block-post-production")
  const root = createFakeRoot([requested.controls])
  const pending = {
    control: "headline" as const,
    customBlockId: "block-post-production",
  }

  assert.equal(revealWebsiteCustomBlockControl(root, pending), true)
  assert.equal(revealWebsiteCustomBlockControl(root, pending), true)
  assert.equal(requested.state.open, true)
  assert.equal(requested.state.focused, "headline")
  assert.equal(requested.state.scrolled, true)
})
