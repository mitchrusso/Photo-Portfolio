import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import { createPhotoDragAutoScroller, getPhotoDragAutoScrollDelta } from "../src/lib/photo-drag-auto-scroll.ts"

test("photo drag auto-scroll moves toward the nearest viewport edge", () => {
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 0, viewportHeight: 900 }), -24)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 48, viewportHeight: 900 }), -6)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 96, viewportHeight: 900 }), 0)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 450, viewportHeight: 900 }), 0)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 804, viewportHeight: 900 }), 0)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 852, viewportHeight: 900 }), 6)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 900, viewportHeight: 900 }), 24)
})

test("photo drag auto-scroll clamps safely for small or malformed viewports", () => {
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 0, viewportHeight: 100 }), -24)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 50, viewportHeight: 100 }), 0)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 100, viewportHeight: 100 }), 24)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: -50, viewportHeight: 900 }), -24)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 950, viewportHeight: 900 }), 24)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: Number.NaN, viewportHeight: 900 }), 0)
  assert.equal(getPhotoDragAutoScrollDelta({ pointerY: 10, viewportHeight: 0 }), 0)
})

test("photo drag auto-scroll continues until stopped and reacts to pointer movement", () => {
  const callbacks = new Map<number, () => void>()
  const cancelled: number[] = []
  const deltas: number[] = []
  let nextFrame = 0
  const scroller = createPhotoDragAutoScroller({
    cancelFrame: (frame) => {
      cancelled.push(frame)
      callbacks.delete(frame)
    },
    getViewportHeight: () => 900,
    requestFrame: (callback) => {
      nextFrame += 1
      callbacks.set(nextFrame, callback)
      return nextFrame
    },
    scrollBy: (delta) => deltas.push(delta),
  })
  const runFrame = (frame: number) => {
    const callback = callbacks.get(frame)
    assert.ok(callback)
    callbacks.delete(frame)
    callback()
  }

  scroller.updatePointer(0)
  assert.deepEqual([...callbacks.keys()], [1])
  runFrame(1)
  runFrame(2)
  assert.deepEqual(deltas, [-24, -24])

  scroller.updatePointer(450)
  runFrame(3)
  assert.deepEqual(deltas, [-24, -24])

  scroller.stop()
  assert.deepEqual(cancelled, [4])
  assert.equal(callbacks.size, 0)
})

test("portfolio photo dragging wires a continuous cancellable scroll loop without changing drop persistence", () => {
  const source = readFileSync(new URL("../src/components/portfolio/portfolio-dashboard.tsx", import.meta.url), "utf8")

  assert.match(source, /createPhotoDragAutoScroller/)
  assert.match(source, /requestFrame: \(callback\) => window\.requestAnimationFrame\(callback\)/)
  assert.match(source, /cancelFrame: \(frame\) => window\.cancelAnimationFrame\(frame\)/)
  assert.match(source, /scrollBy: \(delta\) => window\.scrollBy\(\{ behavior: "auto", top: delta \}\)/)
  assert.match(source, /document\.addEventListener\("dragover", handlePhotoDragOver\)/)
  assert.match(source, /document\.removeEventListener\("dragover", handlePhotoDragOver\)/)
  assert.match(source, /const handlePhotoDragOver = \(event: DragEvent\) => updatePhotoDragAutoScroll\(event\.clientY\)/)
  assert.match(source, /onDragEnd=\{\(\) => \{\s*stopPhotoDragAutoScroll\(\)\s*setDraggedPhotoId\(null\)/)
  assert.match(source, /if \(droppedPhotoId\) reorderPortfolioPhoto\(droppedPhotoId, photo\.id\)/)
})
