import assert from "node:assert/strict"
import test from "node:test"
import { applyAuditedArticleCopyCorrections as fix, correctArticleFaq } from "../src/data/article-copy-corrections.ts"
import { getPublicArticleSearchCopy } from "../src/data/public-marketing-copy-corrections.ts"

test("proofing correction works for both prior and new imports, only on the intended article", () => {
  const slug = "squarespace-alternatives-for-photographers"
  const old = "If your workflow includes client proofing, print sales or frequent gallery delivery, keep a dedicated tool for those jobs; PhotoView presents the finished work."
  const incoming = "If your workflow includes client proofing, print sales, or frequent gallery delivery, a dedicated platform like PhotoView.io removes the need to manage separate tools for each function."
  const corrected = fix(old, slug)
  assert.ok(corrected && corrected.includes("photo proofing on every plan"))
  assert.match(corrected, /print orders/)
  assert.equal(fix(incoming, slug), corrected)
  assert.equal(fix(corrected, slug), corrected)
  for (const other of ["other", "constructor", "__proto__"]) assert.equal(fix(old, other), old)
  const faq = { "@type": "FAQPage", mainEntity: [{ name: "What is included?", acceptedAnswer: { text: incoming } }] }
  assert.deepEqual(correctArticleFaq(faq, slug), { "@type": "FAQPage", mainEntity: [{ name: "What is included?", acceptedAnswer: { text: corrected } }] })
  assert.equal(faq.mainEntity[0].acceptedAnswer.text, incoming)
  assert.equal(correctArticleFaq(null, slug), null)
})

test("search copy separates proofing from print fulfillment", () => {
  const intro = getPublicArticleSearchCopy("best-image-hosting-for-photographers")?.intro || ""
  assert.match(intro, /client picks and notes on every plan/)
  assert.doesNotMatch(intro, /need proofing, print sales or backup/)
  const result = fix("Pick by what you need most: Lightroom live publishing, live embeds, or a separate tool for proofing and print fulfillment.", "wix-alternatives-for-photographers")
  assert.match(result || "", /includes proofing on every plan/)
})

test("legacy mobile gallery copy is corrected before sentence capitalization", () => {
  const legacy = "workflow features like Lightroom publishing and private galleries that general builders rarely include."
  for (const text of [legacy, "W" + legacy.slice(1)]) {
    assert.match(fix(text, "best-mobile-portfolio-sites") || "", /private galleries for client proofing/)
  }
})
