import assert from "node:assert/strict"
import { test } from "node:test"
import React from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { InspiredPortfolioExperience, type InspiredPortfolioTemplate } from "../src/components/site/inspired-portfolio-experience"

export function photoFixture(template: InspiredPortfolioTemplate, compact = false) {
  return <InspiredPortfolioExperience
    accentColor="#111" compact={compact} editing={false}
    heroContentVerticalAlignment="middle" heroEyebrow="" heroHeadline="Photographs"
    heroHeadlineScrollSlowdown={1} heroHeadlineScrollDuration={20} heroHeadlineStyle={{}}
    heroMediaSource="" heroSubhead="Selected work" introBody="" navItems={[]}
    onNavigate={() => {}} showFeaturedPortfolio showHero showHeroBody showHeroEyebrow showHeroHeadline
    siteName="PhotoView layout verification" template={template} textAlign="left"
    stories={[[1600, 900], [900, 1600], [2400, 600], [1000, 1000], [null, null]].map(([width, height], index) => ({
      cover: `/photo-${index}.svg`, href: `/portfolio-${index}`, id: String(index), imageCount: 1,
      name: `Portfolio ${index + 1}`, photos: [{ id: String(index), source: `/photo-${index}.svg`, title: `Photo ${index + 1}`, width, height }],
    }))}
  />
}

for (const template of ["swiss-sequence", "object-stage", "specimen-wall"] as const) {
  for (const compact of [false, true]) {
    test(`${template}: ${compact ? "mobile" : "desktop"} preserves natural photo dimensions without mats`, () => {
      const html = renderToStaticMarkup(photoFixture(template, compact))
      const images = html.match(/<img\b[^>]+>/g) ?? []
      assert.equal(images.length, 5)
      for (const image of images) {
        assert.match(image, /class="block h-auto w-full"/)
        assert.doesNotMatch(image, /position:absolute|object-cover/)
      }
      assert.match(images[0], /width="1600" height="900"/)
      assert.match(images[1], /width="900" height="1600"/)
      assert.match(images[2], /width="2400" height="600"/)
      assert.match(images[4], /width="1600" height="1200"/)
      assert.doesNotMatch(html, /bg-\[#efefeb\]|p-\[2%\]|p-\[6%\]|shadow-\[0_18px/)
      assert.match(html, /href="\/portfolio-0"/)
    })
  }
}
for (const template of ["quiet-sequence", "acclaim-portfolio"] as const) {
  test(`${template}: image stage uses the page background`, () => {
    const html = renderToStaticMarkup(photoFixture(template))
    assert.match(html, /bg-transparent/)
    assert.doesNotMatch(html, /bg-\[#fafafa\]/)
  })
}
