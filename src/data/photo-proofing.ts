import type { SeoArticle } from "./articles.ts"

export const proofingGuide: SeoArticle = {
  slug: "photo-proofing",
  title: "Photo Proofing for Photographers in Six Steps",
  description: "Learn how to send private photo proofs, collect client selections and retouching notes, and confirm the final files with a sample client email.",
  audience: "Portrait, event and commercial photographers",
  readTime: "5 min read",
  publishedAt: "2027-01-01T14:00:00Z",
  keywords: ["photo proofing", "online photo proofing", "client selections", "private gallery"],
  sections: [
    {
      heading: "1. Which decision should the client make?",
      body: [
        "A portrait client picks frame 18 because she likes her expression. Her colleague picks frame 23 because it fits the company website. Both choices make sense. Before you retouch either photograph, find out whether the client needs a square headshot, a wide banner or both.",
        "Start with a short brief. A useful example is “Choose three portraits for the staff directory and one horizontal image for the About page. The directory crops every portrait to a circle. Leave room around the head.” A client can judge the photographs against those requirements without guessing what the designer needs.",
        "Name one person to resolve disagreements. For a company shoot, each employee might choose a headshot while the art director chooses the banner. Record who gets the last word on each deliverable. Agree on the number of finished images, the selection deadline and how you will handle extra requests.",
      ],
    },
    {
      heading: "2. What belongs in a proof gallery?",
      body: [
        "Remove missed focus, accidental frames, blinks and near duplicates. Keep two similar expressions when the difference matters to the person in the photograph. For example, a formal portrait and a relaxed smile might serve different parts of a website even if the lighting and framing match.",
        "Give every proof a stable identifier before sharing. If a client asks for the third picture in the second row, a different screen width can point you to the wrong frame. A filename such as Morgan-018 stays useful when you change the gallery order. Keep a matching record in your editing catalog.",
        "Apply enough exposure and color correction to make the choices fair. If one frame looks noticeably brighter, the client may choose it for a reason you could fix in seconds. Save detailed retouching for the chosen images. Tell the client which edits are still to come, especially when a distracting background detail appears in every frame.",
      ],
    },
    {
      heading: "3. Test the private link as a client",
      body: [
        "In PhotoView, create a portfolio for the assignment, enable client proofing and selections, and turn on notes if you want feedback on individual pictures. Save the portfolio. Set the access controls separately. Enabling selections alone does not make a portfolio private.",
        "Try the full portfolio link in a signed-out browser on a phone. If you set a password, try an incorrect one first. Then enter the correct password and check the gallery title, the first and last images, and any available download controls. Follow the navigation to see where a client can go next.",
        "For a rehearsal, use a separate sample portfolio with photographs you have permission to share. Select one frame, leave a note and submit the review. Open the photographer dashboard and find that exact choice and comment. Keep test reviews out of the actual assignment so nobody mistakes your rehearsal for a client decision.",
      ],
    },
    {
      heading: "4. Send instructions the client can use",
      body: [
        "Here is a sample message for the four-image assignment. Replace the deadline, counts and link before sending.",
        "“Hi Morgan, your proofs are ready at [portfolio link]. Please choose three headshots and one wide banner by Thursday at 4 p.m. Eastern. Open Review and select photos, enter your name and use the same browser and device throughout. Mark the wide image with a note saying ‘banner’ so I can prepare the right crop.",
        "“Please save any notes before you submit. A note like ‘remove the loose thread on my left shoulder’ helps me find the exact change. The proofs show basic color and exposure. I’ll finish the retouching after you choose. If you change your mind after submitting, email me the two filenames you want to swap.”",
        "PhotoView remembers a review in the browser. Switching from a phone to a laptop starts a separate review. If a reviewer has already used both devices, ask which set of choices to follow before you begin editing.",
      ],
    },
    {
      heading: "5. Reconcile the submitted choices",
      body: [
        "Open the completed reviews in the dashboard and check each reviewer separately. Filter for selected photographs, then look at photographs with notes. Someone may have left a useful crop instruction on a frame they ultimately passed over. An untouched photograph remains unreviewed, so avoid counting it as a rejection.",
        "Suppose Morgan picks 018, 023 and 031 for headshots and 042 for the banner. The designer wants 023 in the banner too. Send a specific question. “Should I prepare 023 in both shapes and drop 042, or keep 042 as the banner?” Include the effect on the agreed number of files.",
        "Record the answer alongside the filenames. PhotoView accepts a self-entered reviewer name. A submitted selection records a preference. Confirm any extra charges, usage permissions and formal sign-off through your usual client agreement.",
      ],
    },
    {
      heading: "6. Check the final crops before delivery",
      body: [
        "Export the chosen frames with their original identifiers and a useful suffix, such as Morgan-023-directory and Morgan-042-banner. Preview the headshots inside a circle and place the banner behind sample headline text. A technically good portrait can still lose an ear or put a line of type across a face.",
        "Send the finished files with a short list matching each filename to its use. Ask the designated reviewer to confirm that all four images open and the crops fit their intended placements. If a correction is needed, label the replacement clearly and tell the client which earlier file it replaces.",
        "Keep the final list, the approved changes and a separate backup of the delivered files. When the agreed review period ends, check the proof link again and close access as promised. A future request for a different crop is much easier to handle when you can trace a delivered file back to its original frame.",
      ],
    },
  ],
}
