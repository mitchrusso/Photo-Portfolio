// Original cleanup (2026-11-24) and client proofing refresh (2027-01-01).
// Match both provider copy and previously imported corrections.
// These replacements are deliberately narrow: unknown text and unknown slugs are unchanged.
const auditedArticleCopyCorrections: Record<string, ReadonlyArray<readonly [string, string]>> = {
  "best-photo-portfolio-templates": [
    ["PhotoView is built for presenting finished work. If your main need is a casual free sharing link, a simpler tool will do.", "PhotoView supports public portfolios and private client proofing. You can collect picks and optional notes on any plan. A simple sharing link may be enough for casual use."],
  ],
  "photography-website-cost": [
    ["If you only need to share finished work privately with a client, check whether private sharing is built into your portfolio plan before paying for a second tool.", "Before paying for another subscription, check what your plan covers. Every PhotoView plan includes photo proofing with client selections and optional private notes."],
  ],
  "getbokeh-alternatives": [
    ["The honest boundary: PhotoView is for presenting finished work. If your main need is a high-volume proofing and print-sales workflow for events, a dedicated delivery platform may sit closer to that job. If your need is a beautiful portfolio that stays current everywhere, that is the job we built it for.", "PhotoView lets you keep your public portfolio and client proofs in separate galleries. Enable selections for the assignment and use the dashboard to review each person’s picks. For event print sales, evaluate checkout and lab fulfillment separately."],
    ["Not always. PhotoView includes private sharing and multiple galleries, which covers client presentation of finished work. If you need proofing workflows with selection and print sales at high volume, a dedicated delivery service may be worth adding.", "PhotoView includes client photo proofing. Enable selections and optional private notes on the client portfolio. If you also sell prints, compare ordering and fulfillment options for your volume."],
    ["Built for finished work, not raw proofing", "Enable client picks and private notes per portfolio"],
  ],
  "best-photo-video-portfolio-sites": [
    ["Where it isn’t the answer:", "For client work,"],
    ["if you mainly need a store or full proofing workflow, a tool built for that sits better beside it.", "PhotoView supports photo selections and optional private notes. If you sell prints, check storefront and fulfillment options separately."],
  ],
  "best-mixed-media-portfolio-software": [
    ["Only if you sell galleries and take selections from clients. Squarespace and Adobe Portfolio don’t offer client proofing. PhotoView gives you private sharing for presenting work to clients and keeps your public portfolio in the same account.", "No. PhotoView includes photo proofing on every plan. Clients can select still photos and leave private notes when enabled. For time-coded feedback on video, check for a dedicated video review feature."],
    ["<td>Built for presenting finished work</td>", "<td>Client picks and notes apply to photos</td>"],
  ],
  "best-image-hosting-for-photographers": [
    ["Built around finished work, not a proofing-first workflow", "Enable selections and private notes on each client portfolio"],
    ["We also think photographers should be honest about what they need. If your business runs on proofing hundreds of images for clients to pick from, pair a dedicated delivery tool with a portfolio that shows only your best work. If your priority is a sharp, current, portfolio-first presence, that is the job we do.", "For a large assignment, try a representative gallery first. Enable selections and notes in PhotoView, ask two people to review the proofs, then check their choices separately in your dashboard. Keep the public portfolio focused on your strongest work."],
  ],
  "adobe-portfolio-alternatives": [
    ["A photography-first platform that publishes straight from Lightroom and shares finished work privately, without extra plugins.", "PhotoView lets you publish from Lightroom Classic and collect client selections and private notes in the same account."],
    [
      "Private galleries built for client proofing, not just public display",
      "Private galleries for sharing finished work, not just public display."
    ],
    [
      "If you shoot for a living, a photography-first platform that publishes straight from Lightroom and keeps client proofing private without any extra plugins might be the strongest Adobe Portfolio alternative for your workflow.",
      "PhotoView lets you publish from Lightroom Classic and collect client selections and private notes in the same account."
    ]
  ],
  "behance-alternatives-for-photographers": [
    ["A portfolio-first platform with private sharing and Lightroom publishing.", "PhotoView combines Lightroom Classic publishing with private galleries where clients can choose photographs and leave notes."],
    ["If you're tired of exporting from Lightroom and uploading by hand, PhotoView.io publishes from Lightroom and keeps your portfolio current. Proofing stays in a separate tool.", "Publish from Lightroom Classic to PhotoView, then enable client selections on the portfolio. Clients can mark their picks and leave private notes when you enable notes."],
    [
      "A portfolio-first platform with private proofing and Lightroom publishing is a better alternative to Behance for most working photographers, and PhotoView.io is built around exactly that combination.",
      "PhotoView combines Lightroom Classic publishing with private galleries where clients can choose photographs and leave notes."
    ],
    [
      "If you’re tired of exporting from Lightroom, uploading manually, and juggling a separate tool for client proofing, PhotoView.io puts all three in one dashboard so your portfolio stays current without the extra steps.",
      "Publish from Lightroom Classic to PhotoView, then enable client selections on the portfolio. Clients can mark their picks and leave private notes when you enable notes."
    ],
    [
      "PhotoView.io maps directly to the priorities most photographers already have: get the work published fast, keep client delivery secure, and stop rebuilding a website every time the portfolio changes.",
      "get the work published fast, share it privately, and stop rebuilding a website every time the portfolio changes."
    ]
  ],
  "best-online-photo-galleries": [
    ["Platforms like PhotoView and Pixieset offer private sharing; proofing tools and print sales come from dedicated platforms.", "PhotoView supports private galleries, client selections and optional notes. If you sell prints, compare storefront fees and lab fulfillment separately."],
    ["while PhotoView integrates private sharing and gallery delivery directly into a broader portfolio and website platform.", "while PhotoView combines client selections and optional private notes with portfolio publishing."],
    ["The Best Online Photo Galleries for Photographers approach depends on whether you want proofing built into a full website platform or as a standalone tool.", "Choose between a standalone proofing tool and a website builder with integrated photo proofing."],
    [
      "For photographers who deliver client work and sell prints, PhotoView is the strongest pick for portfolio-first presentation, live embeds, and Lightroom publishing, while ShootProof leads on zero-commission print sales and Pixieset wins on polished, bundled client galleries.",
      "For photographers who want to present finished work, PhotoView is the strongest pick for portfolio-first presentation, live embeds and Lightroom publishing. If you sell prints, add a print tool."
    ],
    [
      "PhotoView, because it treats your website and your client galleries as one connected system instead of two separate products bolted together.",
      "because it presents your finished work on one website and shares private galleries from the same dashboard."
    ],
    [
      "Platforms like PhotoView, ShootProof, and Pixieset offer the private sharing, proofing tools, and print commission structures that Shutterfly simply wasn’t designed for.",
      "PhotoView supports private galleries, client selections and optional notes. If you sell prints, compare storefront fees and lab fulfillment separately."
    ],
    [
      "PhotoView Tops Best Online Photo Galleries for Portfolio Photographers | PhotoView.io",
      "Online Gallery for Photographers: The Best Options"
    ]
  ],
  "best-photo-website-hosting": [
    ["private sharing links for people you choose, and live embeds so a gallery on your dashboard updates everywhere it is published.", ", private gallery links for client proofing, and live embeds that update when you change the published gallery."],
    ["PhotoView offers native Lightroom publishing and private sharing, making it ideal for photographers who want quick, seamless portfolio updates.", "PhotoView combines Lightroom Classic publishing with private galleries for client selections and notes."],
    ["PhotoView focuses specifically on portfolio presentation and private client delivery rather than storefront sales.", "PhotoView includes private galleries, photo selections and notes alongside portfolio publishing. Check print sales features separately."],
    [
      ", Smart Folders for automatic organization, private sharing links for client review, and live embeds so a gallery on your dashboard updates everywhere it’s published, including on an existing website.",
      ", private gallery links for client proofing, and live embeds that update when you change the published gallery."
    ],
    [
      "PhotoView offers native Lightroom publishing and private client delivery, making it ideal for photographers who prioritize quick, seamless portfolio updates.",
      "PhotoView combines Lightroom Classic publishing with private galleries for client selections and notes."
    ]
  ],
  "best-photography-website-builders": [
    [
      "For high-volume shooters, PhotoView’s integrated systems cut administrative work by linking editing, gallery delivery, and sales into one streamlined dashboard.",
      "PhotoView's integrated systems cut administrative work by linking Lightroom publishing, private sharing and live embeds in one dashboard."
    ],
    [
      "Find portfolio first photography website builders that publish from Lightroom, include private client galleries, and slash delivery time so you can shoot...",
      "publish from Lightroom, include private galleries, and cut the time from edit to published page."
    ]
  ],
  "best-private-photo-sharing": [
    ["pairing private galleries with Lightroom publishing and branded embeds.", "PhotoView pairs private client proofing with Lightroom Classic publishing and branded embeds."],
    [
      "PhotoView.io is one example of this category, pairing private client galleries with Lightroom publishing and branded embeds.",
      "pairing private galleries with Lightroom publishing and branded embeds."
    ]
  ],
  "best-mobile-portfolio-sites": [
    ["Workflow features like Lightroom publishing and private galleries that general builders rarely include.", "PhotoView includes Lightroom Classic publishing and private galleries for client proofing."],
    [
      "Photography-specific platforms, PhotoView.io among them, narrow the choice to templates already designed around image-heavy, mobile-first presentation, plus workflow features like Lightroom publishing and private client galleries that general builders rarely include.",
      "workflow features like Lightroom publishing and private galleries that general builders rarely include."
    ]
  ],
  "cargo-alternatives": [
    [
      "best for photographers who publish directly from Lightroom and need private client galleries; standout features are live website embeds and multiple gallery types.",
      "best for photographers who publish directly from Lightroom and want private galleries; standout features are live website embeds and multiple gallery types."
    ]
  ],
  "picdrop-alternatives": [
    ["PhotoView.io offers a combined solution for portfolio publishing and private sharing, with Lightroom integration. It is not a delivery or print-sales tool.", "PhotoView.io combines Lightroom Classic publishing with private client proofing. Photographers who sell prints should also compare storefront and fulfillment options."],
    [
      "PhotoView.io offers a combined solution for portfolio publishing and secure client delivery, with Lightroom integration, but is less suited for high-volume event guest delivery or print sales.",
      "PhotoView.io combines Lightroom Classic publishing with private client proofing. Photographers who sell prints should also compare storefront and fulfillment options."
    ]
  ],
  "pixieset-alternatives": [
    ["Photographers who need both often run a CRM alongside PhotoView for the portfolio and a separate tool for client delivery.", "Photographers can use a CRM for contracts and scheduling, then collect client selections and private notes in PhotoView."],
    [
      "Photographers who need both often run HoneyBook for CRM alongside a gallery tool like PhotoView, ShootProof, or CloudSpot for delivery.",
      "Photographers can use a CRM for contracts and scheduling, then collect client selections and private notes in PhotoView."
    ]
  ],
  "portfoliobox-alternatives": [
    ["keep private galleries for sharing finished work alongside public portfolio pages.", "You can keep a private proofing gallery alongside your public portfolio and see each client’s picks in the dashboard."],
    [
      "It publishes directly from Lightroom, syncs Smart Folders so new edits appear without a manual re-upload, and lets you keep private galleries for client proofing alongside public portfolio pages.",
      "You can keep a private proofing gallery alongside your public portfolio and see each client’s picks in the dashboard."
    ]
  ],
  "squarespace-alternatives-for-photographers": [
    ["focusing on photo galleries, Lightroom publishing, and starter pricing.", "Compare Squarespace alternatives for photographers by client proofing, Lightroom publishing, gallery design and starting price."],
    ["Focusing on photo galleries, Lightroom publishing, and starter pricing.", "Compare Squarespace alternatives for photographers by client proofing, Lightroom publishing, gallery design and starting price."],
    ["If your workflow includes client proofing, print sales or frequent gallery delivery, keep a dedicated tool for those jobs; PhotoView presents the finished work.", "PhotoView includes client photo proofing on every plan. Clients can select photographs and leave private notes. For print orders, evaluate storefront and lab options separately."],
    ["PhotoView.io offers native Lightroom publishing, private galleries and live embeds from a single dashboard, starting at $3.99 per month.", "PhotoView.io includes Lightroom Classic publishing, private galleries, client proofing and live embeds from $3.99 per month."],
    [
      "Compare 17 Squarespace alternatives chosen for photographers, focusing on built-in client galleries, proofing, Lightroom publishing, and starter pricing.",
      "Compare Squarespace alternatives for photographers by client proofing, Lightroom publishing, gallery design and starting price."
    ],
    [
      "If your workflow includes client proofing, print sales, or frequent gallery delivery, a dedicated platform like PhotoView.io removes the need to manage separate tools for each function.",
      "PhotoView includes client photo proofing on every plan. Clients can select photographs and leave private notes. For print orders, evaluate storefront and lab options separately."
    ],
    [
      "PhotoView.io offers native Lightroom publishing, private galleries, proofing, and live embeds from a single dashboard, starting at $3.99 per month.",
      "PhotoView.io includes Lightroom Classic publishing, private galleries, client proofing and live embeds from $3.99 per month."
    ]
  ],
  "smugmug-alternatives": [
    ["who need Lightroom publishing, private sharing and portfolio-first templates in one dashboard.", "PhotoView combines Lightroom Classic publishing, private client proofing and portfolio templates in one dashboard."],
    ["Who need Lightroom publishing, private sharing and portfolio-first templates in one dashboard.", "PhotoView combines Lightroom Classic publishing, private client proofing and portfolio templates in one dashboard."],
    ["with private sharing controls built in rather than bolted on.", "lets clients select photographs and leave private notes in a shared portfolio."],
    [
      "If you want one answer: PhotoView is the strongest SmugMug alternative for photographers who need Lightroom publishing, private client galleries, and portfolio-first templates in one dashboard.",
      "PhotoView combines Lightroom Classic publishing, private client proofing and portfolio templates in one dashboard."
    ],
    [
      "fits you if you shoot in Lightroom and want your finished images to publish straight to a branded portfolio, with private sharing controls for client delivery baked in rather than bolted on.",
      "lets clients select photographs and leave private notes in a shared portfolio."
    ]
  ],
  "wix-alternatives-for-photographers": [
    ["pick by what you need most: Lightroom live publishing, live embeds, or a separate tool for proofing and print fulfillment.", "Compare Wix alternatives for photographers by Lightroom publishing, client proofing and print fulfillment. PhotoView includes proofing on every plan."],
    ["Pick by what you need most: Lightroom live publishing, live embeds, or a separate tool for proofing and print fulfillment.", "Compare Wix alternatives for photographers by Lightroom publishing, client proofing and print fulfillment. PhotoView includes proofing on every plan."],
    ["pairs a design-first portfolio like PhotoView with a dedicated delivery tool like Pixieset, which reflects how most working photographers actually operate once their business includes both marketing and client sessions.", "can pair PhotoView with a storefront for print orders. You can already collect client choices and notes in PhotoView."],
    [
      "Compare Wix alternatives for photographers and pick by what earns money: Lightroom live publishing, proofing, or print fulfillment.",
      "Compare Wix alternatives for photographers by Lightroom publishing, client proofing and print fulfillment. PhotoView includes proofing on every plan."
    ]
  ],
  "wordpress-alternatives-for-photographers": [
    ["bundles galleries, Lightroom publishing and fast image display into one dashboard.", "PhotoView brings Lightroom Classic publishing, private galleries and client selections into one dashboard."],
    ["Bundles galleries, Lightroom publishing and fast image display into one dashboard.", "PhotoView brings Lightroom Classic publishing, private galleries and client selections into one dashboard."],
    ["offers faster load times, private sharing, and seamless Lightroom integration.", "PhotoView lets clients choose photographs and leave notes without a WordPress proofing plugin."],
    [
      "For most photographers, the fastest path off WordPress is a portfolio-first platform like PhotoView that bundles galleries, proofing, and fast image delivery into one dashboard.",
      "PhotoView brings Lightroom Classic publishing, private galleries and client selections into one dashboard."
    ],
    [
      "Moving to a photography-first platform like PhotoView offers faster load times, built-in proofing, and seamless Lightroom integration, reducing setup complexity.",
      "PhotoView lets clients choose photographs and leave notes without a WordPress proofing plugin."
    ]
  ],
  "zenfolio-alternatives": [
    [
      "PhotoView removes the export-and-reupload cycle that eats hours out of every delivery week, publishing directly from Lightroom instead of forcing you through a separate upload step every time.",
      "PhotoView removes the export-and-reupload cycle that eats hours out of every update, publishing directly from Lightroom."
    ]
  ],
  "secure-cloud-storage-for-photographers": [
    [
      "Platforms like PhotoView combine that structure with Lightroom publishing and private client galleries so storage and delivery stay in one dashboard.",
      "Platforms like PhotoView combine that structure with Lightroom publishing and private galleries so your finished work stays in one dashboard."
    ]
  ],
  "weebly-alternatives-for-photographers": [
    ["PhotoView’s private sharing and SmugMug’s client-proofing tools both address this need, though they take different approaches to delivery.", "PhotoView includes private galleries, client selections and optional notes. If you take print orders, compare checkout and fulfillment separately."],
    [
      "Compare Weebly alternatives for photographers that prioritize Lightroom publishing, mobile image quality, and private client galleries to find the right...",
      "prioritize Lightroom publishing, mobile image quality and private galleries."
    ]
  ],
  "share-photography-portfolio": [
    [
      "Workflow first plan for photographers: publish from Lightroom, embed live galleries, and deliver private client proofs that are mobile ready.",
      "publish from Lightroom, embed live galleries, and share private galleries that are mobile ready."
    ]
  ],
  "protect-photos-online": [
    ["Picture a wedding preview: you publish the gallery through PhotoView and set a password for the couple. Final delivery happens in a separate tool.", "Picture a wedding preview. Set a password for the couple’s PhotoView gallery and enable client selections. Keep a separate backup of the originals and plan for"],
    ["at the same time. Nothing gets duplicated across five different tools.", "so you can match each selection to the original file."],
    [
      "Picture a wedding delivery: you publish the gallery through PhotoView, set a password for the couple, and keep your RAW files backed up in your",
      "Picture a wedding preview. Set a password for the couple’s PhotoView gallery and enable client selections. Keep a separate backup of the originals and plan for"
    ]
  ]
}

function alternateApostropheVariant(value: string) {
  return value.includes("’") ? value.replaceAll("’", "'") : value.replaceAll("'", "’")
}

export function applyAuditedArticleCopyCorrections(value: string | null, slug: string) {
  if (!value) return value
  if (!Object.hasOwn(auditedArticleCopyCorrections, slug)) return value
  const corrections = auditedArticleCopyCorrections[slug]

  return corrections.reduce((result, [from, to]) => {
    const direct = result.replaceAll(from, to)
    return direct.replaceAll(alternateApostropheVariant(from), to)
  }, value)
}


// Keep previously synced FAQ answers consistent with the public article.
// Leave question names, links and unrelated structured data untouched.
export function correctArticleFaq(faq: Record<string, unknown> | null, slug: string) {
  if (faq?.["@type"] !== "FAQPage" || !Array.isArray(faq.mainEntity) ||
      !Object.hasOwn(auditedArticleCopyCorrections, slug)) return faq
  const mainEntity = faq.mainEntity.map(question => {
    const answer = question?.acceptedAnswer
    if (typeof answer?.text !== "string") return question
    const text = applyAuditedArticleCopyCorrections(answer.text, slug)
    return { ...question, acceptedAnswer: { ...answer, text } }
  })
  return { ...faq, mainEntity }
}
