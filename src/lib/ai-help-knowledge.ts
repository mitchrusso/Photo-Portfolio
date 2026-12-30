import { featureHelpGuides } from "./feature-help-guides.ts"

export type AiHelpTopic = {
  title: string
  summary: string
  details: string[]
  keywords: string[]
}

export type RankedAiHelpTopic = {
  score: number
  topic: AiHelpTopic
}

export const aiHelpTopics: AiHelpTopic[] = [
  ...featureHelpGuides.map((guide) => ({
    title: guide.title, summary: guide.summary,
    details: [...guide.before, ...guide.steps.flatMap((step) => step.body), `Full instructions: /tutorials/${guide.id}`],
    keywords: guide.questions,
  })),
  {
    title: "Client photo selections and private notes",
    summary: "Collect client choices on an individual portfolio and review them in Settings → Portfolio.",
    details: [
      "Choose the portfolio, open Settings → Portfolio, expand Client proofing and selections, enable client proofing, optionally allow private comments, and save your changes. The feature is off by default.",
      "Share the portfolio through its existing sharing controls. Passwords and private-link restrictions still apply. A separate client website is optional and follows the normal additional-website pricing.",
      "Clients open Review and select photos, enter their name once, and choose Yes — select or No — not selected for each photo. Clear choice returns a photo to Not reviewed. A private note has its own Save note button.",
      "Selections save immediately with confirmation. They are requests for the photographer to review, not purchases or final orders. The photographer sees responses under Review client choices and can filter for selected photos or notes.",
      "Names are self-entered, not verified identities. The same browser remembers a review; another browser or device starts a separate review. Clients cannot see other reviewers’ choices or notes.",
      "When finished, clients choose I’m finished reviewing and confirm submission. Unsaved notes must be saved first. Submission locks this browser’s review; clients should contact the photographer for changes. Unanswered photos remain Not reviewed.",
      "Completion creates an unread Client reviews notification in the dashboard and queues an email to workspace owners. Open View choices and comments to reach the portfolio results. Mark read dismisses the notification without deleting the review. Email delivery can be delayed or fail; the dashboard remains the source for completion status.",
      "Disabling selections stops new responses but keeps past results. Browser-only Favorites are separate and do not send selections to the photographer. This feature does not provide contracts, invoicing, or print sales.",
    ],
    keywords: ["client", "proofing", "select", "unselect", "yes no", "private note", "review", "wedding", "portrait"],
  },
  {
    title: "How PhotoView is organized",
    summary: "Library holds the photographs; Galleries organize themes; Portfolios curate work inside a Gallery; Websites publish selected work.",
    details: [
      "Library is the central source for photographs across the account. Use it to search, tag, caption, move, and maintain photo details.",
      "A Gallery is a high-level theme, project, trip, client, or collection. Create multiple Galleries when different bodies of work should stay organized separately.",
      "A Portfolio is a focused group of photographs inside a Gallery. A Gallery can contain several Portfolios.",
      "A Website uses selected Portfolios from the shared workspace. Additional websites do not require duplicate photo uploads and can have their own design, pages, navigation, and address.",
      "On the dashboard, This Gallery shows only portfolios in the selected Gallery. Choose All portfolios to see the complete account view. This filter never moves or changes content.",
    ],
    keywords: ["structure", "hierarchy", "workflow", "library gallery portfolio website", "how photoview works", "multiple galleries", "multiple websites", "this gallery", "all portfolios"],
  },
  {
    title: "Getting started",
    summary: "Start by understanding Library, Galleries, Portfolios, and Websites, then build one polished portfolio.",
    details: [
      "Use the workspace overview on Dashboard as your map: Library → Galleries → Portfolios → Websites.",
      "Create or open a portfolio, upload 10 to 25 curated images, choose a cover image from inside that portfolio, then review the public gallery link.",
      "Use Galleries in the left menu to choose a theme or collection, then use Portfolios to work with the focused groups inside it. Use Library when you want to organize, search, tag, or bulk-edit photos across every portfolio.",
      "Use Settings for site-wide setup, sharing, design, imports, mobile companion, storage, and account controls.",
      "The goal is a clean portfolio home first: store the work, curate the strongest images, display them beautifully, and share them anywhere.",
    ],
    keywords: ["start", "getting started", "first", "setup", "new subscriber", "dashboard", "library"],
  },
  {
    title: "Library organization",
    summary: "The Library is the uncluttered place to organize photos across every portfolio.",
    details: [
      "Open Library from the left dashboard menu to see photos from all portfolios in one searchable grid.",
      "Use the Library for organization work: search, filter, select photos, add tags, hide or show photos in bulk, permanently delete selected photos, and edit photo details.",
      "Use individual portfolios for presentation work: cover image, order, public/private controls, viewer mode, captions, and sharing.",
      "The right-side details pane appears only after selecting a photo, keeping the main Library grid clean and easy to scan.",
      "On a computer, drag the divider beside Details to make the panel wider or narrower. Choose Expand for a full-width information workspace and Restore to return to the split view.",
    ],
    keywords: ["library", "organize", "organization", "all photos", "details pane", "metadata", "grid"],
  },
  {
    title: "Searching and filtering photos",
    summary: "Library search finds photos across titles, files, captions, tags, trips, locations, camera details, and notes.",
    details: [
      "Open Library and type into the search field to search across every portfolio.",
      "Use filters for All, Visible, Hidden, Untagged, and No caption.",
      "Search and filters can be combined, for example searching Myanmar while showing only untagged photos.",
      "Use Reset in the Library grid header to clear the current search and return to All photos.",
    ],
    keywords: ["search", "filter", "find", "visible", "hidden", "untagged", "uncaptioned", "no caption"],
  },
  {
    title: "Tags, categories, trips, and metadata",
    summary: "Photo metadata helps subscribers find and organize work without cluttering the public portfolio.",
    details: [
      "Select a photo in Library to edit caption, tags, category, trip or collection, location, and date.",
      "Open Camera and notes in the details pane to add camera, lens, story behind the shot, and private notes.",
      "The Details panel scrolls independently so every field remains reachable. Select Save changes and wait for Changes saved before choosing another photograph.",
      "Tags are comma-separated. Examples include landscape, night, favorite, family, black and white, or portfolio candidate.",
      "These organization fields are for subscriber workflow and search. They do not automatically appear publicly unless a future display setting uses them.",
    ],
    keywords: ["tag", "tags", "category", "trip", "collection", "metadata", "camera", "lens", "story", "notes", "location", "date"],
  },
  {
    title: "Bulk library actions",
    summary: "Bulk actions appear only after selecting photos in Library.",
    details: [
      "Select one or more photos in Library to reveal the bulk toolbar.",
      "Use Show or Hide to change public visibility for selected photos without deleting them.",
      "Choose a portfolio, search, or filter first, then use Select shown to select that complete group.",
      "Open Bulk metadata to add comma-separated tags or apply a shared caption, location, and date to all selected photos.",
      "Choose Delete in the selected-photo toolbar to permanently remove one or many selected photos. PhotoView.io asks for confirmation before deleting the originals, display images, and thumbnails.",
      "Bulk tags preserve existing tags. Shared captions fill blank captions by default so existing writing is protected; turn that safeguard off only when you intend to replace captions.",
      "Bulk actions are designed for fast cleanup after import, especially when a phone or Lightroom upload creates a large batch.",
    ],
    keywords: ["bulk", "bulk edit", "select", "selected", "bulk tag", "bulk caption", "bulk location", "bulk date", "bulk hide", "bulk show", "bulk delete", "delete photos", "batch"],
  },
  {
    title: "Deleting photos and portfolios",
    summary: "Delete removes stored files permanently; Hide keeps the files while removing them from public display.",
    details: [
      "For one photo, select it in Library and choose Delete photo in the details pane, or use Delete inside its portfolio.",
      "For several photos, select the checkboxes in Library, then choose Delete followed by the number selected.",
      "To remove an entire portfolio and every photo stored inside it, open that portfolio and choose Delete portfolio. Type DELETE when PhotoView.io asks for final confirmation.",
      "You can delete the final remaining portfolio. PhotoView.io removes its stored files and automatically creates a new empty portfolio so the workspace remains ready to use.",
      "Deletion cannot be undone. Use Hide instead whenever you may want the photo again later.",
    ],
    keywords: ["delete", "delete photo", "delete photos", "delete portfolio", "remove gallery", "permanent", "trash", "hide instead"],
  },
  {
    title: "Renaming portfolios and galleries",
    summary: "A portfolio name is edited in Portfolio controls; its parent Gallery has a separate Rename action.",
    details: [
      "To rename a portfolio, open that portfolio, then choose Settings, Portfolio, and Portfolio controls.",
      "Edit Portfolio name and leave the field to save the new name automatically. The photos and other portfolio settings stay unchanged.",
      "To rename the parent Gallery instead, open Galleries in the left menu and choose Rename beside Current gallery.",
      "Renaming either item does not move or delete any portfolios or photos.",
    ],
    keywords: ["rename a portfolio", "rename portfolio", "change portfolio name", "portfolio name", "rename gallery", "change gallery name", "portfolio controls"],
  },
  {
    title: "Creating portfolios",
    summary: "Create focused Portfolios inside named Galleries, using photographs from the shared Library.",
    details: [
      "Open Galleries in the left menu to see the Current gallery. A subscriber's original gallery is called My Gallery until they give it a more personal name.",
      "Choose Rename beside the Current gallery to change that parent Gallery's name. To rename a portfolio, open it and edit Portfolio name under Settings, Portfolio, Portfolio controls.",
      "Choose Add new gallery to create a new, empty parent gallery such as Travel, Client work, or Fine art.",
      "When more than one gallery exists, use Switch gallery to choose the gallery whose portfolios you want to work with.",
      "Delete empty gallery appears only for an empty named gallery. PhotoView.io refuses to delete a gallery that still contains portfolios, so portfolios and photos cannot be removed accidentally.",
      "Use Add new portfolio under Portfolios, then choose the named parent gallery, optional client, and status.",
      "After the portfolio exists, upload photos, choose the cover image inside that portfolio, set visibility, and adjust photo order.",
      "Move an existing portfolio into a gallery from Settings, Gallery, Gallery organization. Choose Unfiled portfolios to remove it from its current gallery without deleting it.",
      "To move an individual photo, open Library, select the photo, choose Move to another portfolio, select the destination portfolio, and confirm. The files are not duplicated and total storage does not increase.",
      "To move several photos together, select them in Library, choose a destination under Move selected photos to portfolio, and confirm once. Photos already in the destination are skipped.",
      "Portfolio cover selection belongs inside the portfolio, not in general site settings.",
      "Cover, Hide, Unhide, photo order, and Delete actions save automatically; there is no separate Save button for these actions.",
    ],
    keywords: ["portfolio", "gallery", "add new portfolio", "create", "organize", "client", "status", "save", "autosave"],
  },
  {
    title: "Uploading photos and video",
    summary: "Subscribers can upload photographs, including JPEG XL and Photoshop originals, plus MP4 or MOV video into a portfolio, with display or playback files prepared automatically.",
    details: [
      "Use the upload controls inside a portfolio or Settings, Imports, Photo Upload to add AVIF, JPEG, JPEG XL (.jxl), PNG, WebP, HEIC, TIFF, PSD, PSB, MP4, or MOV files.",
      "JPEG XL uploads preserve the .jxl original for downloading and prepare browser-compatible WebP display and thumbnail copies automatically.",
      "PSD and PSB uploads preserve the native Photoshop original for downloading and automatically create a flattened browser-friendly display copy. Photoshop documents can be up to 500 MB and must be saved with a composite preview; if one cannot be created, save again with Maximize Compatibility enabled.",
      "Photoshop originals, their display copies, and thumbnails all count toward the plan's storage allowance. PSD and PSB are currently supported by direct portfolio upload, not Smart Folder or Lightroom imports.",
      "MP4 is uploaded directly. MOV keeps its original download and is converted in the browser to a web-compatible MP4 playback copy before secure upload.",
      "Direct portfolio MP4 uploads can be up to 5 GB. Because MOV conversion uses the subscriber's browser, MOV files over 750 MB should first be exported as H.264 MP4.",
      "Portfolio video uses player controls and never autoplays. The separate website Hero video can autoplay silently and retains its own 200 MB and 90-second limit.",
      "A video poster is created from the footage. Videos can be reordered, hidden, moved, shared, downloaded, and deleted; portfolio covers remain still images.",
      "Plans are based on total stored portfolio capacity.",
      "Photo/video originals, optimized display or playback versions, and thumbnails/posters all count toward storage because every file occupies storage.",
    ],
    keywords: ["upload", "photo", "jpeg xl", "jxl", "photoshop", "psd", "psb", "native photoshop", "maximize compatibility", "video", "mp4", "mov", "file size", "storage", "originals", "thumbnail", "poster", "player"],
  },
  {
    title: "Portfolio cover images",
    summary: "The portfolio cover is the image used to represent that specific portfolio in grids and previews.",
    details: [
      "Open the portfolio, select the image, then choose Set portfolio cover.",
      "In a portfolio's tiled view, the current cover has a red border and a red Cover badge so it is distinct from the gold accents used in website Preview.",
      "The site homepage carousel is separate from an individual portfolio cover.",
    ],
    keywords: ["portfolio cover", "cover", "cover image", "set cover", "homepage", "carousel", "badge"],
  },
  {
    title: "Photo order",
    summary: "Subscribers control the viewing order from inside each portfolio.",
    details: [
      "Use tiled view inside a portfolio to drag photos into the order you want.",
      "PhotoView.io does not currently provide an automatic Sort by date control; use the photo date in Library to identify images, then drag them into date order in the portfolio.",
      "The public viewer and mobile lightbox use the subscriber-selected order.",
      "On a computer, use the Left and Right Arrow keys to move through photographs in standalone portfolios, website-template viewers, and embedded galleries. The keys follow the same sequence as the visible Previous and Next controls.",
      "Hidden photos are excluded from the public viewing sequence.",
    ],
    keywords: ["order", "order by date", "sort", "sort by date", "date order", "chronological", "drag", "reorder", "sequence", "left right", "arrow key", "arrow keys", "keyboard", "previous photo", "next photo", "swipe"],
  },
  {
    title: "Customizing a portfolio view",
    summary: "Standalone portfolio pages use their own focused viewer controls instead of the website homepage template.",
    details: [
      "Open the portfolio to edit its description, cover, photo order, visibility, display text, info pane, downloads, and watermark settings.",
      "Open Settings, Design to change the shared public portfolio presentation; My Website templates style website pages, not standalone portfolio links.",
      "If you want the portfolio to inherit a website design, feature it inside My Website and link visitors through that published website.",
    ],
    keywords: ["customize portfolio view", "customise portfolio view", "portfolio views", "portfolio does not match", "match homepage", "standalone portfolio", "gallery design", "portfolio design"],
  },
  {
    title: "Portfolio Home navigation",
    summary: "Published website portfolios include a Home link back to the photographer website.",
    details: [
      "Open a portfolio from the published photographer website.",
      "Select Home in the portfolio header to return to that website, or Gallery grid to browse its public portfolios.",
      "Home appears after the photographer website has a public PhotoView.io address; an unpublished portfolio continues to show Gallery grid only.",
    ],
    keywords: ["home button", "home link", "no home", "missing home", "back to home", "portfolio navigation", "navigate portfolio"],
  },
  {
    title: "Hiding and showing photos",
    summary: "Hidden photos stay in the portfolio for the subscriber but are not shown publicly.",
    details: [
      "Use Hide on a photo to keep it in the subscriber dashboard while removing it from public views and share flows.",
      "Hidden photos appear greyed out and marked Hidden in tiled view, with an Unhide control.",
      "Hidden photos still count toward storage because the files remain recoverable.",
    ],
    keywords: ["hide", "show", "hidden", "unhide", "not public", "visibility"],
  },
  {
    title: "Captions and file names",
    summary: "Each portfolio can show captions, file names, or no text beneath photos.",
    details: [
      "Open Settings, choose Portfolio, select the portfolio you want to change, then select any combination of Title, Caption, and File name under Photo display text. Clear all three choices when no text should appear. Title displays Lightroom Title metadata; Caption displays Lightroom Caption or Description metadata.",
      "To remove a label such as Sloss-4.jpg, clear all three Photo display text checkboxes. The filename row disappears from both the public portfolio and website portfolio cards, including Scroll Stack.",
      "Captions can be entered per photo inside a portfolio or from the Library details pane.",
      "If caption mode is on and a photo has no caption, no placeholder text is shown.",
      "If text display is turned off, no empty caption space is reserved.",
    ],
    keywords: ["caption", "file name", "filename", "remove the file name", "remove file name", "remove filename", "hide file name", "hide filename", "displayed images", "text", "labels", "nothing", "library"],
  },
  {
    title: "Website-wide photo file names",
    summary: "One website setting can hide filename labels across every portfolio on desktop and mobile.",
    details: [
      "Open My Website, expand Template controls, turn on Hide photo file names, then save and publish the website. The dashboard bell also identifies this control as a new feature.",
      "This website-wide setting overrides File name labels for every website portfolio and template on desktop and mobile.",
      "Captions and portfolio titles still display, and the original filenames remain unchanged in the dashboard and media records.",
      "The setting affects website displays only; each standalone public portfolio keeps its own Photo display text choice.",
    ],
    keywords: ["universal", "website-wide", "all portfolios", "every portfolio", "desktop mobile", "disable file names", "hide file names everywhere", "website filenames", "global filenames", "new feature", "template controls"],
  },
  {
    title: "Prevent right-click image saving",
    summary: "One website setting can block the image right-click menu across every portfolio.",
    details: [
      "Open My Website, expand Template controls, turn on Prevent right click to copy image, then save and publish the website.",
      "The setting applies to portfolio images throughout that website on desktop and mobile without changing or deleting the originals.",
      "Right-click prevention discourages casual saving, but no public website can prevent screenshots or a determined visitor from retrieving an image delivered to their browser. Use display-sized images and watermarks when stronger deterrence is needed.",
    ],
    keywords: ["right click", "right-click", "copy image", "save image", "prevent copying", "protect photos", "image theft", "all portfolios", "every portfolio", "website-wide", "template controls"],
  },
  {
    title: "Info pane",
    summary: "The portfolio info pane adds optional visitor-facing context beneath the public photo viewer.",
    details: [
      "When shown, visitors see location, date, time, and notes on the public portfolio page beneath the photo viewer.",
      "Open by default starts the Info panel open for visitors, who can still hide and reopen it.",
      "When hidden, that entire visitor info panel is removed.",
      "The info pane is portfolio-specific, so each portfolio can have different context.",
    ],
    keywords: ["info", "info pane", "location", "date", "time", "notes", "show info", "hide info", "open by default", "default open"],
  },
  {
    title: "Mobile viewing",
    summary: "Mobile viewing is designed around full-screen photos, swipe navigation, and clean controls.",
    details: [
      "On mobile, viewers can swipe left or right through photos in the subscriber-selected order.",
      "Visible left and right controls are also available for users who prefer tapping.",
      "Hidden photos are not included in the mobile viewer.",
    ],
    keywords: ["mobile", "phone", "swipe", "lightbox", "left right", "fullscreen", "full screen"],
  },
  {
    title: "Mobile importing",
    summary: "Mobile import helps subscribers choose photos from a phone, review thumbnails, and create a clean portfolio.",
    details: [
      "Open Settings, choose Imports, then select Phone from the import choices across the top to start the mobile-friendly upload flow.",
      "The mobile import flow reviews thumbnails in batches so the subscriber can choose only the photos they want before creating the portfolio.",
      "After importing, use the new portfolio to choose the cover, hide weak images, caption photos, and drag the presentation order.",
      "Use Library after import for faster cross-portfolio tagging, search cleanup, and bulk hide/show actions.",
    ],
    keywords: ["mobile import", "phone import", "import from my phone", "import photos from my phone", "iphone", "android", "thumbnails", "batch", "choose photos"],
  },
  {
    title: "Mobile companion links",
    summary: "The Mobile page creates a phone-friendly companion containing only the portfolios the subscriber chooses.",
    details: [
      "Open Settings, then Mobile, and choose the portfolios that should appear in the companion.",
      "Copy or send the generated link to the phone that will use it. The link opens a clean mobile presentation without exposing unselected portfolios.",
      "On iPhone, open the link in Safari, choose Share, then Add to Home Screen. On Android, open it in Chrome, open the browser menu, then choose Add to Home screen or Install app.",
      "The home-screen icon is a shortcut to the hosted PhotoView.io companion, not a separate App Store or Google Play download.",
      "Tap a companion portfolio to open its first presentation photograph full screen, use swipe or arrows, and use the upper-left Back to all portfolios control. After changing the included selection in Mobile settings, use the newly generated link and update the saved shortcut; old links retain their selection.",
    ],
    keywords: ["mobile companion", "mobile companion link", "install mobile companion", "phone home screen", "add to home screen", "install app", "send to phone", "mobile link"],
  },
  {
    title: "Portfolio access and visitor controls",
    summary: "Settings can protect an entire Gallery, one Portfolio, or both, with optional emailed two-factor verification.",
    details: [
      "Open the portfolio and choose Hide portfolio in its top action bar. This changes a Public portfolio to Private link without deleting its photos.",
      "Choose Show portfolio in the same place to return a Private link portfolio to the public portfolio grid.",
      "Open Settings, then Portfolio for password, two-factor verification, downloads, favorites, labels, and watermark controls.",
      "Gallery protection appears first. Turn it on to require one Gallery password before visitors can open any Portfolio assigned to that Gallery. The original My Gallery can be protected the same way as a named Gallery.",
      "A Gallery can use password-only access or require email two-factor verification. With two-factor turned on, a visitor enters the password and an email address, then enters the six-digit code PhotoView.io sends to that inbox. Codes expire after 10 minutes.",
      "Portfolio Access remains independent. Private link keeps the Portfolio unlisted but accessible through its secure URL. Password adds a Portfolio-specific gate. Public makes it discoverable from the subscriber's public grid. Existing client-portal portfolios keep their protected workflow.",
      "A password-protected Portfolio can also require its own emailed two-factor code. If both the containing Gallery and Portfolio are protected, visitors complete the Gallery gate first and the Portfolio gate second.",
      "Saved passwords are never displayed again and are stored only as salted hashes. Leave the replacement field blank to keep the current password, or enter a new password of at least 8 characters to replace it.",
      "Downloads controls whether visitors see portfolio download actions. Turning it off does not delete originals or prevent the subscriber from downloading their own files.",
      "Let visitors favorite images controls the Favorite action for that portfolio.",
      "Cover behavior, photo labels, and text or custom-image watermarks are configured on the same Portfolio page and save with Settings.",
    ],
    keywords: ["hide portfolio", "show portfolio", "hide portfolio without deleting", "gallery password", "protect gallery", "portfolio access", "visitor controls", "private link", "password portfolio", "two factor", "2fa", "email code", "verification code", "public portfolio", "client portal", "portfolio downloads", "allow downloads", "visitor favorites", "portfolio privacy"],
  },
  {
    title: "Sharing portfolios and photos",
    summary: "Subscribers can share the full portfolio grid or one specific portfolio; public gallery share buttons always share the complete current gallery.",
    details: [
      "Use Sharing settings to choose the share target and copy the generated link.",
      "Generated Sharing links use an opaque, unguessable security token instead of exposing the subscriber or portfolio name in the address. PhotoView.io validates the token and maps it to the exact full grid, portfolio, or photograph selected; changing characters in the token makes the link invalid.",
      "A Private link stays out of public portfolio directories and requires its valid secure link. A Password Portfolio requires both the secure link and its password, plus an emailed code when two-factor is enabled. A Public Portfolio remains intentionally discoverable unless its containing Gallery has protection enabled.",
      "After Copy is clicked successfully, the control changes to a checkmark and Copied so the subscriber knows the complete secure link reached the clipboard.",
      "Social buttons appear when the subscriber has configured those social accounts in Social Settings. Enter an @handle, a plain handle, or a full public profile URL; PhotoView.io converts handles into the appropriate platform link when the field is left or the settings are saved.",
      "For LinkedIn company pages or other uncommon account addresses, paste the complete public URL rather than a handle.",
      "On a public gallery, Share gallery opens a preview showing exactly what social platforms receive: one cover/social preview image, the portfolio title, and a link to the complete gallery.",
      "Facebook, LinkedIn, and X do not receive every gallery image as a social-media album. They receive the gallery link and ordinarily show one link-preview image; anyone who opens the link can browse every visible image in that gallery.",
      "The public gallery header does not currently publish the displayed photo as a standalone social-media photo. Use the gallery-level controls when the intended destination is the complete portfolio.",
      "QR code opens a PhotoView.io panel with a scannable version of the same gallery link. Download or print it for signs, handouts, business cards, or another screen; a visitor scans it with a phone camera and taps the link to open the complete gallery.",
      "When viewing the QR code on the same phone that should open the gallery, use Copy link or another share option instead of trying to scan the phone's own screen.",
      "Hidden photos are not displayed or shared publicly.",
    ],
    keywords: ["share", "link", "social", "social handle", "account handle", "facebook", "linkedin", "instagram", "pinterest", "copy", "qr", "qr code", "preview", "cover", "one photo", "whole gallery", "complete gallery"],
  },
  {
    title: "Running an automated social media campaign",
    summary: "The Social Scheduler designs, reviews, schedules, and publishes selected portfolio photographs to eligible connected social accounts.",
    details: [
      "Open Settings, then Scheduler. To follow the guided version, select Take a Tour and choose Run a social campaign.",
      "Choose the portfolio that contains the photographs for this campaign. A saved social plan belongs to that portfolio, so different portfolios can keep different designs, audiences, messages, and schedules.",
      "Start in Design the campaign. Choose Original photo, Gallery spotlight, Editorial story, Client invitation, or Print launch, then edit the campaign name, headline, supporting text, call-to-action label, and destination link.",
      "Campaign direction is a private planning note. It helps the subscriber record the purpose and intended viewer action, but it is never included in the published post.",
      "Show PhotoView.io branding adds a small signature to designed posts. Turn it off when the photograph or campaign should carry only the subscriber's identity.",
      "Designed campaign images are rendered at 1200 by 1200 pixels. Original photo publishes a clean square crop without a graphic overlay; the other templates create a finished campaign image around the selected photograph.",
      "Enter a complete destination beginning with http:// or https:// when the campaign should lead to a booking page, inquiry form, print offer, event registration, article, or another approved destination. When no custom destination is entered, the public portfolio link can be used as the fallback.",
      "Choose the exact visible photographs to include. The queue follows the selected photographs in portfolio order, always skips hidden work, and stops after the final selected image unless Repeat is enabled.",
      "Choose one to three posts per publishing day, the number of days between publishing days, the hourly spacing between same-day posts, the local date and time for the first post, and the timezone shown in Scheduler.",
      "Use Repeat only for an ongoing evergreen campaign. Leave it off for launches, client invitations, events, limited releases, and any campaign that should end after the last selected photograph.",
      "Edit an individual queued caption when one photograph needs different context. Campaign copy and the chosen destination still remain available as the consistent series message.",
      "Use the queue preview to confirm every designed image, caption, destination link, selected account, and exact posting time before activating the campaign.",
      "Save plan stores the campaign as a draft and never publishes anything. Activate publishing creates the delivery queue only after the plan is valid and at least one eligible account is connected and selected.",
      "Direct scheduled publishing currently supports eligible Facebook Pages and Instagram Professional accounts connected through Meta. Personal Facebook profiles and personal Instagram accounts are not eligible for these publishing APIs.",
      "Choose Connect Facebook and Instagram to open Meta's OAuth consent screen. PhotoView.io can discover multiple eligible destinations returned by Meta, and the subscriber can select every connected account that should receive the campaign.",
      "A social connection stores an encrypted, revocable access token. PhotoView.io never asks for or stores the subscriber's Facebook or Instagram password.",
      "Public social-profile URLs entered in Social Settings are for profile links and manual sharing; they do not authorize automatic publishing. An account must appear as Connected in Scheduler before it can receive scheduled posts.",
      "After activation, Recent delivery activity shows pending, processing, published, failed, retried, or canceled deliveries. Platform post identifiers are recorded when the provider returns them.",
      "Pause publishing to stop unpublished deliveries while keeping the plan. Disconnect an account to revoke it inside PhotoView.io and cancel its pending deliveries; the subscriber can reconnect later through Meta.",
      "PhotoView.io retries temporary publishing failures. If a connection expires, a permission changes, or a platform rejects an image or caption, review Recent delivery activity, reconnect the account when requested, correct the plan, and activate again.",
      "The destination URL is included in post text, but each platform controls whether links are clickable and how previews appear. Always review the platform's final post after the first campaign delivery.",
    ],
    keywords: ["schedule", "scheduler", "social automation", "campaign", "campaign tutorial", "post design", "template", "original photo", "gallery spotlight", "editorial story", "client invitation", "print launch", "call to action", "destination link", "posts per day", "spacing", "timezone", "queue", "publish later", "activate publishing", "save plan", "pause", "repeat", "connect account", "connect multiple", "connect multiple facebook and instagram accounts", "oauth", "facebook page", "instagram professional", "multiple accounts", "delivery history", "failed post", "retry"],
  },
  {
    title: "Embedding portfolios",
    summary: "Use PhotoView.io as a central image dashboard for selected photographs, one portfolio, several portfolios, or a complete collection embedded across consumer, business, and Shopify websites.",
    details: [
      "Open Settings, then Sharing. Under Create an embed, use the tabs at the top to keep separate saved embed profiles for different pages or placements. Choose New embed whenever you need another profile.",
      "Give each embed a clear name, such as Main-store homepage, Summer collection, Brand site About page, or Dealer site gallery. Every tab remembers its own selection and generated code after Settings is saved.",
      "Inside the active tab, choose a selection of photographs, one portfolio, a selection of portfolios, or the entire portfolio collection.",
      "Portfolio embed permission applies only to the portfolio currently selected in Portfolio settings. Turning it off excludes that portfolio anywhere an embed would otherwise include it; it does not limit every embed to that portfolio.",
      "Reuse the same iframe code on several websites when every placement should show the same live selection. Create separate saved embed profiles when a homepage, collection page, product story, brand site, or partner site needs different work.",
      "For a Shopify theme that offers a Custom Liquid section, paste the iframe there through the theme editor. If the theme does not offer that section in the intended template, use the theme's supported code workflow or ask a Shopify developer. Preview desktop and mobile before publishing.",
      "Embeds remain hosted by PhotoView.io. One visibility or ordering change in the PhotoView dashboard updates every placement that references the affected live embed; there is no need to replace the iframe code. Hidden photographs are never included.",
      "A Smart Folder can feed finished exports into the portfolio behind an embed. When the upload is public and visible, every website using that live selection can reflect it automatically.",
      "Outside websites receive the public presentation only. They do not receive PhotoView dashboard access, editing controls, private portfolios, or client-portal content.",
      "For security, only portfolios set to Public can be embedded. Private link, Password, and client-portal portfolios remain unavailable through readable embed URLs and must use their protected viewing flow.",
      "Use embed controls when a subscriber wants PhotoView.io presentation without replacing their existing website.",
    ],
    keywords: ["embed", "iframe", "website", "existing website", "shopify", "shopify gallery", "custom liquid", "consumer website", "multiple websites", "central image dashboard", "one click update", "code", "portfolio grid", "embed photo", "embed one portfolio", "embed multiple portfolios", "embed all portfolios", "embed permission", "embed tabs", "embed profile", "multiple embeds", "multi-site embeds"],
  },
  {
    title: "Responsive website width",
    summary: "Template Controls lets each subscriber choose an adaptive reading width or a full-screen website layout.",
    details: [
      "Open My Website, expand Template controls, and find Content width below the color controls.",
      "Choose Adaptive Width for a centered layout with a comfortable maximum width on large displays. It automatically expands to the available space on phones and tablets.",
      "Choose Full Screen when the website should use the available browser width. PhotoView.io still keeps safe margins on small screens so text and controls do not touch the edges.",
      "The width choice applies consistently to the website header, page content, Live Canvas, Preview, and published website. It does not crop or stretch the photographs themselves.",
      "Use the desktop and mobile canvas buttons to compare the result before publishing. Both modes remain responsive; the choice mainly changes how much horizontal space is used on larger screens.",
    ],
    keywords: ["adaptive width", "full screen", "full width", "website full width", "make my website full width", "website width", "content width", "responsive website", "screen size", "mobile width", "desktop width", "edge to edge"],
  },
  {
    title: "Scroll Stack portfolio cards",
    summary: "Scroll Stack uses compact editorial portfolio cards with the name and action above a full-width photograph.",
    details: [
      "Each card places its sequence number, portfolio name, short description, and View portfolio action in a compact header above the image.",
      "The full-width photograph sets the card's natural height, eliminating the tall empty text panel used by the earlier split layout.",
      "Cards continue to stack while visitors scroll on desktop, and they flow naturally as compact cards on phones.",
      "The same layout appears in Live Canvas, Preview, and the published website.",
    ],
    keywords: ["scroll stack cards", "portfolio card", "portfolio name above image", "view portfolio button", "shorten portfolio card", "shorter portfolio block", "wastes less space", "reduce empty space", "wasting space", "too tall", "card layout"],
  },
  {
    title: "Website image frames",
    summary: "Template controls can remove the gold box around the Hero and other website images or replace it with another frame treatment.",
    details: [
      "Open My Website → Template controls.",
      "Under Image frame, choose None.",
      "Select Save changes.",
      "Line thickness changes the selected frame from 1 to 16 pixels. It is disabled when None is selected because no frame is being drawn.",
      "Image frame is a site-design setting rather than a Hero-only setting. Changing it can update the Hero, portfolio displays, and other framed website images together.",
      "The gold highlight that appears around a selected control inside the builder is an editing indicator and is not part of the published website. Use Preview to confirm the visitor-facing result.",
    ],
    keywords: ["gold box", "gold border", "gold frame", "remove the gold box around my hero image", "remove gold box around hero image", "remove the frame from the hero image", "remove frame from hero image", "frame around the hero image", "frame around hero image", "get rid of the frame", "remove frame", "remove image frame", "hero border", "hero frame", "image frame", "none", "line thickness", "print mat", "shadow"],
  },
  {
    title: "Custom website pages",
    summary: "Subscribers can add, name, arrange, and publish up to five independent custom pages.",
    details: [
      "Open My Website and look under Additional pages in the Build your site menu. Choose Add page to create a new independent page.",
      "Use custom pages for workshops, services, press, licensing, project statements, client information, or any subject that does not fit a standard PhotoView.io page.",
      "Each custom page keeps its own title, body text, visibility, navigation label, headline alignment, and top-menu or footer placement.",
      "Open any custom-page card to edit it. Its page number shows how many of the five available custom pages are in use.",
      "Use the page eye and navigation controls to decide whether visitors can see the page and where its link appears. Preview the page before publishing.",
      "Removing a custom page requires confirmation and removes that page's saved website content; it does not delete photographs or portfolios.",
      "An existing subscriber's original Custom page is preserved as the first custom page when the expanded page system is introduced.",
    ],
    keywords: ["custom page", "custom pages", "add page", "additional pages", "five pages", "5 pages", "workshop page", "services page", "press page", "licensing page", "extra website page", "remove custom page"],
  },
  {
    title: "Accordion story",
    summary: "Accordion story is an optional, template-independent website section for presenting a story or process as two to six visual chapters.",
    details: [
      "Open My Website and expand Accordion story in the left Build your site menu. It is separate from the regular About page, Intro text, and other story or text content.",
      "Turn on Show on website to display the section. Turning it off later hides the complete accordion without deleting the section heading, chapter titles, stories, order, or selected images.",
      "Section heading names the complete experience. Examples include My story, Our process, The journey, Behind the photographs, or How it began.",
      "Each chapter has a Tab title, Story, and optional Image from portfolio. The tab title is the short label visitors click; the Story field contains the writing revealed when that chapter opens.",
      "Origin is only starter text meaning where the story began. It has no special PhotoView function and can be renamed to The beginning, Inspiration, Early work, Finding my style, Today, or anything else.",
      "Choose a portfolio to use its cover as the chapter image. PhotoView displays that image full-frame without cropping. Choose No image for a text-only chapter.",
      "Accordion story supports two to six chapters. Use the up and down arrows to change their sequence, Add chapter to create another one, and the trash button to remove a chapter.",
      "On desktop, the active chapter opens into a wide image-and-text page while the other chapter titles remain visible as narrow vertical tabs. On phones, the same content automatically becomes a stacked accordion.",
      "Accordion story works with every website template and inherits the active template's colors and typography. The same content appears in Live Canvas, Preview, and the published website.",
      "Choose Take a Tour in My Website and select Create an Accordion story for a complete guided walkthrough. Use Desktop Preview and Mobile Preview before saving or publishing.",
    ],
    keywords: ["accordion story", "accordion pages", "my story accordion", "origin", "origin tab", "chapter", "chapters", "chapter story", "visual story", "story tabs", "interactive story", "our process", "the journey", "create an accordion story", "how does origin work"],
  },
  {
    title: "Multiple website backgrounds",
    summary: "Save up to 12 website background images and switch among them without uploading the same files again.",
    details: [
      "Open My Website, expand Template controls, and find Background image.",
      "Choose Upload background for the first image. After one is saved, the button becomes Add background so you can build a reusable collection of up to 12 images for that website.",
      "Select any saved thumbnail to make it the current background. Switching images does not delete the others.",
      "Choose Solid or Use solid color for a color-only design. PhotoView hides the active image but keeps every uploaded background ready to select again.",
      "Screen back fades the selected image toward the website background color. At 0% the image is fully visible; at 100% only the color remains.",
      "Brightness changes how light or dark the selected background appears without modifying the uploaded file. The same saved settings appear in Live Canvas, Preview, and the published website.",
      "PhotoView keeps the 12 most recently uploaded backgrounds with the website. Adding another after the collection is full removes the oldest unused library entry, not the original image from a subscriber portfolio.",
    ],
    keywords: ["multiple backgrounds", "multiple background images", "saved backgrounds", "background library", "switch background", "reuse background", "solid background", "use solid color", "add background", "screen back", "background brightness", "12 backgrounds"],
  },
  {
    title: "Managing multiple websites",
    summary: "Create unlimited website drafts for free, then activate each additional public website for a $1.29 monthly equivalent.",
    details: [
      "Select My Website in the dashboard menu, then choose the website you want to edit from the dropdown. The selected website name stays visible at the top of the builder.",
      "To create another one, open Settings, My Websites. Enter a name, choose Create free draft, then choose Edit website to build, save, and preview it; drafts have no public URL or charge.",
      "Return to My Websites, enter its PhotoView.io address under Activate this website, and choose Activate for $1.29/month. Lifetime accounts first choose $1.29 monthly or the displayed prorated annual balance, then complete Stripe Checkout. PhotoView assigns the URL only after activation succeeds.",
      "A PhotoView.io address must use 1 to 63 lowercase letters, numbers, or hyphens and cannot already be in use.",
      "Regular paid accounts keep the add-on on their existing monthly or annual billing cycle. It appears on the next renewal and creates no separate prorated payment today.",
      "For a lifetime account, monthly starts a separate monthly website subscription. Annual charges the displayed balance through the account anniversary and then renews at $15.48 per year.",
      "After activation, open the website and use Address to connect an optional custom domain. The subscriber supplies and pays for the domain; the included PhotoView.io address continues to work at no extra charge.",
      "Deleting an additional website stops public access immediately and removes its add-on quantity from the next renewal. Storage usage and storage charges remain separate from website add-ons.",
    ],
    keywords: ["multiple websites", "more websites", "second website", "third website", "additional website", "new website", "website draft", "activate website", "activate another website", "publish another website", "how do i activate", "my websites", "website price", "1.29", "lifetime website billing", "monthly or annual", "separate domain", "separate website address", "no url", "website url"],
  },
  {
    title: "Website address and custom domain",
    summary: "Use Address in the selected website's builder to change its PhotoView.io URL or connect a domain you already own.",
    details: [
      "Menu path: open My Website from the left dashboard menu, choose the website you want to edit from the website dropdown, then select Address in the builder's top toolbar.",
      "The website must be activated before you can connect a purchased custom domain. In Address, use Website address for the included name.photoview.io URL, or use Purchased custom domain for an address such as example.com or www.example.com.",
      "For a purchased domain, enter only the domain name without https:// or a page path, then select Connect domain. Use Set up automatically when it appears; otherwise add the exact A, CNAME, or TXT records shown at your DNS provider.",
      "Return to Address and select Check connection until both Ownership verified and DNS points to PhotoView pass. PhotoView also connects the matching root or www address and redirects it to the version you chose.",
      "Your included name.photoview.io address remains available while the custom domain is being configured and after it is connected.",
    ],
    keywords: [
      "custom url",
      "custom website url",
      "custom domain",
      "connect domain",
      "connect my domain",
      "domain setup",
      "own domain",
      "purchased domain",
      "website address",
      "website url",
      "change website url",
      "where is address",
      "where is domain setup",
      "vanity url",
      "dns setup",
    ],
  },
  {
    title: "Building a photographer website",
    summary: "My Website lets subscribers build a simple photographer website around their PhotoView.io portfolios.",
    details: [
      "Open My Website from the left dashboard menu to build a website around the portfolios already in PhotoView.io.",
      "The compact builder toolbar keeps Dashboard, page Focus, desktop and mobile canvas buttons, Hints, Ask AI How To, Take a Tour, theme, Save changes, and Address in one row. Preview stays available in the sticky Live Canvas header while you work.",
      "Site templates appear in a horizontal filmstrip above the workspace. The selected template is marked In use, and choosing another template keeps the subscriber's content while changing its presentation.",
      "The left Build your site menu starts with Website identity and Template controls, followed by expandable page cards. On a narrow screen, this menu stacks above the Live Canvas.",
      "Accordion story appears in its own collapsible box below Template controls. Enable it to add a template-independent sequence of two to six image-and-text chapters; on desktop it uses vertical page tabs, while phones receive a stacked accordion.",
      "Open Website identity to enter the photographer or studio name shown in the header, upload an optional PNG, JPG, WebP, or AVIF logo, or hide the identity without deleting it. The same header appears in the Live Canvas, Preview, and published website.",
      "Open Template controls to choose Adaptive Width or Full Screen. Adaptive Width keeps a comfortable desktop reading width and automatically fills smaller screens; Full Screen uses the available browser width while retaining safe mobile margins. The same panel also adjusts colors, saved background images, Screen back, Brightness, font style, global site font size, image frame, line thickness, and image shape. The font-size slider works with every font choice and scales navigation, body copy, captions, and standard headings; specialized Hero headlines retain their separate Hero size control. Upload multiple backgrounds, select any saved thumbnail, or choose Solid to show only the background color without deleting your saved images. The Live Canvas updates as settings change.",
      "Use the Gallery wall template when the website should behave like a clean visual index: title and navigation on top, then a large grid of selected portfolio cover images.",
      "Use Editorial story for an edge-to-edge cover photograph followed by a large project title and narrative introduction. Visitors can move between selected portfolios, open the full story index, and switch between Story and Grid views.",
      "Use Cinematic chapters for a dark, full-screen image stage with previous and next chapter controls. Visitors can switch between a single Frame and a Contact sheet, while the chapter strip keeps related portfolios close at hand.",
      "Use Museum index for a quiet exhibition-catalog presentation with a project list, precise single-image viewing, and generous space for captions and statements.",
      "Use Editorial rail for a fixed identity column beside a large full-frame photograph. Its Signature rail controls can move the rail left or right, change it between narrow, standard, and wide, and use a light or dark treatment. Masonry journal creates a dense mixed-orientation wall that preserves every image shape, while Dark filmstrip creates a cinematic full-frame project viewer with thumbnails underneath.",
      "Use Gallery room to stage one selected photograph in a real interior. Choose Warm modern, Wood minimal, or Quiet bedroom; choose Small, Medium, or Large artwork; and choose a black, white, natural-wood, or frameless presentation. The original photograph remains uncropped, visitors can switch to an unobstructed Artwork view, phones open in Artwork view, and the room preview is clearly identified as illustrative rather than exact print scale.",
      "Use Coral panorama for an oversized studio identity, spare coral navigation, and a horizontally scrolling two-row contact sheet. Visitors can click any image to enter the two-image viewer, then use the persistent grid, expand, previous, and next controls.",
      "Use Kinetic headline for an oversized scrolling title over the opening photograph, Atelier split for a luxury two-panel studio presentation, or Triptych stage for three edge-to-edge photographs that visitors can advance together.",
      "In Atelier split, Home Hero Left heading controls the large words. Headline alignment moves the headline, optional Story label, and body copy left, center, or right. Vertical position moves that complete text group to the top, middle, or bottom of the dark panel. The Headline size slider scales down from the template's intended maximum at 140%. The small top label is blank by default; turn on Show story label and enter Story label text only when you want one.",
      "Use Commercial casebook for labeled client projects, Studio split for a fixed dark identity beside a rounded image stage, or Swiss sequence for a precise asymmetric editorial flow.",
      "In Studio split, the Home Hero Left heading controls the large words in the dark panel. The optional Story label is blank by default; add one only when the design needs a small label above the heading.",
      "Studio split and other full-size website stages preserve the complete photograph without cropping. PhotoView.io only uses crop-style presentation for compact thumbnails and cover cards where the full image is also available to open.",
      "In Kinetic headline, PhotoView measures the rendered title and available screen width to create a seamless adaptive loop. The outgoing final letters remain visible at the left edge as the accessibility-hidden continuation begins at the right, so the stage never becomes completely empty even when the title length changes. Use Vertical position to place it at the top, middle, or bottom; horizontal alignment is intentionally hidden because it does not apply to scrolling copy. Headline size runs from 20% to 140%, Headline color also updates the template accent, and Headline font offers Clean, Editorial, Classic, and Mono choices. Scroll speed runs from a slower 50% crawl to a faster 200% pass. Center slowdown runs from 0% constant motion to a pronounced 100% slow zone through the middle.",
      "Top, Middle, and Bottom Hero positioning is shared by standard website templates, Scroll Stack, Atelier Split, Studio Split, Kinetic Headline, Dark Filmstrip, Editorial Story, Cinematic Chapters, and Museum Index. Image-led templates without a positioned Hero-copy block do not show placement controls.",
      "Use Object stage for a floating collection of product or still-life images, Specimen wall for a quiet archival grid with hover labels, Quiet sequence for one photograph at a time with an optional thumbnail index, or Acclaim portfolio for a central image and restrained navigation.",
      "Kinetic headline automatically stops its scrolling animation when a visitor has reduced motion enabled in their device or browser settings.",
      "Editorial story, Cinematic chapters, and Museum index use the same selected PhotoView.io portfolios and captions. Changing among them preserves the subscriber's content while changing the story-navigation and viewing presentation.",
      "The Build your site menu mirrors the Live Canvas. Its Home page blocks—Hero, Film strip, Intro text, Featured work, and All portfolios—are always visible in canvas order, followed by the additional website pages. Open any block or page to edit it, use its eye control to show or hide it, and use the grab bar to change its order.",
      "To arrange portfolios on the opening page, open My Website and expand Portfolio sequence above Home page blocks. This control is available with every template, including Quiet sequence and fully custom layouts. Drag portfolios into place, or use Move up and Move down for keyboard and touch-friendly control. The order is saved in Preview and the published website, and newly created portfolios are added to the end automatically.",
      "Use Text block or Portfolio grid at the top of Home page blocks to break a long homepage into subjects such as Portraits, Landscapes, Travel, or Products. A Portfolio grid can show all public portfolios, one automatically synchronized Gallery, or portfolios chosen manually. Use Add Gallery sections to create one synchronized grid for each selected Gallery in a single step. Drag custom blocks between the other Home blocks, hide them without deleting their content, or remove them when they are no longer needed.",
      "To add an email opt-in, open My Website, find Home page blocks, and select Email signup form. Paste the form embed code or hosted form link from AWeber, Mailchimp, GetResponse, Kit, ActiveCampaign, Drip, Constant Contact, MailerLite, or GoHighLevel. Add an optional heading and supporting text, then save and preview. The block works with every website template, including Fully Custom. The email provider continues to manage contacts, confirmations, autoresponders, and unsubscribe settings. For guided help, open Take a Tour and choose Add a lead capture form.",
      "Only the narrow grab bar reorders a Home page block. Sliders, text fields, and other controls inside an open block remain dedicated to editing. Every open block or page has a Close section button at both the top and bottom, so you do not need to scroll back to the beginning.",
      "Body text fields stay visible and editable even when Show body text is turned off. A Hidden on website badge makes the state clear; edit the saved copy first, then turn visibility on when it is ready for visitors.",
      "Every editable section headline has its own Left, Center, and Right alignment control. The setting is saved per section and matches in the Live Canvas, Preview, and published website.",
      "Every non-Hero section headline also has a Headline text size slider from 50% to 150%. It changes only that section's heading, updates the Live Canvas while you drag, and saves the same result for Preview and the published website. Custom pages keep their own independent headline sizes.",
      "Each expanded page card contains its headline, body, images, visibility, navigation, and section-specific options while the result remains visible in the Live Canvas.",
      "For About, Trips, Articles, Contact, What's in My Bag, or any custom page, turn on Show navigation link and choose Show at top, Show at bottom, or Show at top and bottom. Top links appear in the website header; bottom links appear in the website footer; the Both choice repeats the same working link in both places. Existing websites keep their links at the top unless the subscriber changes them.",
      "Every published subscriber website footer links to PhotoView.io Terms, Privacy, and Copyright & DMCA as platform policies. It also explains that the subscriber is solely responsible for their website content and that PhotoView.io provides the publishing platform. Subscriber-selected bottom navigation links appear above that notice.",
      "To change the footer height, open Template controls and choose Compact, Standard, or Spacious under Footer size. Compact reduces vertical padding and gaps while preserving navigation, PhotoView attribution, and required policy links. The choice updates Live Canvas immediately and is saved for Preview and the published website.",
      "To add a direct return link in the website footer, open Template controls and turn on Include Home in footer. This adds Home before the other footer links without changing the top menu.",
      "Click a section in the Live Canvas to open its matching controls in the Build your site panel. A highlighted message confirms which section is being edited.",
      "Hero video playback is paused inside the builder so editing does not repeatedly retrieve the video. Use Preview to verify motion and looping exactly as visitors will see it; Preview and the published website still play the video.",
      "Every control in the website-builder toolbar identifies itself on hover or keyboard focus. These toolbar labels always remain available; the Highlights switch controls the sectional highlighting and additional guidance displayed inside the Live Canvas.",
      "To turn sectional highlighting off or on: open My Website, find Highlights in the toolbar above the Live Canvas, and select the switch. PhotoView remembers the choice on that browser. When Highlights is on, point to a headline, paragraph, image, gallery, or page section to see what controls it; Show me opens the correct page card and setting.",
      "Select Take a Tour when you want guided setup. Choose a tour such as first website, homepage, portfolio presentation, About and Contact, equipment, or publishing; or describe the outcome in your own words so AI can choose the shortest appropriate tour.",
      "Tours use AI only to interpret the subscriber's goal. Every tour step and Show me destination comes from PhotoView.io's verified control map, so the assistant cannot invent builder settings.",
      "Open the PhotoView Help Center at /tutorials for the illustrated Build your website series. The original website-building lessons cover the editor, templates, identity, homepage structure, Hero, Featured Work, custom sections, About, desktop and mobile review, and publishing.",
      "Choose the overall template from the filmstrip, then open Template controls to choose Adaptive Width or Full Screen and set the site background color or upload your own background images, text color, accent color, font style, global site font size, image frame, line thickness, and image shape. The font-size slider works no matter which font you select. PhotoView saves up to 12 recent backgrounds for the website. Select a thumbnail to reuse it, or choose Solid to hide the image without removing it from the saved collection.",
      "To choose the Hero media, open the standalone Hero block in the left menu. The Hero can use the first featured portfolio cover, a specific portfolio cover, a visible Library photo, an uploaded image, or one MP4 video up to 200 MB and 90 seconds. Hero video plays silently on a loop, uses a poster image while loading, and counts toward storage.",
      "When a Hero photo or video does not fill its frame, the uncovered space uses the current website background color or background image instead of black.",
      "Open the standalone Hero block and use Headline size to shrink or enlarge the overlay title from 20% to 140%. The Live Canvas, Preview, and published website use the same container-relative sizing rule, so the title keeps the same visual proportion.",
      "Featured work is a standalone Home page block in the left menu, not part of Hero. Open it to choose featured portfolios and a slideshow, thumbnail grid, film strip, or cover-card layout. Use its eye control to remove it from the website without deleting any portfolio.",
      "Film strip is a separate movable Home page block. Open My Website, expand Film strip under Home page blocks, choose the source portfolio from the Portfolio menu, and set the number of previews. The selected portfolio name becomes the Film strip heading automatically. Turn the block on with its eye control, then drag it below the Hero or anywhere else among the Home blocks. Its previews preserve each photograph's full frame.",
      "Use the grab bars beside page cards to change their order in the website navigation. The Live Canvas updates immediately.",
      "Under Image frame, use the Line thickness slider to control how thick the frame border appears around website images.",
      "To remove the gold box around the Hero or any other website frame, open Template controls, find Image frame, and choose None. Image frame is a shared site-design setting, so the change can affect other framed website images too.",
      "For the About page, expand About me in the left menu to adjust the biography independently with the Bio text size slider, or upload an optional photo or short introduction video. About video accepts MP4 or MOV up to 200 MB and 90 seconds; MOV is prepared as a web-compatible MP4 before upload. The video is paused in Live Canvas and uses visitor playback controls in Preview and on the published website. If both are saved, the video is shown and the photo becomes its poster and fallback. Remove the video to return to the photo. With neither one, the About page uses a clean text-only layout.",
      "The About button defaults to Get in touch and opens the Contact page. Change its label and destination under About me when it should open another website page, a portfolio section, a booking page, or another secure web address. The button is intentionally inactive inside the editable Live Canvas, but it works in Preview and on the published website.",
      "For What's in My Bag, expand its page card and use the Equipment controls, or select the section in the Live Canvas. Camera bodies, favorite lenses, and travel accessories each support multiple products with a name, note, optional product image, and optional product or affiliate link. Blank products are never published.",
      "Quick add gear asks whether the subscriber has an affiliate account and which retailer it belongs to. Supported choices include Amazon, B&H Photo, Adorama, Best Buy, Walmart, KEH Camera, MPB, Moment, and eBay. Choose Another retailer and enter its website when an affiliate program is not listed.",
      "List camera bodies, lenses, and accessories in plain English, one per line. PhotoView.io finds likely products from the chosen retailer, then shows an approval table with images, descriptions, categories, and links. Only checked products are added to the saved website draft.",
      "Approved What's in My Bag products appear as individual tiles grouped by category. Each tile can show the retailer-hosted product image, stable product details, and a For more info link. Amazon tracking IDs are added automatically when configured. For affiliate programs that generate a special deep link through Impact, Rakuten, or another network, paste that final link into the approved row before saving. Never enter an affiliate password, secret key, or payment information.",
      "When editing What's in My Bag in Live Canvas, use Item size to choose Small, Medium, or Large product cards. Small and Medium preserve compact two-column product images on phones and tablets, while Large gives each product a full-width mobile card and more room.",
      "Quick Add Gear includes an expandable How Quick Add Gear works guide at the top. Approved imports save immediately. To edit a saved item later, return to What's in My Bag, open Equipment, upload or replace its image, enter the product name, description, retailer, and optional affiliate link, then click Save product on that card. PhotoView shows Uploading image, Image uploaded, Saving product, and Product saved states so the result is clear. Use the trash icon to remove an item, then save the website changes.",
      "Featured Work and All Portfolios each have their own Display as control. Either section can independently use a slideshow, thumbnail grid, full-frame grid, film strip, or cover cards. Full-frame grid uses a masonry layout that keeps portrait, landscape, panoramic, and square images uncropped.",
      "To add multiple trips or blog entries, open My Website, expand Trips, and add or edit the trip entries. Each entry can have a title, location or date, story, button label, and an associated PhotoView.io portfolio.",
      "When choosing an optional Trips or Useful Articles Library image, select a portfolio first to limit the thumbnail list, then search by photo name if needed. This keeps large libraries orderly and does not change the source portfolio.",
      "Under Portfolio for this trip, select the exact portfolio the trip button should open. The published button follows that portfolio automatically, so the subscriber does not need to find or paste its URL. Password-protected portfolios are marked and still require the visitor password; client portals are not offered as public website destinations.",
      "Leave Portfolio for this trip unselected only when the button should use an optional custom web address instead.",
      "Use Useful Articles for a focused evergreen article page about technique, locations, equipment, project context, or another subject connected to the work. Clear, original writing can help visitors and search engines understand the site's topics, but search ranking is never guaranteed.",
      "Useful Articles stays a single simple page until the subscriber selects Add another article. That action creates an ordered article list with per-article title, summary, full text, visibility, and optional Library image controls. Use the up and down buttons to change the published order. Each published article opens by itself, and its optional image appears only above the complete article. Paste a full https:// address anywhere in the article body to create a clickable link. Removing articles until one remains returns to the original single-page editor without losing the remaining article.",
      "Under Additional pages, use Add page to create as many as five custom pages for anything that does not fit the standard pages, such as workshops, services, press, licensing, or project statements. Each page has its own title, body, visibility, navigation label, and top-or-bottom link placement. Existing subscribers' original Custom page is preserved as the first page.",
      "Address lets the subscriber choose a unique name.photoview.io address and connect one purchased custom domain. Enter the preferred visitor address, such as example.com or www.example.com; do not include https:// or a page path. PhotoView also connects its matching root or www address and permanently redirects that alternate address to the preferred one.",
      "After Connect domain, PhotoView looks up the domain's nameservers. When it recognizes Cloudflare, GoDaddy, Squarespace Domains, Namecheap, Wix, Hostinger, IONOS, WordPress.com, or Vercel DNS, Address names that provider and includes a button that opens its DNS management area.",
      "If Set up automatically appears, PhotoView and the detected DNS provider support the free Domain Connect flow for this exact setup. Select it, review the proposed DNS records on the provider's website, and approve them there. PhotoView never asks for the provider password, never changes DNS without approval, and verifies the real DNS result after the provider returns.",
      "If automatic setup is unavailable, use the guided records that remain visible in Address. Open the detected provider, then add the A, CNAME, or TXT records exactly as shown. Each value has a Copy button. Remove only records that conflict with the same host; do not delete unrelated email, MX, SPF, DKIM, or verification records.",
      "Domain Connect is a free industry standard. A provider must approve PhotoView's connection template before Set up automatically can appear. Discovering Domain Connect does not by itself mean one-click setup is ready, so PhotoView keeps guided setup available at all times.",
      "Select Check connection after saving the DNS records. Ownership verified confirms the domain belongs to the account, while DNS points to PhotoView confirms the website and certificate can be served. Both checks must pass before the custom domain becomes the live publishing address.",
      "A provider can report that setup finished before DNS propagation reaches PhotoView. Pending or Needs DNS means wait and select Check connection again; it does not necessarily mean the approved setup failed. DNS changes often appear within minutes but can take up to 48 hours.",
      "The name.photoview.io address remains available during setup and after a custom domain is connected. Removing a custom domain does not unpublish the PhotoView.io website. The subscriber can launch the dedicated Connect my custom domain tour from Tours for the complete automatic and guided workflow.",
      "To set up the contact form destination, open My Website, expand Contact in the left menu, then enter the subscriber-only Form delivery email. That delivery field is not shown to visitors.",
      "Before publishing, review the text in every section you want visitors to see and add a valid Form delivery email for Contact. PhotoView.io preserves every navigation link you explicitly enable; only Contact is left out when its delivery email is missing or invalid.",
      "The Contact page canvas shows the visitor-facing form only. In Draft Preview, navigation links from either the top menu or footer replace the Home screen with the selected page, such as Trips or What's in My Bag. A page can therefore remain in navigation without also appearing on Home.",
      "Use Save changes after editing text, design, or page order. Preview also saves the draft before opening the visitor-facing preview, which includes a Back to builder button.",
      "Website building is different from embedding: embedding places a PhotoView.io gallery on an existing external site, while My Website creates a PhotoView.io-powered site experience.",
    ],
    keywords: [
      "my website",
      "website builder",
      "edit hints",
      "tours",
      "show me",
      "walkthrough",
      "help center",
      "illustrated tutorial",
      "website tutorial",
      "build website",
      "build my website",
      "build and publish",
      "publish my photographer website",
      "homepage template",
      "custom page",
      "useful articles",
      "seo article",
      "search ranking",
      "custom domain",
      "purchased domain",
      "website address",
      "template film strip",
      "gallery wall",
      "kinetic headline",
      "scrolling headline",
      "atelier split",
      "triptych stage",
      "commercial casebook",
      "studio split",
      "swiss sequence",
      "object stage",
      "specimen wall",
      "quiet sequence",
      "acclaim portfolio",
      "move sections",
      "section order",
      "hero image",
      "library hero",
      "about page",
      "contact form",
      "camera bodies",
      "equipment",
      "favorite lenses",
      "gear products",
      "what's in my bag",
      "trips",
      "blog",
      "trip portfolio",
      "associate portfolio with trip",
      "view portfolio button",
      "articles",
      "what's in my bag",
      "whats in my bag",
      "background color",
      "text color",
      "preview website",
      "save website draft",
      "footer navigation",
      "show at top",
      "show at bottom",
      "terms of service",
      "privacy policy",
    ],
  },
  {
    title: "November 2026 workflow updates",
    summary: "The newest PhotoView release adds a resizable Library Details workspace, explicit photo-detail saving, optional website-editing highlights, lead-capture forms, site-wide portfolio sequencing, and quieter viewer navigation.",
    details: [
      "In Library, select a photograph and drag the Details divider to make the panel wider or narrower. Choose Expand for a full-width workspace, complete the photo information, then select Save changes.",
      "In My Website, use Highlights in the toolbar to hide or restore sectional editing guidance. PhotoView remembers the preference on that browser, and the choice never changes the published website.",
      "Portfolio sequence above Home page blocks sets one order for every template, including Fully Custom. Drag portfolios or use Move up and Move down.",
      "Hide onscreen photo navigation arrows creates a quieter viewer while retaining desktop Left and Right Arrow keys and mobile swiping.",
      "Email signup form accepts a supported provider's embed code or hosted signup link. The provider continues to manage the subscriber list, confirmations, autoresponders, and unsubscribes.",
      "Open the dashboard bell for the complete release list, or select Take a Tour and choose Tour the newest features.",
    ],
    keywords: ["november 2026", "new features", "latest release", "library details", "resize details", "expand details", "save photo details", "highlights", "portfolio sequence", "hide arrows", "lead capture", "email signup"],
  },
  {
    title: "August 2026 feature roundup",
    summary: "The current release adds 50 MB Lightroom transfers and plug-in update checks alongside multiple saved website backgrounds, About-page video, illustrated tutorials, multi-route desktop automation, live embed profiles, distinctive website experiences, flexible page building, stronger privacy, and connected publishing tools.",
    details: [
      "The Lightroom Classic plug-in now transfers each finished image up to 50 MB directly to secure PhotoView storage without resizing or cropping it. The current plug-in also checks for future updates when its Export panel opens.",
      "The About page can now use an MP4 or MOV instead of a still photograph. The saved photo remains available as the video poster and fallback, and visitors receive standard playback controls.",
      "The Help Center now includes ten illustrated tutorials covering the complete My Website workflow. Open the dashboard bell and select View all tutorials, or visit /tutorials.",
      "Multiple Smart Folders: create up to 12 routes from different finished-export folders to different PhotoView portfolios, then run one desktop watcher command.",
      "Multiple embed profiles: save named selections for different consumer sites, Shopify placements, products, campaigns, brands, or partners. Reuse one iframe for matching placements or use separate profiles for different selections.",
      "New website experiences include Kinetic Headline, Atelier Split, Triptych Stage, Commercial Casebook, Studio Split, Swiss Sequence, Object Stage, Specimen Wall, Quiet Sequence, and Acclaim Portfolio.",
      "Story and full-frame experiences include Scroll Stack, Editorial Story, Cinematic Chapters, Museum Index, Editorial Rail, Masonry Journal, Dark Filmstrip, and Coral Panorama.",
      "Multiple saved website backgrounds: keep up to 12 uploaded backgrounds with one website, switch among them without uploading again, or use a solid color without deleting the saved collection. Brightness and Screen back remain adjustable for the active image.",
      "The website builder also supports movable Home Text blocks and Portfolio grids, up to five independent custom pages, Adaptive Width or Full Screen, and uncropped full-frame grids.",
      "Gallery and Portfolio protection can each require a password plus a six-digit email verification code.",
      "Quick Add Gear turns a plain-English equipment list into reviewable product tiles with retailer details and approved affiliate links.",
      "The Social Scheduler can design, review, save, activate, pause, and monitor campaigns for eligible connected Facebook Pages and Instagram Professional accounts.",
      "Open the dashboard bell for the visual release list, or select Take a Tour and choose Tour the newest features for a guided path through the controls.",
    ],
    keywords: ["new features", "recent changes", "recent updates", "what changed", "what's new", "whats new", "august 2026", "july 2026", "feature roundup", "latest release", "lightroom", "50 mb", "plugin update", "multiple backgrounds", "background library", "about video", "tutorial series", "new templates", "new smart folders", "new embeds"],
  },
  {
    title: "What's new notifications",
    summary: "The bell in the PhotoView dashboard collects recent subscriber-facing feature announcements.",
    details: [
      "A gently pulsing red bell means the current feature roundup has not been read yet.",
      "Select the bell to open What's new and review the latest additions, including the resizable Library Details workspace, explicit photo-detail saving, optional website-editing highlights, email signup forms, site-wide portfolio sequencing, quieter viewer navigation, and recent import and publishing tools.",
      "Select View all tutorials in the tutorial announcement to open the Help Center lessons and step-by-step task library.",
      "Opening the panel marks the current roundup as read, so the red animation stops.",
      "Use Dismiss at the bottom after reviewing the list. PhotoView remembers the dismissed release on that device, while the bell remains available whenever you want to reopen the list.",
      "When PhotoView adds a newer release bundle, the bell can show the unread red state again.",
      "For a guided explanation of the release, select Take a Tour and choose Tour the newest features. Ask AI How To can also answer a specific question using the feature name.",
    ],
    keywords: ["bell", "notification", "notifications", "new features", "what's new", "whats new", "release notes", "dismiss notification", "red bell"],
  },
  {
    title: "Social Settings",
    summary: "Social Settings stores the subscriber's public account handles or URLs so share buttons can appear in sharing panels.",
    details: [
      "Add social account handles or URLs in Social Settings.",
      "Configured platforms become active share buttons in the Sharing tab and portfolio/photo sharing areas.",
      "Unconfigured platforms can appear greyed out in setup guidance but should not be active share buttons.",
    ],
    keywords: ["social setup", "social settings", "social profile", "social profile link", "social profile links", "social profile handles", "add social profile", "add and manage my social profile links", "accounts", "facebook", "instagram", "linkedin", "x", "youtube", "tiktok"],
  },
  {
    title: "Watermarks",
    summary: "Watermarks affect public viewing only and never alter the stored original file.",
    details: [
      "Open Portfolio settings, turn on Watermark public view, then use Upload custom watermark to add your own PNG, JPG, or WebP image. A transparent PNG usually gives the cleanest result.",
      "Uploading a custom image automatically selects image watermarking. Use Type afterward if you want text only, the image only, or both together.",
      "Subscribers can choose text watermark, image watermark, or both.",
      "Text watermarks offer clean sans, classic serif, elegant editorial, signature script, and monospace font choices.",
      "Use the placement preview to choose a corner or the center, then adjust opacity and exact size before saving.",
      "If an optional watermark image is missing, the app hides it instead of showing a broken-image icon.",
    ],
    keywords: ["watermark", "logo", "image watermark", "text watermark", "font", "size", "opacity", "position", "placement"],
  },
  {
    title: "Homepage design",
    summary: "The homepage Hero can use rotating portfolio covers, one static photograph, or a looping video.",
    details: [
      "Use Design settings to choose rotating portfolio covers or one static home image. If My Website already uses a Hero video, Design settings identifies it and links directly to the full Hero controls.",
      "Dim Hero media adds a non-destructive dark overlay to either photographs or video so text remains readable; it never changes the uploaded image or video file.",
      "Changing any setting makes the Save button red. The button returns to Saved after the changes are stored.",
      "The portfolio grid can appear below the homepage cover so visitors can go directly into galleries.",
    ],
    keywords: ["homepage", "home page", "hero video", "carousel", "static image", "dim", "cover photos", "save"],
  },
  {
    title: "Templates and layout",
    summary: "Templates change the visitor experience without rebuilding the subscriber's PhotoView portfolios or website content.",
    details: [
      "In My Website, use the horizontal template filmstrip to compare complete website experiences. In Settings, Design, compare gallery presentation templates against the selected preview portfolio.",
      "Kinetic Headline, Atelier Split, Triptych Stage, Commercial Casebook, Studio Split, Swiss Sequence, Object Stage, Specimen Wall, Quiet Sequence, and Acclaim Portfolio provide distinctive presentation structures inspired by strong photography websites.",
      "Editorial Story, Cinematic Chapters, Museum Index, Editorial Rail, Gallery Room, Masonry Journal, Dark Filmstrip, and Coral Panorama add story, index, chapter, framed-room, full-frame, filmstrip, and panoramic ways to browse the same selected portfolios.",
      "Choosing another template opens a clear settings choice. Carry over my current settings keeps the subscriber's colors, fonts, backgrounds, image styling, display choices, visibility, and section order while changing the template. When Quiet Sequence replaces an enabled All Portfolios grid, it uses that grid's selected portfolios and order rather than turning Featured Work on. Use the new template's recommended settings applies its design preset. Photographs, portfolio selections, text, custom pages, and navigation stay in place either way.",
      "Open Template controls after choosing a template to adjust Adaptive Width or Full Screen, colors, saved background images, brightness, Screen back, font, image frame, frame thickness, and image shape. Choose Solid whenever you want a color-only design; your uploaded backgrounds remain available as thumbnails.",
      "To remove a gold box around the Hero or other website images, choose None under Template controls, Image frame.",
      "Featured Work and All Portfolios can independently use Slideshow, Thumbnail grid, Full-frame grid, Film strip, or Cover cards. Full-frame grid preserves portrait, landscape, square, and panoramic proportions without forced crops.",
      "Flexible homepage templates let you add a short description below the Featured Work headline. Open the Featured Work section, choose Edit description, and write the context visitors should see before the selected portfolios.",
      "Trips / Blog entries can be reordered without deleting or recreating them. Use the up and down arrow controls on each trip; the saved order is used by the website and does not change the underlying photographs or portfolios.",
      "Use desktop and mobile canvas modes, then Preview, before publishing a changed template.",
    ],
    keywords: ["template", "layout", "design", "theme", "preview", "new templates", "kinetic headline", "atelier split", "triptych", "commercial casebook", "studio split", "swiss sequence", "object stage", "specimen wall", "quiet sequence", "acclaim portfolio", "editorial story", "cinematic chapters", "museum index", "editorial rail", "signature rail", "gallery room", "room preview", "frame style", "coral panorama", "full-frame grid", "remove gold frame"],
  },
  {
    title: "Imports",
    summary: "The Imports workspace has focused pages for Lightroom, Adobe Bridge, Phone, Smart Folders, SmugMug Import, and Photo & Video Upload.",
    details: [
      "Open Settings, then Imports, and choose the import system across the top. Each system has its own setup, controls, and beginner help on one page.",
      "On the Lightroom page, download and unzip the PhotoView.io Lightroom Classic plugin. Move PhotoViewIo.lrplugin somewhere permanent, then open Lightroom Classic > File > Plug-in Manager > Add and select the PhotoViewIo.lrplugin item itself. On macOS it looks like a single file or plug-in icon even though Lightroom treats it as a folder; do not double-click it in Finder or look for Info.lua yourself.",
      "No Adobe developer account, Adobe API key, Adobe private key, or client ID is required. This is a Lightroom Classic Export and Publish Service plugin, not an Adobe cloud API integration.",
      "PhotoView.io supplies the API URL automatically. Click Generate key on the Lightroom page to create the private 90-day PhotoView.io import key, then copy it into Lightroom's PhotoView.io Export panel before leaving the page. PhotoView.io does not save or show the raw key again. The plugin labels the private import key as API Key; those names refer to the same value. Generating another key immediately invalidates the prior key.",
      "The Lightroom setup page identifies the current downloadable plug-in version. Version 0.4.0.0 adds Publish Service synchronization, version 0.4.0.1 fixes a misleading error after a successful one-time Export, version 0.4.0.2 correctly registers PhotoView.io in Library > Publish Services, and version 0.4.0.3 restores a unique existing photo link after an older published identity was deleted and automatically reloads saved portfolio choices when settings reopen. The plug-in checks PhotoView.io for future updates. Installing an update with the same PhotoViewIo.lrplugin identity retains the saved API URL, private key, destination, and export settings.",
      "On the Adobe Bridge page, download and unzip the PhotoView.io extension. Quit Bridge, copy PhotoViewIoBridge.jsx into the Startup Scripts folder for the installed Bridge version, reopen Bridge, and approve the script. The included README lists the exact macOS and Windows locations.",
      "To publish from Bridge, select finished photographs, choose Tools > PhotoView.io > Publish selected photos, paste the PhotoView API URL and private import key, choose a new or existing portfolio, and select Publish. Bridge accepts JPEG, PNG, WebP, HEIC, HEIF, and TIFF files up to 50 MB. Originals stay untouched and nothing is synchronized.",
      "The endpoint is simply the secure receiving address; the plugin builds it automatically from the PhotoView.io API URL.",
      "In Lightroom's Library module, select the edited photographs or collection, open File > Export, and choose PhotoView.io under Export To.",
      "For ongoing synchronization, add PhotoView.io under Lightroom Publish Services. Publishing a revised photograph replaces the same PhotoView item and preserves its position. Removing a photograph from the published collection removes that Lightroom-published photograph from PhotoView. One-time Export remains available for add-only transfers.",
      "Choose Create a new portfolio and enter a name, or choose Add to an existing portfolio, refresh the portfolio list, and select the destination. Click Export to send the selected photographs directly.",
      "Each rendered Lightroom image can be up to 50 MB. The plugin securely transfers the original rendered file directly to PhotoView storage, so it is not resized or cropped during import.",
      "A new portfolio is created as a draft unless Make public is selected. An existing portfolio keeps its access settings and receives the imported photographs at the end of its current order.",
      "On the Phone page, choose photographs from the phone or tablet, review the thumbnails, clear any you do not want, name the destination, and create the portfolio.",
      "On the Smart Folders page, create up to 12 named routes. Each route connects a unique local folder to one PhotoView portfolio. One copied watcher command monitors every saved route.",
      "Topaz Photo, Topaz Gigapixel, Capture One, Photoshop, Affinity, DxO, ON1, Luminar, Photo Mechanic, darktable, RawTherapee, and similar tools can export finished files into a matching Smart Folder.",
      "To update different embeds on different websites, send each Smart Folder to its own Public portfolio. Then open Sharing, create a saved embed profile for each outside placement, choose the matching portfolio, and paste that profile's iframe code into the intended site. New visible uploads appear without replacing the embed code.",
      "If several consumer, business, partner, or Shopify pages should show the same selection, the same live iframe can be reused in all of them. If the pages need different selections, create clearly named embed profiles. PhotoView remains the central dashboard for visibility and order across every placement.",
      "For an API-independent SmugMug move, open SmugMug Import. In SmugMug, open one gallery, choose Download, and save the ZIP from SmugMug's emailed download link. Back in PhotoView, choose that ZIP, confirm the new portfolio name, and select Import photos.",
      "The ZIP importer creates one private draft portfolio, imports JPEG, PNG, WebP, HEIC, HEIF, and TIFF photographs, and skips videos and unrelated files. Review the cover, order, captions, and visibility before publishing. It is a one-time copy, not a synchronization.",
      "When the optional direct SmugMug connection is available, click Connect SmugMug and approve access on SmugMug's secure site. No subscriber developer credentials or copied gallery URL is required.",
      "After a direct connection, select one or several galleries and import them. Each selected gallery becomes a private PhotoView portfolio; available names and captions are retained. Interrupted imports can be run again because already received SmugMug photographs are skipped.",
      "On the Photo Upload page, confirm the active destination portfolio and choose a one-time batch directly from the current device.",
      "After any import, use Library to search, tag, bulk hide, bulk show, and fill in organization metadata.",
    ],
    keywords: ["import", "endpoint", "api url", "api key", "adobe bridge", "bridge extension", "publish extension", "smugmug", "smugmug zip", "download gallery", "zip import", "oauth", "connect smugmug", "lightroom", "plugin", "50 mb", "large image", "existing portfolio", "new portfolio", "smart folder", "multiple smart folders", "topaz", "topaz photo", "topaz gigapixel", "shopify", "multiple websites", "central image dashboard", "phone import", "photo upload", "folder", "library", "bulk"],
  },
  {
    title: "AI curation help",
    summary: "The AI Portfolio Assistant gives preview-only suggestions for portfolio polish and sharing copy.",
    details: [
      "Ask AI How To can answer questions about Social Settings, Library organization, search, tags, captions, covers, sharing, embeds, imports, account, and storage.",
      "Inside a portfolio, use AI Portfolio Assistant to suggest a cover, display order, portfolio intro, blank captions, tags, duplicate review, and social sharing copy.",
      "AI suggestions never overwrite the portfolio automatically. The subscriber reviews suggestions and chooses Apply cover, Apply order, Use this description, Apply blanks + tags, or Copy social text.",
      "The Portfolio description field stays visible beside the assistant. After applying an AI description, choose Undo AI description to restore the prior text, or edit the field directly and leave it to save.",
      "Hidden photos stay hidden. The assistant does not include hidden photos in public order or sharing recommendations.",
      "Duplicate review is advisory and based on available metadata such as names and dimensions; the subscriber should visually confirm before deleting or hiding anything.",
    ],
    keywords: ["ai", "curate", "curation", "optimize portfolio", "optimise portfolio", "ai description", "edit description", "undo description", "portfolio intro", "title", "caption generation", "organize", "assistant", "automatic", "social assistant", "sharing copy"],
  },
  {
    title: "Social Sharing Assistant",
    summary: "The Social Sharing Assistant writes platform-ready copy for the active portfolio.",
    details: [
      "Open a portfolio and use AI Portfolio Assistant, then choose Write sharing copy.",
      "The assistant drafts short copy for Facebook, Instagram, LinkedIn, Pinterest, X, and email.",
      "Use Copy next to a draft, then use the configured social buttons to open the selected platform when available.",
      "Instagram, TikTok, and YouTube do not provide dependable public web-share posting, so PhotoView.io copies the link and opens the configured account page when those buttons are used.",
    ],
    keywords: ["social", "sharing assistant", "facebook", "instagram", "linkedin", "pinterest", "x", "email", "copy"],
  },
  {
    title: "Sending feedback or reporting a bug",
    summary: "Signed-in subscribers can send a bug, improvement, question, or general feedback without leaving PhotoView.io.",
    details: [
      "Select Bug/Feature Request in the lower-left corner of a subscriber screen.",
      "Choose Bug, Improvement, Question, or Feedback, then describe what happened or what you would like to see.",
      "The form fills in the signed-in subscriber's name and email address automatically and includes the current PhotoView.io page with the message.",
      "Use Take screenshot to attach the visible PhotoView.io screen, or Attach files to include supporting files. The screenshot and files must stay within the limits shown in the form.",
      "Submitted messages go securely to the PhotoView.io support team. Never include passwords, API credentials, payment information, or other secrets.",
    ],
    keywords: ["bug", "feature request", "feedback", "question", "support", "screenshot", "attach file", "report a problem"],
  },
  {
    title: "Copyright complaints and DMCA notices",
    summary: "PhotoView.io has a registered Copyright Agent and a documented notice-and-takedown process for subscriber content.",
    details: [
      "The public Copyright & DMCA Policy is available at https://photoview.io/copyright and identifies the registered Copyright Agent, the required contents of a takedown notice, and the counter-notice process.",
      "Copyright notices and counter-notices must be sent to support@photoview.io with the subject DMCA Takedown Notice or DMCA Counter-Notice. The official Copyright Office registration number is DMCA-1075905.",
      "A claimant should identify the copyrighted work, the exact disputed material and PhotoView.io URL, provide contact information and a signature, and include the required good-faith and accuracy statements.",
      "If PhotoView.io removes or disables material after a substantially compliant notice, it will take reasonable steps to notify the subscriber. A subscriber who believes the action resulted from mistake or misidentification may submit a counter-notice containing the elements listed in the policy.",
      "After forwarding a substantially compliant counter-notice, PhotoView.io will restore access in not less than 10 and not more than 14 business days unless the claimant reports a filed court action or restoration is otherwise prohibited.",
      "Do not use the Bug/Feature Request form for a legal notice. Do not decide ownership, fair use, or licensing disputes through AI Help; consult qualified counsel when legal advice is needed.",
    ],
    keywords: ["copyright", "dmca", "takedown", "take down", "counter notice", "counter-notice", "infringement", "copyright agent", "repeat infringer", "stolen photo", "legal notice"],
  },
  {
    title: "Account and billing",
    summary: "The account page shows plan, storage usage, trial/billing status, and plan management controls.",
    details: [
      "Subscribers should use My Account for plan status, usage, billing portal, upgrade/downgrade, cancellation, and payment method changes.",
      "Use Replace payment card to open Stripe directly at the secure payment-method update screen. The new card becomes the default billing method.",
      "Stripe stores payment methods; PhotoView.io should never store raw credit card numbers.",
      "Trial and subscription status are synced from Stripe through checkout and webhook events.",
    ],
    keywords: ["account", "billing", "stripe", "trial", "cancel", "upgrade", "credit card", "payment", "lost card", "stolen card", "replace card"],
  },
  {
    title: "Referral storage bonuses",
    summary: "Each eligible referral that becomes paid earns the referring account a one-time permanent 1 GB storage bonus.",
    details: [
      "Select Earn more storage in the lower-left corner, or open My Account, to reach the personal referral link.",
      "The reward is granted once when the referred trial first becomes a paid subscription; it does not repeat at annual renewal.",
      "Referral rewards add storage capacity only. They do not add free subscription months, cash credit, or transferable value.",
      "Earned referral capacity remains available while the referring PhotoView.io account is active and in good standing.",
    ],
    keywords: ["referral", "refer", "reward", "bonus", "capacity", "storage bonus", "free month", "affiliate link"],
  },
  {
    title: "PhotoView Archive storage and restoration",
    summary: "PhotoView Archive preserves private camera originals, finished masters, and sidecars separately from published portfolio work.",
    details: [
      "Open Settings, then Archive. Archive files stay private and are not added to a public portfolio automatically.",
      "PhotoView accepts camera RAW formats, TIFF, PSD/PSB, HEIC, JPEG, PNG, AVIF, WebP, JPEG XL, color profiles, and editing sidecars such as XMP. Browser uploads can be up to 2 GB per file; the desktop folder-sync route supports files up to 5 GB when an approved installer is available for the computer.",
      "PhotoView calculates a SHA-256 fingerprint before upload and does not mark the file Available until the cloud object matches its size and fingerprint.",
      "Choose Restore a copy to download a verified master file. The archived original remains safely stored and unchanged. PhotoView records that a restoration link was prepared, but your browser controls the final save location.",
      "Editing a restored file outside a watched desktop folder does not change the Archive automatically. Upload it again and choose Keep both, Replace active copy, or Skip existing file; a running desktop app watches approved folders for changes.",
      "Standard Archive uses one logical cloud copy with provider-managed redundancy. It is not an independently managed second backup.",
      "The desktop app copies approved folders one way while it is running. Get a private connection code in Settings → Archive → Pair a desktop folder or drive, connect the app, choose folders, then Start backing up. Connecting alone uploads nothing. Check download availability for your computer; do not bypass a failed installer verification.",
      "Files in Recently deleted remain recoverable and continue counting toward storage for 30 days. Secure permanent deletion of selected files or the complete Archive requires a fresh emailed code plus an exact confirmation phrase and releases capacity after provider deletion succeeds.",
      "PhotoView Archive has a one-time $19.97 setup fee. There are no monthly Archive fees, per-file fees, restore fees, or separate Archive storage charges.",
      "Archive originals count once toward the storage already included with the subscriber's PhotoView plan. If more capacity is needed, the subscriber can upgrade the existing PhotoView plan.",
      "Existing portfolio originals can be downloaded from the selected photograph's Library details panel.",
    ],
    keywords: ["archive", "archival storage", "raw", "tiff", "psd", "xmp", "camera raw", "backup", "restore", "restoration", "download original", "private originals", "sha-256", "recently deleted"],
  },
  {
    title: "Storage usage",
    summary: "Storage is tied to subscriber plans and reflects the files kept for each portfolio.",
    details: [
      "Current public plan allowances are Starter 5 GB storage, Growth 20 GB, Studio 50 GB, and Premier 150 GB.",
      "Library stores finished portfolio work; Archive stores supported private sources and masters. Both use the existing plan allowance, which is not unlimited.",
      "Storage includes photo and video originals, display/playback copies, and thumbnails/posters when those files exist.",
      "PhotoView.io measures every stored asset file so account capacity remains accurate. A MOV normally uses more capacity because both the original MOV and a web-playback MP4 are retained.",
      "The Storage and My Account views explain subscriber usage. The SuperAdmin dashboard tracks subscribers, usage, plans, financials, coupons, audit, rights, and security areas.",
    ],
    keywords: ["storage", "storage usage", "what counts toward storage", "approach my limit", "storage limit", "usage", "capacity", "metering", "admin", "superadmin"],
  },
]

const ignoredHelpWords = new Set([
  "about", "does", "every", "from", "have", "help", "what", "when", "where", "which", "with", "work", "your",
])

function tokenize(value: string) {
  return value
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 2 && !ignoredHelpWords.has(word))
}

export function rankAiHelpTopics(question: string): RankedAiHelpTopic[] {
  const questionTerms = tokenize(question)
  const normalizedQuestion = question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()

  return aiHelpTopics
    .map((topic) => {
      const haystack = new Set(tokenize([
        topic.title,
        topic.summary,
        topic.details.join(" "),
        topic.keywords.join(" "),
      ].join(" ")))
      const keywordPhraseScore = topic.keywords.reduce((score, keyword) => {
        const normalizedKeyword = keyword.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
        return normalizedKeyword.length > 2 && normalizedQuestion.includes(normalizedKeyword) ? score + 12 : score
      }, 0)
      const termScore = questionTerms.reduce((score, term) => {
        if (haystack.has(term)) return score + 4
        return score + (Array.from(haystack).some((word) => word.includes(term) || term.includes(word)) ? 1 : 0)
      }, 0)
      const score = keywordPhraseScore + termScore

      return { score, topic }
    })
    .sort((left, right) => right.score - left.score)
}

export function findRelevantAiHelpTopics(question: string, limit = 6) {
  return rankAiHelpTopics(question)
    .slice(0, limit)
    .map(({ topic }) => topic)
}

/**
 * Clear feature questions should never be contradicted by a generative answer.
 * A score of 20 requires either an explicit feature phrase plus supporting terms,
 * or several strong matches in the verified PhotoView help catalog.
 */
export function findCanonicalAiHelpTopic(question: string) {
  const normalizedQuestion = question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
  const asksAboutWebsiteAddress = ["custom url", "custom domain", "connect domain", "connect my domain", "domain setup", "own domain", "purchased domain", "website address", "website url", "vanity url", "dns setup"]
    .some((phrase) => normalizedQuestion.includes(phrase))
  const asksAboutHeroFrame = normalizedQuestion.includes("hero")
    && ["frame", "border", "box"].some((term) => normalizedQuestion.includes(term))
  const asksAboutDateOrder = ["order", "sort", "chronological"].some((term) => normalizedQuestion.includes(term))
    && ["date", "chronological"].some((term) => normalizedQuestion.includes(term))
  const asksAboutAiDescription = normalizedQuestion.includes("ai")
    && ["description", "intro"].some((term) => normalizedQuestion.includes(term))
    && ["edit", "undo", "change", "remove", "restore"].some((term) => normalizedQuestion.includes(term))
  const asksAboutPortfolioCustomization = normalizedQuestion.includes("portfolio")
    && ["customize", "customise", "match homepage", "design"].some((term) => normalizedQuestion.includes(term))
  const asksAboutPortfolioHome = normalizedQuestion.includes("portfolio")
    && normalizedQuestion.includes("home")
    && ["button", "link", "navigation", "navigate", "missing", "back"].some((term) => normalizedQuestion.includes(term))

  if (asksAboutHeroFrame) {
    return aiHelpTopics.find((topic) => topic.title === "Website image frames") ?? null
  }
  if (asksAboutWebsiteAddress) {
    return aiHelpTopics.find((topic) => topic.title === "Website address and custom domain") ?? null
  }
  if (asksAboutDateOrder) {
    return aiHelpTopics.find((topic) => topic.title === "Photo order") ?? null
  }
  if (asksAboutAiDescription) {
    return aiHelpTopics.find((topic) => topic.title === "AI curation help") ?? null
  }
  if (asksAboutPortfolioCustomization) {
    return aiHelpTopics.find((topic) => topic.title === "Customizing a portfolio view") ?? null
  }
  if (asksAboutPortfolioHome) {
    return aiHelpTopics.find((topic) => topic.title === "Portfolio Home navigation") ?? null
  }

  const [match] = rankAiHelpTopics(question)
  return match && match.score >= 20 ? match.topic : null
}

export function formatAiHelpTopicAnswer(topic: AiHelpTopic) {
  return [
    `${topic.title}: ${topic.summary}`,
    "",
    ...topic.details.map((detail) => `- ${detail}`),
  ].join("\n")
}

export function formatConciseAiHelpTopicAnswer(topic: AiHelpTopic, maxSteps = 3) {
  const steps = topic.details.slice(0, Math.max(1, maxSteps))

  return steps
    .map((detail, index) => `${index + 1}. ${detail}`)
    .join("\n")
}
