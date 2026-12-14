// Human editorial rewrites for the 16 pages identified by the December 2026
// quotability assessment. Replacements are intentionally narrow so unrelated
// article copy remains unchanged.
const articleQuotabilityCorrections: Record<string, ReadonlyArray<readonly [string, string]>> = {
  "best-camera-settings-for-outdoor-portrait-photography": [
    ["Practice this step on a short field sequence", "Test the proposed portrait camera settings on a short field sequence"],
    ["Document the starting condition before you record the successful setup", "Record the starting light, location, and exposure before documenting the successful portrait setup"],
  ],
  "best-online-portfolio-builders": [
    ["That figure is second-hand", "The reported 123% figure is second-hand"],
    ["The trade-off is scope. These platforms are built for any business", "General website builders trade specialization for scope because the platforms are built for any business"],
    ["That is fine if you want one tool for everything. It is slower if you update galleries every week.", "A general builder is useful when one tool must handle everything, but it is slower for photographers who update galleries every week."],
    ["If you already subscribe, it costs you nothing extra", "Creative Cloud subscribers pay no additional fee for Adobe Portfolio"],
    ["That is one forum opinion", "The Reddit comment is one forum opinion"],
    ["We see the same pattern with photographers who come to us. They have", "PhotoView customer conversations reveal the same pattern: many photographers have"],
    ["A general website builder asks you to rebuild your portfolio inside it. That is fine once.", "A general website builder asks photographers to rebuild the portfolio inside the builder. Rebuilding is manageable once."],
    ["So we design around one idea", "PhotoView follows one design principle"],
    ["That is why templates are included", "The publishing principle explains why templates are included"],
  ],
  "best-photo-video-portfolio-sites": [
    ["Who it fits:", "PhotoView fits"],
    ["Where it isn’t the answer: if", "PhotoView is not the best fit when"],
    ["Its templates are polished", "Squarespace templates are polished"],
    ["That is its strength:", "Format's photography-first design is its strength:"],
    ["It also offers client-facing features", "Format also offers client-facing features"],
    ["Here is the mistake we see photographers make.", "A common portfolio-platform mistake is choosing one large service to handle every job."],
    ["It works until volume grows.", "The all-in-one approach works until image and video volume grows."],
    ["That means your site needs", "Mobile viewing means a photography site needs"],
    ["Speed is the other half.", "Gallery speed is the other half of mobile presentation."],
    ["A good platform does this for you", "A good platform serves responsive images for each visitor"],
    ["We think the real cost of a portfolio isn’t the monthly fee. It’s the maintenance.", "PhotoView treats maintenance, rather than only the monthly fee, as the real cost of a portfolio."],
  ],
  "behance-alternatives-for-photographers": [
    ["That consolidation is worth factoring", "Platform consolidation is worth factoring"],
    ["That exposure can help", "Creative-community exposure can help"],
    ["but it also means your paid client work", "but the mixed audience also places paid client work"],
    ["they offer no built-in audience at all", "website builders offer no built-in audience at all"],
  ],
  "exhibit-alternatives": [
    ["If you answered “yes, I need that” to most of these, you want", "Photographers who need most of these capabilities want"],
    ["If you enjoy tinkering, WordPress rewards it.", "WordPress rewards photographers who enjoy tinkering."],
    ["It combines portfolio websites", "PhotoShelter combines portfolio websites"],
    ["They have a repetition problem. They finish a set, then rebuild it", "Many photographers have a repetition problem: finishing a set, then rebuilding the presentation"],
    ["We built PhotoView around the opposite idea.", "PhotoView is built around the opposite idea."],
  ],
  "how-to-track-and-approach-wildlife-safely-for-photography": [
    ["For this checkpoint, identify the land manager", "Before approaching wildlife, identify the land manager"],
    ["Practice this step on a short field sequence made without disturbing the location or subject", "Test the wildlife approach on a short field sequence without disturbing the location or subject"],
  ],
  "how-to-use-natural-light-for-portrait-photography": [
    ["Assign this action explicitly to the photographer or permitted production lead", "The photographer or permitted production lead should own this natural-light decision"],
    ["Practice this step on a short field sequence made without disturbing the location or subject", "Test the natural-light setup on a short field sequence without disturbing the location or subject"],
  ],
  "landscape-photo-color-grading-techniques": [
    ["Assign this action explicitly to the photographer or permitted production lead", "The landscape photographer or production lead should own this color-grading decision"],
  ],
  "photography-contact-page": [
    ["That combination alone answers", "A short form, clickable contact options, and an automated reply answer"],
    ["Everything below shows you", "This contact-page guide shows photographers"],
    ["that back and forth dramatically", "the inquiry back-and-forth dramatically"],
    ["let the desktop version inherit that clarity", "let the desktop version inherit the mobile layout's clarity"],
    ["testing that it actually fires", "testing that the autoresponder actually fires"],
    ["Definitions of this rule vary", "Definitions of the contact-page rule vary"],
  ],
  "prime-vs-zoom-lens-for-portrait-photographers": [
    ["Practice this step on a short field sequence made without disturbing the location or subject", "Test the prime and zoom options on a short portrait sequence without disturbing the location or subject"],
    ["Document the starting condition before you choose", "Record the portrait conditions before choosing"],
    ["Close the loop after you choose by scenario and document", "After choosing a portrait lens for the scenario, document"],
  ],
  "share-portfolio-to-instagram": [
    ["all of it reads better across five to ten swipeable frames", "a multi-image project reads better across five to ten swipeable frames"],
    ["Consistency here doesn’t mean", "Visual consistency does not mean"],
    ["that’s a signal to shoot more", "a profile-visit spike is a signal to shoot more"],
    ["That reply often becomes", "A substantive reply often becomes"],
    ["It’s other accounts reposting", "The larger risk comes from other accounts reposting"],
  ],
  "smart-folders-automatically-update-photo-portfolio-embeds": [
    ["The watcher runs on the computer", "The PhotoView desktop watcher runs on the computer"],
    ["Portfolio controls remain authoritative.", "PhotoView portfolio controls remain authoritative."],
  ],
  "watermark-on-portfolio": [
    ["That gives you far more protection", "Copyright registration, private links, and a subtle mark provide far more protection"],
    ["That matters for travel and fine art photographers", "Visible attribution matters for travel and fine art photographers"],
    ["So the honest question is not", "The practical watermark question is not"],
    ["It recommends registering", "The PPA recommends registering"],
    ["There is a second legal benefit.", "Copyright-management information creates a second legal consideration."],
    ["Its materials state", "The Copyright Office materials state"],
    ["if someone strips it and reuses your work", "if someone strips the credit and reuses your work"],
    ["What costs photographers the most time is not choosing a mark. It is rebuilding their presentation", "Choosing a mark is rarely the largest time cost. Rebuilding a presentation"],
  ],
  "weather-sealed-camera-bodies-for-outdoor-photographers": [
    ["Assign this action explicitly to the photographer or permitted production lead", "The photographer or permitted production lead should document the weather-sealed camera decision"],
    ["Treat this as the handoff checkpoint", "The weather-sealed camera decision ends with a handoff checkpoint"],
  ],
  "wedding-photography-portfolio-website": [
    ["That means an opening image strong enough to stop the scroll", "A wedding portfolio needs an opening image strong enough to stop the scroll"],
    ["Show that range deliberately", "Show difficult-lighting range deliberately"],
    ["Photoview was built around exactly this checklist. It publishes", "PhotoView was built around this publishing checklist. PhotoView publishes"],
    ["since it removes the export-upload-repeat cycle", "because Lightroom publishing removes the export-upload-repeat cycle"],
    ["If traffic itself is low", "If site traffic is low"],
    ["Check every gallery for this", "Check every gallery for awkward mobile crops"],
    ["Speed compounds all of this.", "Gallery speed compounds every presentation issue."],
    ["Where it gets murkier is with guests who appear prominently in candid shots.", "Guest portraits create a murkier question because candid photographs may prominently feature people outside the couple."],
    ["It’s smart practice", "A contract note is smart practice"],
  ],
  "wildlife-photo-culling-and-editing-workflow": [
    ["For this checkpoint, protect the originals", "Before wildlife culling begins, protect the originals"],
    ["Ask what would make this action wrong in the present setting", "Before editing wildlife photographs, identify what would make the planned correction wrong"],
    ["Before performing this step, say the plan aloud", "Before judging noise and sharpening, say the wildlife-editing plan aloud"],
    ["Assign this action explicitly to the photographer or permitted production lead", "The photographer or production lead should own the reproducible master and export recipe"],
  ],
}

function alternateApostropheVariant(value: string) {
  return value.includes("’") ? value.replaceAll("’", "'") : value.replaceAll("'", "’")
}

export const quotabilityAuditSlugs = Object.freeze(Object.keys(articleQuotabilityCorrections))

export function applyArticleQuotabilityCorrections(value: string, slug: string) {
  const corrections = articleQuotabilityCorrections[slug]
  if (!corrections) return value

  return corrections.reduce((result, [from, to]) => {
    const direct = result.replaceAll(from, to)
    return direct.replaceAll(alternateApostropheVariant(from), to)
  }, value)
}
