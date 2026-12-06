type PhotoDragAutoScrollInput = {
  pointerY: number
  viewportHeight: number
  edgeThreshold?: number
  maximumStep?: number
}

type PhotoDragAutoScrollerOptions = {
  cancelFrame: (frame: number) => void
  getViewportHeight: () => number
  requestFrame: (callback: () => void) => number
  scrollBy: (delta: number) => void
}

export function getPhotoDragAutoScrollDelta({
  pointerY,
  viewportHeight,
  edgeThreshold = 96,
  maximumStep = 24,
}: PhotoDragAutoScrollInput) {
  if (!Number.isFinite(pointerY) || !Number.isFinite(viewportHeight) || viewportHeight <= 0) return 0

  const threshold = Math.min(Math.max(1, edgeThreshold), viewportHeight / 2)
  const maxStep = Math.max(1, Math.round(maximumStep))
  const y = Math.min(viewportHeight, Math.max(0, pointerY))

  if (y < threshold) {
    const strength = (threshold - y) / threshold
    return -Math.max(1, Math.round(maxStep * strength * strength))
  }
  if (y > viewportHeight - threshold) {
    const strength = (y - (viewportHeight - threshold)) / threshold
    return Math.max(1, Math.round(maxStep * strength * strength))
  }
  return 0
}

export function createPhotoDragAutoScroller({
  cancelFrame,
  getViewportHeight,
  requestFrame,
  scrollBy,
}: PhotoDragAutoScrollerOptions) {
  let frame: number | null = null
  let pointerY: number | null = null

  const scrollFrame = () => {
    if (pointerY === null) {
      frame = null
      return
    }
    const delta = getPhotoDragAutoScrollDelta({ pointerY, viewportHeight: getViewportHeight() })
    if (delta !== 0) scrollBy(delta)
    frame = requestFrame(scrollFrame)
  }

  return {
    stop() {
      if (frame !== null) cancelFrame(frame)
      frame = null
      pointerY = null
    },
    updatePointer(nextPointerY: number) {
      pointerY = nextPointerY
      if (frame === null) frame = requestFrame(scrollFrame)
    },
  }
}
