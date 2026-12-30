import { featureHelpGuides } from "./feature-help-guides.ts"

import type { WebsiteSectionOrderKey } from "./website-builder-rules"

export type WebsiteControlTarget = "body" | "content" | "headline" | "media" | "section" | "visibility"
export type SettingsWalkthroughTab = "setup" | "account" | "websites" | "design" | "sharing" | "scheduler" | "gallery" | "imports" | "mobile" | "archive" | "storage"
export type FeatureHelpTourGoal = "archive-upload" | "archive-desktop" | "archive-recovery" | "proofing-setup" | "mobile-companion-viewing" | "template-review"
export type WebsiteWalkthroughGoal = FeatureHelpTourGoal | "about-contact" | "accordion-story" | "custom-domain" | "embed" | "first-site" | "gear" | "homepage" | "lead-capture" | "library-details" | "portfolio" | "publish" | "settings-overview" | "social-campaign" | "start-here" | "whats-new"
export type WebsiteWalkthroughDestination =
  | { control: WebsiteControlTarget; kind: "section"; sectionKey: WebsiteSectionOrderKey }
  | { kind: "panel"; panel: "library" | "photos" | "website" }
  | { kind: "tool"; tool: "pages" | "style" }
  | { kind: "story-accordion" }
  | { kind: "email-signup" }
  | { kind: "address" }
  | { kind: "preview" }
  | { kind: "scheduler" }
  | { kind: "settings"; tab: SettingsWalkthroughTab }

export type WebsiteWalkthroughStep = {
  description: string
  destination: WebsiteWalkthroughDestination
  id: string
  title: string
}

export type WebsiteWalkthrough = {
  goal: WebsiteWalkthroughGoal
  intro: string
  steps: WebsiteWalkthroughStep[]
  title: string
}

export const featureHelpTourGoals: FeatureHelpTourGoal[] = ["archive-upload", "archive-desktop", "archive-recovery", "proofing-setup", "mobile-companion-viewing", "template-review"]
const featureHelpTourOptions = featureHelpTourGoals.map((goal) => {
  const guide = featureHelpGuides.find((item) => item.id === goal)!
  return { goal, label: guide.title, note: guide.summary }
})

export const websiteWalkthroughGoalOptions: Array<{ goal: WebsiteWalkthroughGoal; label: string; note: string }> = [
  ...featureHelpTourOptions,
  { goal: "start-here", label: "Start Here: Tour PhotoView.io", note: "The complete recommended path from first upload to sharing" },
  { goal: "whats-new", label: "Tour the newest features", note: "Archive, desktop backup, client proofing, mobile viewing, templates, and website tools" },
  { goal: "first-site", label: "Build my first website", note: "A complete guided setup from hero to Preview" },
  { goal: "homepage", label: "Improve my homepage", note: "Clarify the opening message, image, and design" },
  { goal: "lead-capture", label: "Add a lead capture form", note: "Connect an existing email signup form to any website template" },
  { goal: "accordion-story", label: "Create an Accordion story", note: "Build an interactive chapter-by-chapter story for any template" },
  { goal: "portfolio", label: "Show my photography", note: "Choose portfolios and how visitors browse them" },
  { goal: "about-contact", label: "Tell my story", note: "Create About and Contact sections visitors trust" },
  { goal: "gear", label: "Add my equipment", note: "Build camera, lens, and accessory recommendations" },
  { goal: "custom-domain", label: "Connect my custom domain", note: "Use automatic or guided DNS setup and verify the connection" },
  { goal: "embed", label: "Embed work on another website", note: "Generate saved embeds for outside pages or placements" },
  { goal: "social-campaign", label: "Run a social campaign", note: "Design, connect, schedule, review, and publish" },
  { goal: "publish", label: "Get ready to publish", note: "Review navigation, address, and final Preview" },
]

export const settingsWalkthroughGoalOptions: Array<{ goal: WebsiteWalkthroughGoal; label: string; note: string }> = [
  ...featureHelpTourOptions,
  { goal: "start-here", label: "Start Here: Tour PhotoView.io", note: "The complete recommended path from first upload to sharing" },
  { goal: "whats-new", label: "Tour the newest features", note: "See every major addition in the current release" },
  { goal: "settings-overview", label: "Tour every Settings page", note: "Eleven short stops covering Social Settings through Storage" },
  { goal: "embed", label: "Embed work on another website", note: "Choose public work, save embed tabs, and copy the code" },
]

export const dashboardWalkthroughGoalOptions: Array<{ goal: WebsiteWalkthroughGoal; label: string; note: string }> = [
  ...featureHelpTourOptions,
  { goal: "start-here", label: "Start Here: Tour PhotoView.io", note: "The complete recommended path from first upload to sharing" },
  { goal: "whats-new", label: "Tour the newest features", note: "Walk through the current release feature by feature" },
  { goal: "first-site", label: "Build my first website", note: "Create and preview a complete photography website" },
  { goal: "custom-domain", label: "Connect my custom domain", note: "Use automatic or guided DNS setup and verify the connection" },
  { goal: "lead-capture", label: "Add a lead capture form", note: "Connect an existing email signup form to a PhotoView website" },
  { goal: "library-details", label: "Organize photo details", note: "Resize the Details panel, edit photo information, and save it" },
  { goal: "accordion-story", label: "Create an Accordion story", note: "Build an interactive chapter-by-chapter story for any template" },
  { goal: "social-campaign", label: "Run a social campaign", note: "Design, schedule, review, and publish across connected accounts" },
  { goal: "embed", label: "Embed work on another website", note: "Place selected PhotoView work on an existing site" },
  { goal: "settings-overview", label: "Tour every Settings page", note: "Understand every control before making changes" },
]

const walkthroughs: Record<Exclude<WebsiteWalkthroughGoal, FeatureHelpTourGoal>, WebsiteWalkthrough> = {
  "library-details": {
    goal: "library-details",
    title: "Organize photo details in Library",
    intro: "Use Library to find photographs across every portfolio, give the Details panel the space you need, and save useful information without changing the original file.",
    steps: [
      { id: "library-open", title: "Open Library", description: "Choose Library in the left dashboard menu. Search and filters work across every portfolio in the current workspace.", destination: { kind: "panel", panel: "library" } },
      { id: "library-select", title: "Select a photograph", description: "Choose a photo tile to open its information in the Details panel on the right.", destination: { kind: "panel", panel: "library" } },
      { id: "library-resize", title: "Make more room", description: "On a computer, drag the divider beside Details left or right. Choose Expand when you want the information panel to use the complete workspace; choose Restore to return to the photo grid.", destination: { kind: "panel", panel: "library" } },
      { id: "library-describe", title: "Add searchable information", description: "Enter the caption, tags, category, trip or collection, location, and date. Open Camera and notes for camera, lens, story, and private notes.", destination: { kind: "panel", panel: "library" } },
      { id: "library-save", title: "Save the photo details", description: "Scroll inside the Details panel and select Save changes. Wait for Changes saved before selecting another photograph.", destination: { kind: "panel", panel: "library" } },
      { id: "library-bulk", title: "Use bulk tools when several photos match", description: "Return to the grid, select the photographs, then add shared tags or apply a common caption, location, date, visibility, or destination portfolio.", destination: { kind: "panel", panel: "library" } },
    ],
  },
  "lead-capture": {
    goal: "lead-capture",
    title: "How to add a lead capture form to your website",
    intro: "Connect the signup form from your existing email service. PhotoView displays the form, while your provider continues to manage contacts, confirmations, autoresponders, and unsubscribe requests.",
    steps: [
      { id: "lead-open", title: "Open the email signup block", description: "Open My Website. Under Home page blocks, select Email signup form. This block is available with every template, including Fully Custom.", destination: { kind: "email-signup" } },
      { id: "lead-copy", title: "Copy the form from your email provider", description: "In AWeber, Mailchimp, GetResponse, Kit, ActiveCampaign, Drip, Constant Contact, MailerLite, or GoHighLevel, copy the form embed code or its hosted signup link.", destination: { kind: "email-signup" } },
      { id: "lead-paste", title: "Paste the form code or link", description: "Paste it into Signup form code or hosted form link. PhotoView identifies the supported provider and confirms the connection.", destination: { kind: "email-signup" } },
      { id: "lead-copywriting", title: "Add the invitation", description: "Enter a short Heading and Supporting text that explain what visitors will receive when they subscribe.", destination: { kind: "email-signup" } },
      { id: "lead-preview", title: "Save and test the form", description: "Select Save, then Preview. Submit a test address and confirm it reaches the correct list in your email provider.", destination: { kind: "preview" } },
      { id: "lead-publish", title: "Publish the website", description: "Return to the builder and publish when the test succeeds. Your provider—not PhotoView—continues to handle the subscriber list and follow-up messages.", destination: { kind: "email-signup" } },
    ],
  },
  "accordion-story": {
    goal: "accordion-story",
    title: "Create an Accordion story",
    intro: "Accordion story is an optional interactive website section, separate from the regular About page and text blocks. It presents a sequence of two to six chapters with an optional portfolio image for each one.",
    steps: [
      { id: "accordion-open", title: "Open the Accordion story controls", description: "Open My Website, then expand Accordion story in the left Build your site menu. This one control box works with every PhotoView website template.", destination: { kind: "story-accordion" } },
      { id: "accordion-enable", title: "Turn the section on", description: "Select Show on website. Turning it off later hides the complete section without deleting the heading, chapters, stories, or selected portfolio images.", destination: { kind: "story-accordion" } },
      { id: "accordion-heading", title: "Name the complete section", description: "Replace My story with the heading visitors should see, such as Our process, The journey, Behind the photographs, or How it began.", destination: { kind: "story-accordion" } },
      { id: "accordion-chapters", title: "Name each chapter clearly", description: "Each Tab title is the short label visitors click. Origin is only starter text meaning where the story began; rename it to The beginning, Inspiration, Finding my style, Today, or anything that fits.", destination: { kind: "story-accordion" } },
      { id: "accordion-write", title: "Write the chapter stories", description: "Use each Story field for the text revealed when that chapter opens. Keep the title short and use the story for the explanation, memory, process step, or project context.", destination: { kind: "story-accordion" } },
      { id: "accordion-images", title: "Choose an optional image", description: "Select a PhotoView portfolio for a chapter to use its cover image. The photograph stays full-frame without cropping. Choose No image when a text-only chapter is more appropriate.", destination: { kind: "story-accordion" } },
      { id: "accordion-arrange", title: "Arrange two to six chapters", description: "Use the up and down arrows to control the story sequence, Add chapter to expand it, and the trash button to remove a chapter. At least two chapters remain so the accordion interaction still makes sense.", destination: { kind: "story-accordion" } },
      { id: "accordion-preview", title: "Check desktop and mobile", description: "Use Desktop Preview to review the wide vertical chapter tabs, then Mobile Preview to check the stacked accordion. Open several chapters and confirm the order, writing, and images before publishing.", destination: { kind: "preview" } },
    ],
  },
  "custom-domain": {
    goal: "custom-domain",
    title: "Connect a custom domain",
    intro: "Connect one domain you already own without giving PhotoView your registrar password. PhotoView detects the DNS provider, offers free automatic setup where approved, and always keeps exact guided records available as a fallback.",
    steps: [
      { id: "domain-open", title: "Open Address", description: "In My Website, select Address. Your name.photoview.io address remains active during setup and continues to work after the custom domain is connected.", destination: { kind: "address" } },
      { id: "domain-enter", title: "Enter the visitor address", description: "Under Purchased custom domain, enter the preferred address visitors should see, such as example.com or www.example.com. Do not include https://, a slash, or a page path, then select Connect domain. PhotoView also connects the matching root or www address and redirects it here.", destination: { kind: "address" } },
      { id: "domain-provider", title: "Review the detected DNS provider", description: "PhotoView checks where the domain's DNS is managed. If the provider is recognized, its name and a direct management link appear. The DNS provider may be different from the company that sold the domain.", destination: { kind: "address" } },
      { id: "domain-automatic", title: "Use automatic setup when offered", description: "If Set up automatically appears, select it, review the proposed DNS change on the provider's website, and approve it there. PhotoView never changes DNS without that approval and never needs the provider password.", destination: { kind: "address" } },
      { id: "domain-guided", title: "Use the exact records when needed", description: "When automatic setup is unavailable, open the detected provider and add the A, CNAME, or TXT records exactly as shown. Use each Copy button and remove only conflicting records for the same host—leave email, MX, SPF, DKIM, and unrelated verification records intact.", destination: { kind: "address" } },
      { id: "domain-check", title: "Check the connection", description: "Return to Address and select Check connection. Ownership verified confirms the domain is attached to this account; DNS points to PhotoView confirms it can serve the website and certificate. Both must pass before the custom domain is live.", destination: { kind: "address" } },
      { id: "domain-wait", title: "Allow time for DNS propagation", description: "A completed provider setup can still show Needs DNS while records propagate. Check again after several minutes; some providers can take up to 48 hours. Do not repeatedly replace correct records while waiting.", destination: { kind: "address" } },
      { id: "domain-finish", title: "Open the connected website", description: "When the status reads Connected, use Open connected website and check it as a visitor. Remove domain disconnects only the purchased domain; it does not unpublish the PhotoView.io address.", destination: { kind: "address" } },
    ],
  },
  "start-here": {
    goal: "start-here",
    title: "Start Here: Learn PhotoView.io",
    intro: "Follow the Library → Galleries → Portfolios → Websites path once to understand where each job belongs. Nothing is published until you choose to share or publish it, and the workflow never duplicates your photographs.",
    steps: [
      { id: "start-dashboard", title: "Understand your PhotoView workspace", description: "The dashboard shows the complete path: Library holds the photographs, Galleries organize themes, Portfolios curate work inside each Gallery, and Websites publish the selections you choose.", destination: { kind: "panel", panel: "photos" } },
      { id: "start-gallery-structure", title: "Choose or create a Gallery", description: "Use Galleries for a subject, project, trip, client, or collection. The dashboard starts with portfolios in the selected Gallery; choose All portfolios whenever you need the complete account view.", destination: { kind: "panel", panel: "photos" } },
      { id: "start-organize", title: "Organize the shared photo Library", description: "Use Library to search, tag, caption, move, or remove photographs across portfolios. Drag the Details divider for more room, or choose Expand, then select Save changes when the photo information is complete.", destination: { kind: "panel", panel: "library" } },
      { id: "start-portfolio", title: "Create Portfolios inside the Gallery", description: "Build focused groups of photographs inside the selected Gallery. Open a Portfolio to upload photographs, choose its cover, arrange the display order, hide work, and preview what visitors will see.", destination: { kind: "panel", panel: "photos" } },
      { id: "start-imports", title: "Choose how to bring in photographs", description: "Open Imports and choose Lightroom, Adobe Bridge, Phone, Smart Folders, SmugMug Import, or Photo Upload. Each option opens its own setup and beginner guide.", destination: { kind: "settings", tab: "imports" } },
      { id: "start-smugmug-zip", title: "Move a SmugMug gallery without an API connection", description: "In SmugMug, download one gallery and save the ZIP from its emailed link. Open SmugMug Import in PhotoView, choose the ZIP, confirm the portfolio name, and import. PhotoView creates a private draft and skips videos.", destination: { kind: "settings", tab: "imports" } },
      { id: "start-website", title: "Build one or more Websites", description: "Open My Website to publish selected Portfolios from the shared workspace. Each Website can have its own template, pages, navigation, and address without duplicating photograph files. Preview before anything goes live.", destination: { kind: "panel", panel: "website" } },
      { id: "start-social", title: "Add social account shortcuts", description: "Open Social Settings and enter account handles or public URLs. These destinations become available when you share your work.", destination: { kind: "settings", tab: "setup" } },
      { id: "start-design", title: "Choose the gallery presentation", description: "Open Design to preview a real portfolio with different gallery templates, themes, layouts, image frames, and cover treatments.", destination: { kind: "settings", tab: "design" } },
      { id: "start-gallery", title: "Protect Galleries and Portfolios", description: "Open Portfolio settings to add an optional Gallery-wide password, an independent Portfolio password, and email two-factor verification for either level. Then review downloads, labels, covers, and watermarks.", destination: { kind: "settings", tab: "gallery" } },
      { id: "start-sharing", title: "Share exactly what you intend", description: "Open Sharing to choose all portfolios, one portfolio, or individual photographs. Copy a secure link, send an email invitation, create a QR code, or prepare an embed.", destination: { kind: "settings", tab: "sharing" } },
      { id: "start-campaign", title: "Create an automated social campaign", description: "Open Scheduler to choose photographs, design the post, write the message and call to action, connect eligible accounts, set the timing, review the queue, and activate only when ready.", destination: { kind: "scheduler" } },
      { id: "start-mobile", title: "Prepare mobile access", description: "Choose the portfolios for a phone-friendly companion, send its link, and add it to a mobile home screen for quick presentation access.", destination: { kind: "settings", tab: "mobile" } },
      { id: "start-account", title: "Review the account and storage", description: "Confirm the signed-in email, plan, billing, usage, and storage capacity. These pages also explain what counts toward the plan limit.", destination: { kind: "settings", tab: "account" } },
      { id: "start-preview", title: "Preview before publishing", description: "Return to the website builder and check every page as a visitor. Navigation links you enable are kept on the published site; Contact also needs a valid delivery email before it can be published.", destination: { kind: "preview" } },
    ],
  },
  "whats-new": {
    goal: "whats-new",
    title: "Tour the newest PhotoView.io features",
    intro: "This release adds a resizable Library Details workspace, optional website-editing highlights, lead-capture forms, site-wide portfolio sequencing, keyboard and mobile photo navigation, self-service custom domains, and improved import and publishing tools. Each stop opens the place where that feature is managed.",
    steps: [
      { id: "new-archive", title: "Select, upload, then verify your Archive", description: "Open Archive for Step One: Select Files to Archive, Step Two: Begin Upload, and Step Three: Upload Complete. Selecting files alone does not upload them. See skipped-file reasons and restore a test copy after completion.", destination: { kind: "settings", tab: "archive" } },
      { id: "new-proofing", title: "Collect client choices and comments", description: "Expand Client proofing and selections for the chosen portfolio, enable choices and optional comments, and save. Clients submit a named review; you filter Selected or With notes here. Visitor favorites are private bookmarks, not submissions.", destination: { kind: "settings", tab: "gallery" } },
      { id: "new-mobile-companion", title: "Open portfolios straight into a photograph", description: "Use the Mobile Companion link for a first-photo viewer with swipe, arrows, and an upper-left return control. Update a saved shortcut when you change the portfolio selection in its link.", destination: { kind: "settings", tab: "mobile" } },

      { id: "new-library-details", title: "Give photo details more room", description: "Open Library, select a photograph, and drag the Details divider. Choose Expand for a full-width workspace, add searchable photo information, then select Save changes.", destination: { kind: "panel", panel: "library" } },
      { id: "new-highlights", title: "Choose when editing highlights appear", description: "Open My Website and use Highlights in the toolbar. Turn sectional guidance off for a clean Live Canvas, then turn it back on whenever you need help finding a control.", destination: { kind: "panel", panel: "website" } },
      { id: "new-lead-capture", title: "Add your existing email signup form", description: "Open Email signup form under Home page blocks, then paste the embed code or hosted link from a supported email provider. PhotoView displays the form while the provider manages the list and follow-up messages.", destination: { kind: "email-signup" } },
      { id: "new-custom-domains", title: "Connect a purchased custom domain", description: "Open Address in My Website to enter the exact domain. PhotoView detects many DNS providers, links to the right management area, shows the exact records, checks ownership and connection status, and keeps the PhotoView.io address as a fallback.", destination: { kind: "address" } },
      { id: "new-lightroom-50mb", title: "Transfer large finished images from Lightroom", description: "Open Lightroom Imports to download the current plug-in. It transfers each rendered image up to 50 MB directly into a new or existing portfolio without resizing or cropping, and current releases check for future plug-in updates.", destination: { kind: "settings", tab: "imports" } },
      { id: "new-adobe-bridge", title: "Publish selected photographs from Adobe Bridge", description: "Open Adobe Bridge under Imports to download the extension and generate a private key. In Bridge, select finished photographs and choose Tools → PhotoView.io → Publish selected photos to send them into a new or existing portfolio.", destination: { kind: "settings", tab: "imports" } },
      { id: "new-about-video", title: "Introduce yourself with an About video", description: "Open About media to upload an MP4 or MOV instead of a still photograph. Your photo remains saved as the video poster and fallback, while visitors receive standard playback controls.", destination: { control: "media", kind: "section", sectionKey: "page:about" } },
      { id: "new-smart-folders", title: "Route finished exports automatically", description: "Open Smart Folders to create up to 12 named routes. Each unique desktop folder can feed a different PhotoView portfolio, and one watcher command monitors every saved route.", destination: { kind: "settings", tab: "imports" } },
      { id: "new-smugmug-zip", title: "Import a downloaded SmugMug gallery", description: "Open SmugMug Import, choose a gallery ZIP downloaded from SmugMug, confirm the new portfolio name, and import its photos into a private draft. No SmugMug API connection is required, and nothing stays synchronized.", destination: { kind: "settings", tab: "imports" } },
      { id: "new-embed-profiles", title: "Manage several live website placements", description: "Open Sharing to save separate named embed profiles for consumer sites, Shopify pages, products, brands, partners, or campaigns. Reuse one iframe when placements should match; use separate profiles when their selections differ.", destination: { kind: "settings", tab: "sharing" } },
      { id: "new-templates", title: "Compare the new portfolio experiences", description: "Explore Kinetic Headline, Atelier Split, Triptych Stage, Commercial Casebook, Studio Split, Swiss Sequence, Object Stage, Specimen Wall, Quiet Sequence, Acclaim Portfolio, and the new story, index, filmstrip, masonry, and panorama experiences.", destination: { kind: "tool", tool: "style" } },
      { id: "new-background-library", title: "Save and switch among multiple backgrounds", description: "Open Template controls to save up to 12 website background images. Select any saved thumbnail to reuse it, choose Solid without deleting the collection, and adjust Screen back or Brightness for the active image.", destination: { kind: "tool", tool: "style" } },
      { id: "new-builder-controls", title: "Customize the complete website canvas", description: "Use Adaptive Width or Full Screen, choose full-frame grids, and add movable Home Text blocks, Portfolio grids, Gallery-synchronized sections, or up to five custom pages.", destination: { kind: "panel", panel: "website" } },
      { id: "new-image-frames", title: "Control or remove website image frames", description: "Under Template controls, choose None to remove the gold box from the Hero and other framed website images. Thin, Gold, Shadow, and Print remain available, with a 1-to-16-pixel thickness control.", destination: { kind: "tool", tool: "style" } },
      { id: "new-protection", title: "Add email verification to protected work", description: "Open Portfolio settings to protect a complete Gallery, one Portfolio, or both with passwords and optional six-digit email verification codes.", destination: { kind: "settings", tab: "gallery" } },
      { id: "new-gear", title: "Build equipment recommendations faster", description: "Open What's in My Bag and use Quick Add Gear to turn a plain-English equipment list into reviewable product tiles. Approve the retailer details and affiliate links before they reach the website.", destination: { control: "content", kind: "section", sectionKey: "page:gear" } },
      { id: "new-campaigns", title: "Design and schedule connected campaigns", description: "Open Scheduler to select photographs, build reusable campaign designs, review every prepared post, and activate or pause publishing for eligible connected Facebook Pages and Instagram Professional accounts.", destination: { kind: "scheduler" } },
    ],
  },
  "first-site": {
    goal: "first-site",
    title: "Build your first photography website",
    intro: "This tour guides you through the few decisions that make the biggest difference, then takes you to a clean final Preview.",
    steps: [
      { id: "first-template", title: "Choose the visitor experience", description: "Start with any template. For a distinctive portfolio, try Kinetic Headline, Atelier Split, Triptych Stage, Commercial Casebook, Studio Split, Swiss Sequence, Object Stage, Specimen Wall, Quiet Sequence, or Acclaim Portfolio. Every choice uses the same PhotoView portfolios, so you can change the experience without rebuilding the content.", destination: { kind: "tool", tool: "style" } },
      { id: "first-width", title: "Choose how the website uses the screen", description: "Open Template controls and choose Adaptive Width for a comfortable centered layout or Full Screen to use the available browser width. Both choices automatically fit phones and tablets.", destination: { kind: "tool", tool: "style" } },
      { id: "first-backgrounds", title: "Build a reusable background collection", description: "Upload one or more website backgrounds in Template controls. PhotoView saves up to 12, lets you switch among them, and keeps them available when you temporarily choose a solid color.", destination: { kind: "tool", tool: "style" } },
      { id: "first-hero-copy", title: "Introduce your work", description: "Write a clear headline and one supporting sentence for the opening screen.", destination: { control: "headline", kind: "section", sectionKey: "home:hero" } },
      { id: "first-hero-image", title: "Choose the opening photograph", description: "Pick the image visitors should remember first and set its focal point.", destination: { control: "media", kind: "section", sectionKey: "home:hero" } },
      { id: "first-featured", title: "Choose your strongest work", description: "Select the portfolios or photographs that deserve the first gallery position.", destination: { control: "content", kind: "section", sectionKey: "home:featuredPortfolio" } },
      { id: "first-about", title: "Add the photographer behind the work", description: "Write a short, human About section and optionally add your portrait.", destination: { control: "body", kind: "section", sectionKey: "page:about" } },
      { id: "first-contact", title: "Make contact possible", description: "Add the email address that should receive visitor inquiries.", destination: { control: "content", kind: "section", sectionKey: "page:contact" } },
      { id: "first-custom-pages", title: "Add any pages your business needs", description: "Under Additional pages, add up to five independent pages for workshops, services, press, licensing, project statements, or anything else. Each page has its own content, visibility, and navigation placement.", destination: { kind: "tool", tool: "pages" } },
      { id: "first-design", title: "Choose the visual finish", description: "Review the template, colors, typography, frame, and image shape together.", destination: { kind: "tool", tool: "style" } },
      { id: "first-preview", title: "Review the visitor experience", description: "Open the full draft Preview and inspect the website without builder controls.", destination: { kind: "preview" } },
    ],
  },
  embed: {
    goal: "embed",
    title: "Manage live embeds across websites",
    intro: "Use PhotoView.io as the central dashboard for live galleries on consumer, business, partner, and Shopify websites. Reuse one embed for identical placements or save separate profiles for different selections.",
    steps: [
      { id: "embed-smart-folders", title: "Create automatic publishing lanes", description: "Under Imports, create a separate Smart Folder route for each desktop export folder and destination portfolio. One watcher command can monitor up to 12 routes.", destination: { kind: "settings", tab: "imports" } },
      { id: "embed-plan", title: "Choose the multi-site structure", description: "Reuse one live embed when several websites should always show the same selection. Create a separate named embed profile for every homepage, collection, product story, brand, or partner placement that needs different work.", destination: { kind: "settings", tab: "sharing" } },
      { id: "embed-public", title: "Choose what may be embedded", description: "Open Sharing and confirm that each portfolio you intend to include is Public and has Portfolio embed permission enabled.", destination: { kind: "settings", tab: "sharing" } },
      { id: "embed-profile", title: "Create and name the placement", description: "Under Create an embed, use New embed and give the tab a clear destination name such as Shopify homepage, Summer collection, Brand About page, or Dealer gallery.", destination: { kind: "settings", tab: "sharing" } },
      { id: "embed-scope", title: "Select the exact work", description: "Choose individual photographs, one portfolio, several portfolios, or the complete collection. Hidden and protected work is excluded.", destination: { kind: "settings", tab: "sharing" } },
      { id: "embed-copy", title: "Copy and place the code", description: "Copy embed code and paste the iframe into the matching website location. In Shopify, use a Custom Liquid section when the active theme provides one; otherwise use the theme's supported code workflow or a Shopify developer.", destination: { kind: "settings", tab: "sharing" } },
      { id: "embed-reuse", title: "Reuse or separate the live feeds", description: "Paste the same code into additional sites when they should mirror one another. For a different selection, return to New embed, create another profile, and paste that profile's code into its intended placement.", destination: { kind: "settings", tab: "sharing" } },
      { id: "embed-test", title: "Verify the central update", description: "Open every external page on desktop and mobile, then hide, show, or reorder one test photograph in PhotoView. Every placement using that live embed should update without repasting code.", destination: { kind: "settings", tab: "sharing" } },
    ],
  },
  homepage: {
    goal: "homepage",
    title: "Polish your homepage",
    intro: "This tour focuses on the opening message, visual hierarchy, and the work visitors see first.",
    steps: [
      { id: "home-headline", title: "Sharpen the main headline", description: "Change, hide, or remove the headline over the hero image.", destination: { control: "headline", kind: "section", sectionKey: "home:hero" } },
      { id: "home-image", title: "Set the hero image", description: "Choose a portfolio cover, a Library photo, or a custom upload.", destination: { control: "media", kind: "section", sectionKey: "home:hero" } },
      { id: "home-filmstrip", title: "Place an optional film strip", description: "Choose a portfolio, set the number of full-frame previews, then show, hide, or move the Film strip block.", destination: { control: "content", kind: "section", sectionKey: "home:filmStrip" } },
      { id: "home-intro", title: "Tighten the introduction", description: "Explain what kind of photography visitors are about to see.", destination: { control: "body", kind: "section", sectionKey: "home:textBlock" } },
      { id: "home-featured", title: "Curate featured work", description: "Choose the work source and presentation that follows the opening.", destination: { control: "content", kind: "section", sectionKey: "home:featuredPortfolio" } },
      { id: "home-design", title: "Compare the design and width", description: "Try Adaptive Width or Full Screen, then compare templates, colors, fonts, image frames, and shapes while watching the desktop and mobile canvas.", destination: { kind: "tool", tool: "style" } },
    ],
  },
  portfolio: {
    goal: "portfolio",
    title: "Build a stronger photography presentation",
    intro: "This tour helps you decide which work appears and whether it is shown as a cropped grid, full-frame masonry grid, slideshow, film strip, or portfolio cards.",
    steps: [
      { id: "portfolio-featured", title: "Choose the featured work", description: "Select one portfolio, a curated set, or everything visible.", destination: { control: "content", kind: "section", sectionKey: "home:featuredPortfolio" } },
      { id: "portfolio-grid", title: "Configure the full portfolio grid", description: "Choose what the larger browsing section should include.", destination: { control: "content", kind: "section", sectionKey: "home:portfolioGrid" } },
      { id: "portfolio-headline", title: "Name the section", description: "Give visitors a useful reason to explore the work, or hide the headline entirely.", destination: { control: "headline", kind: "section", sectionKey: "home:featuredPortfolio" } },
      { id: "portfolio-design", title: "Finish the gallery style", description: "Adjust the template, image frame, shape, typography, and colors.", destination: { kind: "tool", tool: "style" } },
    ],
  },
  "about-contact": {
    goal: "about-contact",
    title: "Tell your story and invite contact",
    intro: "This path helps visitors understand the photographer and gives them a clear way to start a conversation.",
    steps: [
      { id: "story-about-headline", title: "Write the About headline", description: "Use a short headline that sounds like you, or hide it if the photograph should lead.", destination: { control: "headline", kind: "section", sectionKey: "page:about" } },
      { id: "story-about-body", title: "Write the photographer story", description: "Add the useful personal context visitors need without writing a full biography.", destination: { control: "body", kind: "section", sectionKey: "page:about" } },
      { id: "story-about-image", title: "Add optional About media", description: "Upload a photographer portrait or a short introduction video, or leave the section text-only.", destination: { control: "media", kind: "section", sectionKey: "page:about" } },
      { id: "story-contact", title: "Set the contact destination", description: "Choose where visitor messages should be delivered.", destination: { control: "content", kind: "section", sectionKey: "page:contact" } },
    ],
  },
  gear: {
    goal: "gear",
    title: "Build What’s in My Bag",
    intro: "Add the equipment you genuinely use, explain why it matters, and optionally attach product or affiliate links.",
    steps: [
      { id: "gear-intro", title: "Introduce the equipment list", description: "Write a short note explaining how you choose and use your gear.", destination: { control: "body", kind: "section", sectionKey: "page:gear" } },
      { id: "gear-products", title: "Find cameras, lenses, and accessories", description: "Use Quick add gear to list products in plain English, choose a major retailer or any custom affiliate store, review likely matches, and approve the correct tiles.", destination: { control: "content", kind: "section", sectionKey: "page:gear" } },
      { id: "gear-navigation", title: "Check the navigation link", description: "Choose the words visitors will see and whether the link belongs in the top menu or website footer.", destination: { control: "visibility", kind: "section", sectionKey: "page:gear" } },
    ],
  },
  "social-campaign": {
    goal: "social-campaign",
    title: "Build and run a social media campaign",
    intro: "This tour takes you through the complete campaign workflow without publishing until you explicitly activate the reviewed plan.",
    steps: [
      { id: "social-purpose", title: "Choose the campaign purpose", description: "Open Scheduler, choose the portfolio, and name the campaign so its goal stays clear while you build it.", destination: { kind: "scheduler" } },
      { id: "social-design", title: "Select a design and message", description: "Choose Original photo, Gallery spotlight, Editorial story, Client invitation, or Print launch. Add the headline, supporting text, call to action, destination link, and private campaign direction.", destination: { kind: "scheduler" } },
      { id: "social-photos", title: "Choose the exact photographs", description: "Select only the visible photographs you want included. Hidden work is always skipped, and selected photographs follow portfolio order.", destination: { kind: "scheduler" } },
      { id: "social-accounts", title: "Connect and select destinations", description: "Securely connect eligible Facebook Pages and Instagram Professional accounts through Meta, then choose every account that should receive this campaign.", destination: { kind: "scheduler" } },
      { id: "social-pace", title: "Set the publishing pace", description: "Choose the first local date and time, posts per publishing day, days between publishing days, spacing between posts, and whether the campaign should repeat.", destination: { kind: "scheduler" } },
      { id: "social-posts", title: "Review every prepared post", description: "Edit per-post text when needed and confirm each designed image, caption, destination link, selected account, and exact publishing time in the queue preview.", destination: { kind: "scheduler" } },
      { id: "social-save", title: "Save without publishing", description: "Choose Save plan whenever you want to keep the campaign as a draft. Saving never sends a social post.", destination: { kind: "scheduler" } },
      { id: "social-activate", title: "Activate when everything is ready", description: "Activate publishing only after the queue and connected destinations are correct. Return to Scheduler to monitor delivery history, pause the plan, or disconnect an account.", destination: { kind: "scheduler" } },
    ],
  },
  publish: {
    goal: "publish",
    title: "Prepare the website for publishing",
    intro: "This tour checks the visitor path, contact destination, website address, and final Preview in a sensible order.",
    steps: [
      { id: "publish-navigation", title: "Review every standard and custom page", description: "Confirm which standard pages and up to five custom pages appear in the top menu or footer. Every enabled navigation link stays enabled when you publish; Contact also requires a valid delivery email.", destination: { kind: "tool", tool: "pages" } },
      { id: "publish-contact", title: "Confirm contact delivery", description: "Make sure visitor inquiries have a valid delivery email.", destination: { control: "content", kind: "section", sectionKey: "page:contact" } },
      { id: "publish-address", title: "Review the website address", description: "Set the PhotoView.io address or connect a purchased domain. Use Set up automatically when the detected provider offers it; otherwise copy the exact guided records. Select Check connection until ownership and DNS both pass.", destination: { kind: "address" } },
      { id: "publish-preview", title: "Open the final Preview", description: "Inspect the complete visitor experience before sharing the address.", destination: { kind: "preview" } },
    ],
  },
  "settings-overview": {
    goal: "settings-overview",
    title: "Tour PhotoView.io Settings",
    intro: "This tour opens every Settings page and explains the result each one controls. You can stop at any step to make changes, then continue whenever you are ready.",
    steps: [
      { id: "settings-setup", title: "Add your social profiles", description: "Open Social Settings to add the public account handles or URLs that PhotoView.io uses for sharing shortcuts.", destination: { kind: "settings", tab: "setup" } },
      { id: "settings-account", title: "Know which account is open", description: "Confirm the signed-in email, then review the plan, trial, usage, billing, referrals, cancellation, and access controls.", destination: { kind: "settings", tab: "account" } },
      { id: "settings-websites", title: "Manage every website", description: "Create unlimited free website drafts, name each site, edit it independently, and activate additional public addresses for $1.29 per month on your existing renewal.", destination: { kind: "settings", tab: "websites" } },
      { id: "settings-design", title: "Design the gallery experience", description: "Select a preview portfolio, compare templates, and tune the visual presentation while watching the live preview.", destination: { kind: "settings", tab: "design" } },
      { id: "settings-sharing", title: "Choose exactly what you share", description: "Select a target, then use its link, email invitation, embed, social destination, or QR code with a clear preview of the outcome.", destination: { kind: "settings", tab: "sharing" } },
      { id: "settings-scheduler", title: "Build a complete social campaign", description: "Design the campaign, choose photographs and connected accounts, set the pace, review every post, and activate only when ready.", destination: { kind: "settings", tab: "scheduler" } },
      { id: "settings-gallery", title: "Control Gallery and Portfolio access", description: "Protect the containing Gallery, the selected Portfolio, or both with passwords and optional emailed verification codes, then set downloads, covers, labels, and watermarks.", destination: { kind: "settings", tab: "gallery" } },
      { id: "settings-imports", title: "Choose an import system", description: "Across the top of Imports, open Lightroom, Adobe Bridge, Phone, Smart Folders, SmugMug Import, or Photo Upload. Each page explains setup, destination choices, and what happens after the photographs arrive.", destination: { kind: "settings", tab: "imports" } },
      { id: "settings-mobile", title: "Prepare a mobile companion", description: "Choose which portfolios appear, send the phone-friendly link, and install it on a home screen for fast access.", destination: { kind: "settings", tab: "mobile" } },
      { id: "settings-archive", title: "Protect your master files", description: "Preserve private RAW, TIFF, and PSD masters apart from published work, verify file integrity, recover deletions for 30 days, and restore an original for download.", destination: { kind: "settings", tab: "archive" } },
      { id: "settings-storage", title: "Understand capacity", description: "Review usage, learn which generated and original files count, and see how PhotoView.io handles accounts approaching their plan limit.", destination: { kind: "settings", tab: "storage" } },
    ],
  },
}

export function getWebsiteWalkthrough(goal: WebsiteWalkthroughGoal): WebsiteWalkthrough {
  if (featureHelpTourGoals.includes(goal as FeatureHelpTourGoal)) {
    const guide = featureHelpGuides.find((item) => item.id === goal)!
    const related = goal === "proofing-setup"
      ? [guide, ...featureHelpGuides.filter((item) => item.id === "proofing-submit" || item.id === "proofing-results")]
      : [guide]
    return {
      goal, title: guide.title, intro: guide.summary,
      steps: related.flatMap((item) => item.steps.map((step, index) => ({
        id: `${item.id}-${index + 1}`, title: step.heading, description: step.body.join(" "),
        destination: item.destination === "style"
          ? { kind: "tool" as const, tool: "style" as const }
          : { kind: "settings" as const, tab: item.destination },
      }))),
    }
  }
  return walkthroughs[goal as Exclude<WebsiteWalkthroughGoal, FeatureHelpTourGoal>]
}

export function classifyWebsiteWalkthroughGoal(request: string): WebsiteWalkthroughGoal {
  const normalized = request.toLowerCase()
  // Specific workflows must win over broad words such as photo, notes, or portfolio.
  if (/proof|client.*(?:review|selection|comment)|review.*client/.test(normalized)) return "proofing-setup"
  if (/archive|archival|backup|back up|desktop.*sync|folder.*backup/.test(normalized)) {
    if (/restore|recover|retriev|download.*file/.test(normalized)) return "archive-recovery"
    if (/desktop|automatic|folder.*sync|connection code|pair/.test(normalized)) return "archive-desktop"
    return "archive-upload"
  }
  if (/mobile companion|home.?screen|saved.*icon|mobile.*template/.test(normalized)) return "mobile-companion-viewing"
  if (/template|swiss|scroll stack|gray box|grey box|centering|spacing|gallery room/.test(normalized)) return "template-review"
  if (/what'?s new|whats new|new feature|recent (?:change|update|release)|latest (?:change|update|release)|feature roundup/.test(normalized)) return "whats-new"
  if (/\blibrary\b|\bphoto details?\b|\bmetadata\b|\bcaptions?\b|\btags?\b|\bcategory\b|\btrip\b|\bcollection\b|\bprivate notes?\b|\bresize (?:the )?details\b|\b(?:camera|lens) (?:data|details|metadata)\b/.test(normalized)) return "library-details"
  if (/lead capture|email sign[ -]?up|newsletter (?:form|signup)|mailchimp|aweber|convertkit|mailer ?lite|opt[ -]?in form/.test(normalized)) return "lead-capture"
  if (/embed|iframe|external (?:web\s*)?(?:site|page)|outside (?:web\s*)?(?:site|page)|existing (?:web\s*)?(?:site|page)/.test(normalized)) return "embed"
  if (/social|campaign|facebook|instagram|schedule (a )?post|automatic post|publish (a )?post/.test(normalized)) return "social-campaign"
  if (/camera|lens|gear|bag|equipment|affiliate|accessor/.test(normalized)) return "gear"
  if (/accordion|chapter pages?|chapter story|origin tab/.test(normalized)) return "accordion-story"
  if (/about|bio|story|contact|inquir|email form/.test(normalized)) return "about-contact"
  if (/custom domain|purchased domain|connect (my |a )?domain|dns|domain connect/.test(normalized)) return "custom-domain"
  if (/publish|address|go live|launch|ready to share/.test(normalized)) return "publish"
  if (/portfolio|gallery|slideshow|film strip|full.frame|masonry|thumbnail|show my (work|photo)/.test(normalized)) return "portfolio"
  if (/hero|homepage|home page|headline|opening|first image/.test(normalized)) return "homepage"
  return "first-site"
}

export function resolveWebsiteWalkthroughGoal(request: string, context: "dashboard" | "settings" | "website") {
  const goal = classifyWebsiteWalkthroughGoal(request)
  if (goal !== "first-site") return goal
  if (context === "settings") return "settings-overview"
  if (context === "dashboard" && /start|overview|everything|whole|entire|new user|begin/i.test(request)) return "start-here"
  return goal
}

export function getWebsiteEditHint(
  sectionLabel: string,
  control: WebsiteControlTarget,
): { description: string; title: string } {
  switch (control) {
    case "headline":
      return { title: "Edit this headline", description: `Change, hide, or remove it in ${sectionLabel} → Headline.` }
    case "body":
      return { title: "Edit this text", description: `Change or hide this copy in ${sectionLabel} → Body text.` }
    case "media":
      return { title: "Change this image or its frame", description: `Choose or adjust the image in ${sectionLabel} → Image controls. To remove a gold box or change a shared frame, open Template controls → Image frame.` }
    case "content":
      return { title: `Edit ${sectionLabel}`, description: `Manage the items and presentation in ${sectionLabel} → Content.` }
    case "visibility":
      return { title: "Change visibility or navigation", description: `Show, hide, or rename this page in ${sectionLabel} → Visibility.` }
    default:
      return { title: `Edit ${sectionLabel}`, description: `Expand ${sectionLabel} in the Build your site menu to change this section.` }
  }
}
