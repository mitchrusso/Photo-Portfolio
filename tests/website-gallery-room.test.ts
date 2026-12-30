import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import {
  DEFAULT_WEBSITE_ROOM_ARTWORK_SIZE,
  DEFAULT_WEBSITE_ROOM_FRAME_STYLE,
  DEFAULT_WEBSITE_ROOM_SCENE,
  DEFAULT_WEBSITE_SIGNATURE_RAIL_SIDE,
  DEFAULT_WEBSITE_SIGNATURE_RAIL_THEME,
  DEFAULT_WEBSITE_SIGNATURE_RAIL_WIDTH,
  getWebsiteRoomArtworkGeometry,
  getWebsiteRoomFramePresentation,
  normalizeWebsiteRoomArtworkSize,
  normalizeWebsiteRoomFrameStyle,
  normalizeWebsiteRoomScene,
  normalizeWebsiteSignatureRailSide,
  normalizeWebsiteSignatureRailTheme,
  normalizeWebsiteSignatureRailWidth,
  WEBSITE_ROOM_SCENES,
} from "../src/lib/website-room-scene.ts"

function source(path: string) {
  return readFileSync(join(process.cwd(), path), "utf8")
}

test("gallery room has three locally hosted room choices", () => {
  assert.equal(WEBSITE_ROOM_SCENES.length, 3)
  assert.deepEqual(WEBSITE_ROOM_SCENES.map((scene) => scene.id), [
    "warm-modern",
    "wood-minimal",
    "quiet-bedroom",
  ])
  for (const scene of WEBSITE_ROOM_SCENES) {
    assert.ok(scene.imageUrl.startsWith("/room-scenes/"))
    assert.ok(existsSync(join(process.cwd(), "public", scene.imageUrl)))
    assert.ok(scene.artCenterX > 0 && scene.artCenterX < 100)
    assert.ok(scene.artCenterY > 0 && scene.artCenterY < 100)
  }
})

test("room artwork geometry preserves landscape, portrait, square, and panorama proportions at every size", () => {
  const orientations = [
    { height: 3000, label: "landscape", width: 4500 },
    { height: 4500, label: "portrait", width: 3000 },
    { height: 3000, label: "square", width: 3000 },
    { height: 1800, label: "panorama", width: 6000 },
  ]
  const sizes = ["small", "medium", "large"] as const

  for (const scene of WEBSITE_ROOM_SCENES) {
    for (const orientation of orientations) {
      const geometries = sizes.map((size) => getWebsiteRoomArtworkGeometry(orientation, scene, size))
      assert.ok(geometries[0].width < geometries[1].width, `${scene.id} ${orientation.label} small width`)
      assert.ok(geometries[1].width < geometries[2].width, `${scene.id} ${orientation.label} large width`)
      assert.ok(geometries[0].height < geometries[1].height, `${scene.id} ${orientation.label} small height`)
      assert.ok(geometries[1].height < geometries[2].height, `${scene.id} ${orientation.label} large height`)
      for (const geometry of geometries) {
        assert.ok(Math.abs(geometry.width * 1.5 / geometry.height - orientation.width / orientation.height) < 0.0001)
      }
    }
  }
})

test("room geometry survives malformed and extreme legacy dimensions", () => {
  const dimensionPairs = [
    [null, null],
    [0, 0],
    [-4000, 3000],
    [4000, -3000],
    [Number.NaN, 3000],
    [4000, Number.NaN],
    [Number.POSITIVE_INFINITY, 3000],
    [4000, Number.POSITIVE_INFINITY],
    [Number.MAX_VALUE, Number.MIN_VALUE],
    [Number.MIN_VALUE, Number.MAX_VALUE],
    [1, 10_000],
    [10_000, 1],
  ] as const

  for (const scene of WEBSITE_ROOM_SCENES) {
    for (const size of ["small", "medium", "large"] as const) {
      for (const [width, height] of dimensionPairs) {
        const geometry = getWebsiteRoomArtworkGeometry({ height, width }, scene, size)
        assert.ok(Number.isFinite(geometry.aspectRatio) && geometry.aspectRatio > 0)
        assert.ok(Number.isFinite(geometry.width) && geometry.width > 0)
        assert.ok(Number.isFinite(geometry.height) && geometry.height > 0)
      }
    }
  }
})

test("room geometry stays bounded across a deterministic adversarial dimension sweep", () => {
  let seed = 0x51f15e
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 0x100000000
  }
  const sizes = ["small", "medium", "large"] as const

  for (let index = 0; index < 5000; index += 1) {
    const width = 10 ** (next() * 24 - 12)
    const height = 10 ** (next() * 24 - 12)
    const scene = WEBSITE_ROOM_SCENES[index % WEBSITE_ROOM_SCENES.length]
    const size = sizes[index % sizes.length]
    const geometry = getWebsiteRoomArtworkGeometry({ height, width }, scene, size)
    const scale = size === "small" ? 0.72 : size === "large" ? 1.22 : 1
    assert.ok(Number.isFinite(geometry.aspectRatio) && geometry.aspectRatio > 0)
    assert.ok(Number.isFinite(geometry.width) && geometry.width > 0)
    assert.ok(Number.isFinite(geometry.height) && geometry.height > 0)
    assert.ok(geometry.width <= scene.artMaxWidth * scale + Number.EPSILON)
    assert.ok(geometry.height <= scene.artMaxHeight * scale + Number.EPSILON)
  }
})

test("room frames stay visible without consuming narrow panoramic artwork", () => {
  assert.deepEqual(getWebsiteRoomFramePresentation("frameless", false), { boxShadow: "none" })
  const desktopFrames = ["black", "white", "natural"] as const
  const presentations = desktopFrames.map((frame) => getWebsiteRoomFramePresentation(frame, false).boxShadow)
  assert.equal(new Set(presentations).size, desktopFrames.length)
  for (const presentation of presentations) assert.match(presentation, /^inset 0 0 0 6px #/)
  assert.match(getWebsiteRoomFramePresentation("black", true).boxShadow, /^inset 0 0 0 3px #/)
})

test("saved room and signature rail values normalize safely", () => {
  assert.equal(normalizeWebsiteRoomScene("quiet-bedroom"), "quiet-bedroom")
  assert.equal(normalizeWebsiteRoomScene("unknown"), DEFAULT_WEBSITE_ROOM_SCENE)
  assert.equal(normalizeWebsiteRoomArtworkSize("large"), "large")
  assert.equal(normalizeWebsiteRoomArtworkSize("huge"), DEFAULT_WEBSITE_ROOM_ARTWORK_SIZE)
  assert.equal(normalizeWebsiteRoomFrameStyle("frameless"), "frameless")
  assert.equal(normalizeWebsiteRoomFrameStyle("gold"), DEFAULT_WEBSITE_ROOM_FRAME_STYLE)
  assert.equal(normalizeWebsiteSignatureRailSide("right"), "right")
  assert.equal(normalizeWebsiteSignatureRailSide("top"), DEFAULT_WEBSITE_SIGNATURE_RAIL_SIDE)
  assert.equal(normalizeWebsiteSignatureRailTheme("dark"), "dark")
  assert.equal(normalizeWebsiteSignatureRailTheme("blue"), DEFAULT_WEBSITE_SIGNATURE_RAIL_THEME)
  assert.equal(normalizeWebsiteSignatureRailWidth("wide"), "wide")
  assert.equal(normalizeWebsiteSignatureRailWidth("full"), DEFAULT_WEBSITE_SIGNATURE_RAIL_WIDTH)
})

test("builder, preview, and published renderer expose the complete useful controls", () => {
  const controls = source("src/components/portfolio/website-builder/website-template-controls.tsx")
  const canvas = source("src/components/portfolio/website-builder/website-live-canvas.tsx")
  const preview = source("src/components/site/website-draft-preview.tsx")
  const experience = source("src/components/site/story-portfolio-experience.tsx")
  const roomSettings = source("src/lib/website-room-scene.ts")

  for (const choice of ["warm-modern", "wood-minimal", "quiet-bedroom"]) {
    assert.match(roomSettings, new RegExp(`"${choice}"`))
  }
  for (const choice of ["small", "medium", "large", "black", "white", "natural", "frameless"]) {
    assert.match(controls, new RegExp(`"${choice}"`))
  }
  for (const choice of ["left", "right", "narrow", "standard", "wide", "light", "dark"]) {
    assert.match(controls, new RegExp(`"${choice}"`))
  }
  assert.match(canvas, /roomScene=\{websiteSettings\.roomScene\}/)
  assert.match(canvas, /signatureRailSide=\{websiteSettings\.signatureRailSide\}/)
  assert.match(preview, /roomFrameStyle=\{settings\.roomFrameStyle\}/)
  assert.match(preview, /signatureRailTheme=\{settings\.signatureRailTheme\}/)
  assert.match(experience, /const showRoom = roomViewOverride \?\? !compact/)
  assert.match(experience, /className="object-contain"/)
  assert.match(experience, /Room preview is illustrative and not exact print scale/)
  assert.match(experience, /signatureRailSide === "right" \? "border-l" : "border-r"/)
})

test("room artwork keeps the photograph's pixel proportions in a 3:2 scene", () => {
  for (const scene of WEBSITE_ROOM_SCENES) {
    for (const size of ["small", "medium", "large"] as const) {
      for (const [width, height] of [[1200, 800], [800, 1200], [800, 800], [1800, 450]]) {
        const geometry = getWebsiteRoomArtworkGeometry({ width, height }, scene, size)
        for (const sceneWidth of [300, 900]) {
          const renderedWidth = sceneWidth * geometry.width / 100
          const renderedHeight = (sceneWidth / 1.5) * geometry.height / 100
          assert.ok(Math.abs(renderedWidth / renderedHeight - width / height) < 0.0001,
            `${scene.id}/${size}/${width}x${height}: artwork box must match the actual image proportions`)
        }
      }
    }
  }
})

test("warm modern artwork stays above the horizontal window at every size", () => {
  const scene = WEBSITE_ROOM_SCENES.find((candidate) => candidate.id === "warm-modern")!
  for (const size of ["small", "medium", "large"] as const) {
    for (const [width, height] of [[1200, 800], [800, 1200], [800, 800], [1800, 450]]) {
      const geometry = getWebsiteRoomArtworkGeometry({ width, height }, scene, size)
      assert.ok(scene.artCenterY - geometry.height / 2 >= 0)
      assert.ok(scene.artCenterY + geometry.height / 2 <= 30, "artwork overlaps the window")
    }
  }
})


test("quiet bedroom artwork stays on the wall to the right of the doorway", () => {
  const scene = WEBSITE_ROOM_SCENES.find((candidate) => candidate.id === "quiet-bedroom")!
  for (const size of ["small", "medium", "large"] as const) {
    for (const [width, height] of [[1200, 800], [800, 1200], [800, 800], [1800, 450]]) {
      const geometry = getWebsiteRoomArtworkGeometry({ width, height }, scene, size)
      assert.ok(scene.artCenterX - geometry.width / 2 >= 71, "artwork overlaps the doorway")
      assert.ok(scene.artCenterX + geometry.width / 2 <= 100)
    }
  }
})
