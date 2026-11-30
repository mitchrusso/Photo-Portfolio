import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf8")

test("homepage overview film has an obvious accessible play overlay", () => {
  const hero = read("src/components/site/home-hero.tsx")
  const video = read("src/components/site/home-hero-video.tsx")

  assert.match(hero, /<HomeHeroVideo \/>/)
  assert.match(video, /aria-label="Play the PhotoView overview video"/)
  assert.match(video, />\s*Play video\s*</)
  assert.match(video, /videoRef\.current\?\.play\(\)/)
  assert.match(video, /onPlay=\{\(\) => setIsPlaying\(true\)\}/)
})
