# SEO map next steps — 2026-12-15

## Finding ledger

| Finding | Classification | Repository action | Acceptance evidence |
|---|---|---|---|
| Two valuable guides redirect to shorter pages | Confirmed | Removed only the two redirects; restored their original article URLs and canonical content | Both slugs resolve through `getSeoArticle`; neither remains in `marketingArticleRedirects`; the mixed-media guide links to the video solution page |
| Pricing hides the card requirement in FAQ copy | Confirmed | Added the standard-trial payment-card disclosure directly beneath the pricing headline, before the primary CTA | Exact visible copy is covered by a regression test |
| Subscriber quotes are absent from crawlable marketing HTML | Partially confirmed | The two approved, permission-granted testimonials already existed, but were fetched only after hydration. Home and pricing now receive them during the server render | Both pages pass `initialTestimonials` into the testimonial component; the API and pages share one permission-filtered query |
| No real subscriber sites are promoted | Confirmed, consent-dependent | No site was published or promoted without explicit subscriber opt-in | Existing showcase feature remains disabled; this work does not infer consent from a public website alone |
| Sierra Club award is absent | Confirmed, evidence-dependent | No award claim added without its exact title, year, category, and verification source | Repository search found no supportable award record |
| P30 wedding page | Already existed, then improved | Kept the existing `/articles/wedding-photography-portfolio-website` canonical to avoid a competing URL; updated its audited title to `Wedding Photographer Portfolio Websites`; linked it from P31 | Existing production route returned `200`; regression test asserts the one canonical route and P31 link |
| P31 photographer-types page | Confirmed opportunity | Replaced the campaign-page re-export at `/for-photographers` with a substantive photographer-types hub at the same canonical URL | Page contains eight photographer types, workflow guidance, truthful product fit, internal links, CTA, metadata, and CollectionPage / ItemList structured data |
| External map dashboard reports 0 of 270 complete | External configuration | No repository mutation can mark third-party dashboard items complete | Requires the dashboard URL and authenticated access |

## Protected state

- No subscriber website, gallery, portfolio, media, billing, testimonial moderation, or consent record was changed.
- Only testimonials that are approved, featured, and explicitly permission-granted can appear publicly.
- No subscriber website is presented as a marketing example without a separate opt-in record.
- The remaining five intentional article redirects are unchanged.

## Automated verification

- 754 core tests passed.
- 9 React/TSX rendering tests passed.
- TypeScript passed with `npx tsc --noEmit`.
- Focused lint passed with zero warnings for every changed source and test file.
- Production build passed.
- `git diff --check` passed.

## Production verification

- Application commit: `a54354a` (`Restore SEO guides and add photographer intent pages`).
- Vercel production deployment: `dpl_7MA2HWBHZgZbwPiPMpNgt5at9eY3` reached `READY` after a 51-second build.
- `/articles/build-a-photography-portfolio-with-photos-and-video` returned its original article at the same URL and visibly linked to `/solutions/photography-portfolio-with-video`.
- `/articles/how-many-photos-should-be-in-a-photography-portfolio` returned its original article at the same URL instead of redirecting.
- `/pricing` visibly showed the payment-card and day-14 charge terms before the primary CTA and rendered both approved testimonials in the initial page.
- `/for-photographers` visibly rendered the new photographer-types hub, eight specialty routes, workflow guidance, pricing context, and the existing wedding-guide link.
- `/articles/wedding-photography-portfolio-website` visibly rendered the title and H1 `Wedding Photographer Portfolio Websites` at its existing canonical URL.
