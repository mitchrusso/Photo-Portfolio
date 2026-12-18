import assert from "node:assert/strict"
import test from "node:test"

import { rankAiHelpRecipes } from "../src/lib/ai-help-recipes.ts"
import { canAdvanceSupportStatus, classifySupportMessage, isBenignClosingReply, isCurrentSupportResponse, isDirectSupportQuestion, newestSupportReplyText, supportIntakeType, supportReplyTransition } from "../src/lib/support-case-state.ts"

test("support delivery reconciliation never regresses a completed case", () => {
  assert.equal(canAdvanceSupportStatus("ANSWERED", "RECEIVED"), false)
  assert.equal(canAdvanceSupportStatus("FIXED", "ANSWERED"), false)
  assert.equal(canAdvanceSupportStatus("CLOSED", "FIXED"), false)
  assert.equal(canAdvanceSupportStatus("RECEIVED", "ANSWERED"), true)
  assert.equal(canAdvanceSupportStatus("ANSWERED", "FIXED"), true)
})

test("support delivery reconciliation only applies to the currently accepted response", () => {
  const acceptedAt = new Date("2026-11-05T19:10:21.209Z")
  assert.equal(isCurrentSupportResponse(acceptedAt, new Date("2026-11-05T19:10:21.209Z")), true)
  assert.equal(isCurrentSupportResponse(acceptedAt, new Date("2026-11-05T18:55:21.443Z")), false)
  assert.equal(isCurrentSupportResponse(null, new Date("2026-11-05T18:55:21.443Z")), false)
})

test("brief positive confirmations close resolved threads without reopening them", () => {
  assert.equal(isBenignClosingReply("Thank you, everything looks good now."), true)
  assert.equal(isBenignClosingReply("Thank you!"), true)
  assert.equal(isBenignClosingReply("Ok, thank you for the quick response. I will do that. Best, Francesco"), true)
  assert.equal(isBenignClosingReply("Thanks, it is working now.\n\nOn Tuesday Support wrote:\n> previous reply"), true)
  assert.equal(isBenignClosingReply("Thanks for the quick response. I love how fast you fix bugs and add features.Marv Vikla\n    On Sunday, November 8, 2026 at 07:45:23 PM CST, PhotoView.io Support <support@photoview.io> wrote:\n> previous reply"), true)
  assert.equal(isBenignClosingReply([
    "Adobe Bridge Metadata - Description/Caption Capture",
    "Dear Photoview Support Team,",
    "I've got to say, I'm truly impressed! Thank you so much for implementing this enhancement, not to mention the astounding turn-around time!",
    "I feel sure it will enhance automation and use of the Photoview Adobe Bridge interface. I hope others will take full advantage of it often.",
    "Honestly, I have not yet tested the update, but I will shortly. I expect nothing less than perfection from the team at Photoview.",
  ].join("\n")), true)
  assert.equal(isBenignClosingReply([
    "FOLLOWUP - Adobe Bridge Metadata - Description/Caption Capture",
    "All images uploaded without issue; they appear vivid, and the viewing response is quick and sharp.",
    "All portfolio caption text was correctly parsed and assigned to the correct image.",
    "In summary, it all works flawlessly.",
    "Thank you so much for your attention to detail. Quality work for sure!",
  ].join("\n")), true)
  assert.equal(isBenignClosingReply([
    "Thanks so much for the notice. I’m glad you were interested and did the programming.",
    "You may have noticed I’ve been quiet (!) lately, traveling now in Europe.",
    "I did put up additional galleries before I left and will return to flesh them out.",
    "Best regards, Wayne",
  ].join("\n")), true)
  assert.equal(isBenignClosingReply("Thank you. I have not yet tested the update, but it still looks broken."), false)
  assert.equal(isBenignClosingReply("Thank you, but it still does not work."), false)
  assert.equal(isBenignClosingReply("Thanks. Can you also help with billing?"), false)
})

test("subscriber bug replies re-enter repair and navigation questions stay questions", () => {
  assert.equal(classifySupportMessage("Re: Domain setup", 'Cannot find "Address" in the top toolbar.'), "question")
  assert.equal(classifySupportMessage("Re: Fixed", "The Home link still returns a 404."), "bug")
  const now = new Date("2026-10-31T20:22:52.000Z")
  const transition = supportReplyTransition(
    { message: "The Home link returned 404.", type: "bug" },
    { body: "The Home link still returns a 404.", subject: "Re: Fixed" },
    now,
  )
  assert.equal(transition.status, "PENDING_REPAIR")
  assert.equal(transition.lifecycleState, "QUEUED")
  assert.equal(transition.leaseId, null)
  assert.equal(transition.fixedAt, null)
  assert.equal(transition.nextAttemptAt, now)
  assert.match(transition.message, /Latest subscriber follow-up:/)
})

test("quoted feature-request language cannot hide a new subscriber bug", () => {
  const body = [
    "After entering the correct password, the portfolio opens but every image is broken.",
    "",
    "> Am 10.11.2026 schrieb PhotoView.io Support:",
    "> I have recorded native Gain Map rendering as a feature request.",
  ].join("\n")

  assert.equal(classifySupportMessage("Re: Your portfolio display controls are ready", body), "bug")
  assert.equal(supportReplyTransition(
    { message: "Previous portfolio request", type: "improvement" },
    { body, subject: "Re: Your portfolio display controls are ready" },
  ).status, "PENDING_REPAIR")
})

test("Gary's caption follow-up is treated as a reopened bug, not general feedback", () => {
  const body = "photo display text does not show up must be buried in there somewhere\nIs the template i am using the photos showing too big the problem\nalthough on mobile had some captions showing now not something is not working right"
  assert.equal(classifySupportMessage("Re: Photo display text", body), "bug")
  const transition = supportReplyTransition(
    { message: "Photo captions were not visible.", type: "bug" },
    { body, subject: "Re: Photo display text" },
    new Date("2026-11-04T16:26:00.000Z"),
  )
  assert.equal(transition.lifecycleState, "QUEUED")
  assert.equal(transition.status, "PENDING_REPAIR")
  assert.match(transition.message ?? "", /photo display text does not show up/)
})

test("Gary's second caption follow-up reopens the repair when most portfolios show nothing", () => {
  const body = "Hello ok well the first portfolio is fine looks good the rest of them\nsame old nothing showing\nexcept old information from other websites which I have turned off"
  assert.equal(classifySupportMessage("Re: Photo captions are now working on your website", body), "bug")
  const transition = supportReplyTransition(
    { message: "Photo captions were repaired in the first portfolio.", type: "bug" },
    { body, subject: "Re: Photo captions are now working on your website" },
    new Date("2026-11-04T23:34:37.000Z"),
  )
  assert.equal(transition.lifecycleState, "QUEUED")
  assert.equal(transition.status, "PENDING_REPAIR")
  assert.match(transition.message ?? "", /same old nothing showing/)
})

test("polite requests for a new optional control are feature suggestions", () => {
  assert.equal(classifySupportMessage(
    "Sectional highlight feedback",
    "Would it be possible to place a toggle somewhere that would turn the highlighting off and on as desired?",
  ), "improvement")
})

test("an explicit bug selection cannot send a resolved usability suggestion into repair", () => {
  const body = [
    "Captions are showing after I selected Caption in Settings > Portfolio > Photo display text.",
    "A larger warning with additional guidance would help folks find that setting.",
  ].join(" ")

  assert.equal(classifySupportMessage("Caption guidance", body), "improvement")
  assert.equal(supportIntakeType("bug", "Caption guidance", body), "improvement")
  assert.equal(supportIntakeType("bug", "Photo display text", "Captions are still not showing."), "bug")
  assert.equal(supportIntakeType("bug", "Photo display text", "Captions are still not showing, but additional guidance would help users."), "bug")
})

test("newest support reply excludes quoted email history", () => {
  const body = [
    "PhotoView works very differently from Flickr and SmugMug. How do libraries, portfolios, and galleries fit together?",
    "",
    "On Nov 11, 2026, PhotoView.io Support wrote:",
    "> Your account and billing information appears below.",
    "> Please reply if you need more help.",
  ].join("\n")

  assert.equal(
    newestSupportReplyText(body),
    "PhotoView works very differently from Flickr and SmugMug. How do libraries, portfolios, and galleries fit together?",
  )
})

test("German Apple Mail replies exclude quoted support history before automatic-answer matching", () => {
  const body = [
    "Hallo liebes Support Team,",
    "werden alle Formate vor der Veröffentlichung noch dekodiert oder neu kodiert?",
    "Wenn ja, in welches Format wird gewandelt?",
    "",
    "Am 11.12.2026 um 00:23 schrieb PhotoView.io Support <support@photoview.io>:",
    "Here is how to contact support:",
    "Select Bug/Feature Request in the lower-left corner.",
  ].join("\n")

  const newestReply = newestSupportReplyText(body)
  assert.equal(newestReply, [
    "Hallo liebes Support Team,",
    "werden alle Formate vor der Veröffentlichung noch dekodiert oder neu kodiert?",
    "Wenn ja, in welches Format wird gewandelt?",
  ].join("\n"))
  assert.ok((rankAiHelpRecipes(newestReply)[0]?.score ?? 0) < 100)
  assert.equal(newestSupportReplyText("Neue Frage\n\nVon: PhotoView.io Support\nAlte Antwort"), "Neue Frage")
  assert.equal(newestSupportReplyText("Neue Frage\n\n-----Ursprüngliche Nachricht-----\nAlte Antwort"), "Neue Frage")
})

test("verified help recipes only answer direct subscriber questions", () => {
  assert.equal(isDirectSupportQuestion("How do I publish selected photos from Adobe Bridge?"), true)
  assert.equal(isDirectSupportQuestion("I need to know how I assign several hundred images at once."), true)
  assert.equal(isDirectSupportQuestion("The import is not working after I select Publish."), true)
  assert.equal(isDirectSupportQuestion([
    "Thank you for formatting the guide and getting the tutorial page put together so quickly.",
    "I will review the live article and follow up with any notes.",
    "Both .atn files were recorded from scratch by me and contain no Adobe code or proprietary assets.",
    "If PhotoView prefers not to host the package, I can place it on a public Google Drive link.",
  ].join("\n")), false)
})
