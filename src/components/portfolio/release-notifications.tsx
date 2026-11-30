"use client"

import { Bell, Check, Sparkles, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"

const RELEASE_BUNDLE_ID = "2026-11-30-ordered-useful-articles"
const RELEASE_READ_STORAGE_KEY = "photoview:release-notifications:read"
const RELEASE_DISMISSED_STORAGE_KEY = "photoview:release-notifications:dismissed"

type ReleaseNotification = {
  actionHref?: string
  actionLabel?: string
  details?: string[]
  eyebrow: string
  summary: string
  title: string
}

export const releaseNotifications: ReleaseNotification[] = [
  {
    actionHref: "/dashboard?panel=website&page=articles",
    actionLabel: "Open Useful Articles",
    details: [
      "Keep the familiar single article page until you choose Add another article",
      "Create, edit, show, hide, remove, and reorder multiple articles",
      "Choose an optional cover image from the Library without changing a portfolio",
      "Give visitors a clean article index with links to the complete writing",
    ],
    eyebrow: "Subscriber-requested website improvement",
    title: "Publish multiple ordered Useful Articles",
    summary: "Useful Articles can now grow from one simple page into an ordered collection. Existing websites remain unchanged until their owner explicitly adds another article.",
  },
  {
    actionHref: "/dashboard?panel=settings&settings=imports&import=lightroom",
    actionLabel: "Download the Lightroom update",
    details: [
      "Use PhotoView.io as a Lightroom Classic Publish Service",
      "Republish a revised photograph to replace it in place",
      "Remove a photograph from the published collection to remove it from PhotoView",
      "Reorder Trips / Blog entries with the new up and down controls",
      "Add descriptive copy beneath Featured Work in flexible homepage templates",
    ],
    eyebrow: "Subscriber-requested improvements",
    title: "Lightroom sync and better website storytelling",
    summary: "PhotoView now supports synchronized Lightroom replacements and removals without an Adobe developer account. Website builders can also reorder Trips / Blog entries and add context beneath Featured Work.",
  },
  {
    actionHref: "/dashboard?panel=library",
    actionLabel: "Open the Library",
    details: [
      "Double-click a photo in the Library or a portfolio to enlarge it",
      "See an immediate preview while the sharper display image loads",
      "Use the left and right controls—or your keyboard arrows—to browse",
      "Click the enlarged photograph once to return to thumbnails",
    ],
    eyebrow: "New photo viewing controls",
    title: "Review photographs faster",
    summary: "PhotoView now opens an enlarged photograph immediately instead of making you wait for the full display file. Browse neighboring images with onscreen or keyboard arrows, then return to the thumbnail grid with one click.",
  },
  {
    actionHref: "/dashboard?panel=photos",
    actionLabel: "See your workspace",
    details: [
      "See the Library → Galleries → Portfolios → Websites path at a glance",
      "Focus the dashboard on portfolios in the selected Gallery",
      "Switch to All portfolios whenever you want the complete account view",
      "Open Library, add a Gallery, create a portfolio, or edit a website directly from the overview",
      "Keep every existing photo, Gallery, portfolio, website, URL, and published design unchanged",
    ],
    eyebrow: "Clearer PhotoView workflow",
    title: "A simpler path from photographs to websites",
    summary: "The dashboard now makes PhotoView's structure visible: Library holds the photographs, Galleries organize themes, Portfolios curate the work inside each Gallery, and Websites publish the selections you choose. This is an additive interface improvement; no existing content or published website is changed.",
  },
  {
    actionHref: "/dashboard?panel=photos",
    actionLabel: "Explore the new controls",
    details: [
      "Copy editable details from the previous photograph",
      "Open each portfolio in a large viewer or thumbnail grid",
      "Choose small, medium, or large portfolio thumbnails",
      "Keep, replace, or hide the portfolio viewer label",
      "Align captions left, center, or right",
      "Choose responsive small, medium, or large caption text",
      "Group Custom Pages beneath the Articles menu",
    ],
    eyebrow: "New subscriber-inspired features",
    title: "Faster photo details and more portfolio control",
    summary: "PhotoView now makes repeated photo details faster to enter and gives each portfolio more control over its opening layout, thumbnails, labels, and captions. Custom article pages can also be grouped neatly beneath the Articles menu.",
  },
  {
    actionHref: "/dashboard?panel=settings&settings=imports&import=bridge",
    actionLabel: "Set up Adobe Bridge",
    details: [
      "Download the PhotoView.io Adobe Bridge extension",
      "Select finished photographs in Bridge",
      "Choose Tools → PhotoView.io → Publish selected photos",
      "Publish into a new or existing PhotoView portfolio",
      "JPEG, PNG, WebP, HEIC, HEIF, and TIFF files up to 50 MB are supported",
      "Original files remain untouched and nothing is synchronized",
    ],
    eyebrow: "Subscriber-inspired publishing",
    title: "Publish directly from Adobe Bridge",
    summary: "PhotoView now includes an Adobe Bridge publish extension. It sends selected finished photographs straight into the PhotoView portfolio you choose, using the same private 90-day import key as Lightroom and Smart Folders.",
  },
  {
    actionHref: "/dashboard?panel=settings&settings=imports",
    actionLabel: "Import a SmugMug ZIP",
    details: [
      "Download one gallery from SmugMug and save its emailed ZIP",
      "Choose the ZIP and confirm the new PhotoView portfolio name",
      "JPEG, PNG, WebP, HEIC, HEIF, and TIFF photos are supported",
      "Videos and unrelated files are skipped",
      "The new portfolio stays private until you review and publish it",
      "This is a one-time copy with no API connection or synchronization",
    ],
    eyebrow: "New import option",
    title: "Move a SmugMug gallery from a ZIP",
    summary: "SmugMug Import now accepts a gallery ZIP directly. PhotoView safely checks the archive, creates a private draft portfolio, and transfers its supported photographs through the normal secure upload pipeline—without requiring SmugMug API access.",
  },
  {
    actionHref: "/dashboard?panel=library",
    actionLabel: "Organize photos in Library",
    details: [
      "Drag the divider to make the Details panel wider or narrower",
      "Choose Expand for a full-width photo information workspace",
      "Scroll through every field without losing the Save changes button",
      "Save captions, tags, category, trip, location, date, camera, lens, story, and private notes",
      "Search and filter across every portfolio, then use bulk actions for faster cleanup",
    ],
    eyebrow: "New Library workflow",
    title: "A roomier workspace for photo details",
    summary: "Library now gives photographers more room to review and organize each image. Resize the Details panel by dragging its divider, expand it across the workspace when you want maximum focus, and save photo information explicitly without leaving the Library.",
  },
  {
    actionHref: "/dashboard?panel=website",
    actionLabel: "Open My Website",
    details: [
      "Turn sectional highlighting off for an unobstructed Live Canvas",
      "Turn it back on whenever you want editing guidance",
      "PhotoView remembers the choice on that browser",
      "Toolbar labels remain available even while highlights are off",
    ],
    eyebrow: "Editing preference",
    title: "Choose when website editing highlights appear",
    summary: "The Highlights switch now lets experienced photographers work with a clean canvas while keeping guided editing one click away. The setting changes only the editing workspace; it never changes the published website.",
  },
  {
    actionHref: "/dashboard?panel=website",
    actionLabel: "Add an email signup form",
    details: [
      "Paste one form code or hosted signup link",
      "Choose Take a Tour → Add a lead capture form for guided setup",
      "Works with every website template, including Fully Custom",
      "Supports AWeber, Mailchimp, GetResponse, Kit, ActiveCampaign, Drip, Constant Contact, MailerLite, and GoHighLevel",
      "Your email provider continues to manage contacts, confirmations, autoresponders, and unsubscribes",
    ],
    eyebrow: "New website feature",
    title: "Add your existing email signup form",
    summary: "Open My Website → Home page blocks → Email signup form, then paste the form code or hosted link from your email provider. Add an optional heading and introduction, preview the result, and publish—without maintaining a second contact list inside PhotoView.",
  },
  {
    actionHref: "/dashboard?panel=website",
    actionLabel: "Explore the new website controls",
    details: [
      "Set one portfolio sequence for every template, including fully custom layouts",
      "Drag portfolios into order or use accessible Move up and Move down controls",
      "Use the Left and Right Arrow keys to browse photographs on a computer",
      "Hide onscreen photo arrows while keeping keyboard and mobile swipe navigation",
      "Adjust About bio text size independently",
      "Import JPEG XL, PSD, and PSB originals with web-ready display copies",
      "Choose which portfolios appear on your website",
      "Fine-tune section headline sizes and website footer spacing",
    ],
    eyebrow: "Subscriber-inspired improvements",
    title: "More control over your PhotoView website",
    summary: "Thanks to thoughtful suggestions from PhotoView subscribers, portfolio sequencing is now available site-wide and several new design and import controls are ready to use. Your saved portfolio order carries through Live Canvas, Preview, published sites, and custom portfolio grids.",
  },
  {
    actionHref: "/dashboard?panel=website",
    actionLabel: "Review website updates",
    details: [
      "Hide file names across every website portfolio",
      "Clear Save product confirmation and validation",
      "Reliable saving for multiple products in one category",
      "No page jump after adding a third product",
      "Clean website Preview with current PhotoView content",
      "Archive cards use portfolio covers and open the right portfolio",
      "Scroll Stack controls update Canvas, Preview, and published sites",
      "All 31 templates now show only controls that work",
    ],
    eyebrow: "System update",
    title: "October 18 fixes and improvements",
    summary: "Today’s update makes website editing and affiliate gear setup clearer and more dependable. PhotoView now confirms successful product saves, explains exactly why an invalid product was not saved, keeps photographers in place while adding gear, and ensures every visible website-template switch changes the live result as expected.",
  },
  {
    actionHref: "/dashboard?panel=website",
    actionLabel: "Open website controls",
    details: [
      "One switch for every website portfolio",
      "Works on desktop and mobile",
      "Captions and portfolio titles stay visible",
      "Original filenames remain unchanged",
    ],
    eyebrow: "New feature",
    title: "Hide photo file names across your website",
    summary: "Use My Website → Template controls → Hide photo file names to remove filename labels throughout every website template. Save and publish once to apply the setting across desktop and mobile displays.",
  },
  {
    actionHref: "/dashboard?panel=website",
    actionLabel: "Open website builder",
    details: [
      "Connect a domain you already own",
      "Automatic DNS provider detection",
      "One-click setup with supported DNS providers",
      "Direct link to recognized DNS settings",
      "Exact DNS records with copy buttons",
      "Automatic ownership and connection checks",
      "Automatic root and www redirect",
      "PhotoView.io address remains available",
    ],
    eyebrow: "Website publishing",
    title: "Self-service custom domains",
    summary: "Connect a purchased domain to a published PhotoView website without a support ticket. Supported DNS providers offer one-click setup, while guided records remain available everywhere. PhotoView also connects the matching root or www address and permanently redirects it to the visitor address you choose.",
  },
  {
    actionHref: "/dashboard?panel=settings&settings=imports",
    actionLabel: "Open Lightroom setup",
    details: [
      "Up to 50 MB per rendered image",
      "Original rendered file preserved",
      "No resizing or cropping during import",
      "New plug-in update checks",
    ],
    eyebrow: "Lightroom Classic",
    title: "Lightroom Plugin now transfers images up to 50MB",
    summary: "Send large finished photographs directly from Lightroom Classic into a new or existing PhotoView portfolio. The secure direct transfer bypasses ordinary browser upload limits.",
  },
  {
    details: [
      "Cinematic full-screen opening",
      "Scroll-stacked portfolio panels",
      "Continuously moving image strip",
      "Responsive mobile sequence",
    ],
    eyebrow: "Website templates",
    title: "New Scroll Stack portfolio template",
    summary: "Turn selected PhotoView portfolios into an immersive scrolling story. Large project panels layer into view, then lead visitors into a moving strip of additional photographs.",
  },
  {
    eyebrow: "About page",
    title: "Introduce yourself with video",
    summary: "Upload an MP4 or MOV to the About page instead of a still photograph. Visitors receive familiar playback controls, while your saved photo remains available as the poster and fallback.",
  },
  {
    actionHref: "/tutorials",
    actionLabel: "View all tutorials",
    details: [
      "Builder tour",
      "Templates",
      "Brand identity",
      "Homepage",
      "Hero",
      "Featured work",
      "Custom sections",
      "About page",
      "Desktop and mobile",
      "Preview and publish",
    ],
    eyebrow: "Help center",
    title: "Complete illustrated tutorial series",
    summary: "Follow ten step-by-step guides covering the entire My Website workflow, from the first builder tour through previewing, publishing, and future updates.",
  },
  {
    eyebrow: "Desktop workflow",
    title: "Multiple Smart Folders",
    summary: "Create separate watched-folder routes for different export folders, portfolios, clients, or websites. One desktop uploader can monitor up to 12 routes.",
  },
  {
    details: [
      "Kinetic Headline",
      "Atelier Split",
      "Triptych Stage",
      "Commercial Casebook",
      "Studio Split",
      "Swiss Sequence",
      "Object Stage",
      "Specimen Wall",
      "Quiet Sequence",
      "Acclaim Portfolio",
    ],
    eyebrow: "Website templates",
    title: "Ten distinctive portfolio experiences",
    summary: "Choose a new visual experience without rebuilding your content. Every template uses the same PhotoView portfolios and adapts to desktop and mobile.",
  },
  {
    details: ["Editorial Story", "Cinematic Chapters", "Museum Index", "Editorial Rail", "Masonry Journal", "Dark Filmstrip", "Coral Panorama"],
    eyebrow: "Website storytelling",
    title: "Story, index, and panorama templates",
    summary: "Present projects as immersive stories, cinematic chapters, exhibition indexes, full-frame journals, filmstrips, or a horizontal panorama contact sheet.",
  },
  {
    eyebrow: "Website builder",
    title: "Custom Home blocks and pages",
    summary: "Add movable Text blocks and Portfolio grids to Home, automatically group public portfolios by Gallery, create up to five independent custom pages, and choose Adaptive Width or Full Screen.",
  },
  {
    eyebrow: "Live embeds",
    title: "Multiple embed profiles",
    summary: "Save separate named embed tabs for different websites, Shopify placements, products, partners, or campaigns while managing every image from PhotoView.",
  },
  {
    details: [
      "Save up to 12 background images",
      "Switch backgrounds without uploading again",
      "Use a solid color without deleting saved images",
      "Adjust brightness and Screen back",
    ],
    eyebrow: "Website design",
    title: "Multiple saved website backgrounds",
    summary: "Build a reusable background collection for one website, switch among saved images whenever you like, or temporarily use a solid color while every uploaded background remains available.",
  },
  {
    eyebrow: "Privacy",
    title: "Gallery and Portfolio two-factor protection",
    summary: "Add a password and email verification to protected Galleries and Portfolios when client work needs an additional layer of access control.",
  },
  {
    eyebrow: "Affiliate workflow",
    title: "Quick Add Gear",
    summary: "Turn a plain-English equipment list into reviewable camera, lens, and accessory tiles with retailer images, descriptions, and approved affiliate links.",
  },
  {
    eyebrow: "Publishing",
    title: "Smarter articles and social campaigns",
    summary: "Schedule approved educational articles, build reusable social campaign designs, and keep PhotoView links, calls to action, and selected photographs connected.",
  },
]

export function ReleaseNotifications({ isDark }: { isDark: boolean }) {
  const [hasUnread, setHasUnread] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const initializationTimer = window.setTimeout(() => {
      const readBundle = window.localStorage.getItem(RELEASE_READ_STORAGE_KEY)
      const dismissedBundle = window.localStorage.getItem(RELEASE_DISMISSED_STORAGE_KEY)
      setHasUnread(readBundle !== RELEASE_BUNDLE_ID && dismissedBundle !== RELEASE_BUNDLE_ID)
    }, 0)
    return () => window.clearTimeout(initializationTimer)
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false)
        buttonRef.current?.focus()
      }
    }
    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node
      if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) {
        setIsOpen(false)
      }
    }

    window.addEventListener("keydown", closeOnEscape)
    window.addEventListener("mousedown", closeOnOutsideClick)
    return () => {
      window.removeEventListener("keydown", closeOnEscape)
      window.removeEventListener("mousedown", closeOnOutsideClick)
    }
  }, [isOpen])

  const openNotifications = () => {
    setIsOpen((current) => {
      const nextValue = !current
      if (nextValue && hasUnread) {
        window.localStorage.setItem(RELEASE_READ_STORAGE_KEY, RELEASE_BUNDLE_ID)
        setHasUnread(false)
      }
      return nextValue
    })
  }

  const dismissNotifications = () => {
    window.localStorage.setItem(RELEASE_READ_STORAGE_KEY, RELEASE_BUNDLE_ID)
    window.localStorage.setItem(RELEASE_DISMISSED_STORAGE_KEY, RELEASE_BUNDLE_ID)
    setHasUnread(false)
    setIsOpen(false)
    buttonRef.current?.focus()
  }

  const panel = isOpen
    ? createPortal(
        <div
          aria-label="What's new in PhotoView.io"
          aria-modal="false"
          className={`fixed right-4 top-16 z-[120] flex max-h-[calc(100vh-5rem)] w-[calc(100vw-2rem)] max-w-md flex-col overflow-hidden rounded-xl border shadow-[0_24px_80px_rgba(20,24,20,0.28)] ${
            isDark ? "border-white/15 bg-[#111310] text-white" : "border-[#d8d0c3] bg-[#fffdf8] text-[#1e211d]"
          }`}
          data-testid="release-notifications-panel"
          ref={panelRef}
          role="dialog"
        >
          <div className={`flex items-start justify-between gap-4 border-b px-5 py-4 ${isDark ? "border-white/10" : "border-[#e2dbcf]"}`}>
            <div>
              <p className={`text-[10px] font-bold uppercase tracking-[0.2em] ${isDark ? "text-[#f0c66f]" : "text-[#9b6d22]"}`}>November 2026 release</p>
              <h2 className="mt-1 flex items-center gap-2 text-xl font-semibold">
                <Sparkles className="size-5 text-[#c58b25]" />
                What&apos;s new
              </h2>
              <p className={`mt-1 text-sm leading-5 ${isDark ? "text-white/60" : "text-[#6f685d]"}`}>Review the latest Library, website-building, navigation, and audience-growth improvements.</p>
            </div>
            <button
              aria-label="Close notifications"
              className={`grid size-9 shrink-0 place-items-center rounded-md border ${isDark ? "border-white/15 bg-white/[0.05]" : "border-[#d8d0c3] bg-white"}`}
              onClick={() => setIsOpen(false)}
              type="button"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="overscroll-contain overflow-y-auto" data-testid="release-notifications-list">
            {releaseNotifications.map((notification) => (
              <article className={`border-b px-5 py-4 ${isDark ? "border-white/10" : "border-[#e8e1d6]"}`} key={notification.title}>
                <p className={`text-[10px] font-bold uppercase tracking-[0.18em] ${isDark ? "text-[#f0c66f]" : "text-[#9b6d22]"}`}>{notification.eyebrow}</p>
                <h3 className="mt-1 text-base font-semibold">{notification.title}</h3>
                <p className={`mt-1.5 text-sm leading-6 ${isDark ? "text-white/65" : "text-[#625c52]"}`}>{notification.summary}</p>
                {notification.details ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {notification.details.map((detail) => (
                      <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${isDark ? "border-white/15 bg-white/[0.05] text-white/75" : "border-[#d9d1c3] bg-white text-[#5f584d]"}`} key={detail}>
                        {detail}
                      </span>
                    ))}
                  </div>
                ) : null}
                {notification.actionHref && notification.actionLabel ? (
                  <a
                    className={`mt-3 inline-flex rounded-md border px-3 py-2 text-xs font-semibold ${
                      isDark ? "border-[#d8a84f]/45 bg-[#d8a84f]/10 text-[#f7dd9a]" : "border-[#b68a3b] bg-[#fff8e8] text-[#755019]"
                    }`}
                    href={notification.actionHref}
                    rel={notification.actionHref.startsWith("http") ? "noreferrer" : undefined}
                    target={notification.actionHref.startsWith("http") ? "_blank" : undefined}
                  >
                    {notification.actionLabel}
                  </a>
                ) : null}
              </article>
            ))}
          </div>

          <div className={`sticky bottom-0 border-t p-4 ${isDark ? "border-white/10 bg-[#111310]" : "border-[#d8d0c3] bg-[#fffdf8]"}`}>
            <button
              className={`flex w-full items-center justify-center gap-2 rounded-md border px-4 py-3 text-sm font-semibold ${
                isDark ? "border-[#d8a84f]/45 bg-[#d8a84f]/15 text-[#f7dd9a]" : "border-[#1f2a24] bg-[#1f2a24] text-white"
              }`}
              data-testid="dismiss-release-notifications"
              onClick={dismissNotifications}
              type="button"
            >
              <Check className="size-4" />
              Dismiss
            </button>
          </div>
        </div>,
        document.body,
      )
    : null

  return (
    <>
      <button
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-label={hasUnread ? "New PhotoView notifications" : "PhotoView notifications"}
        className={`relative grid size-10 shrink-0 place-items-center rounded-md border transition ${
          hasUnread
            ? isDark
              ? "border-[#d84a40]/60 bg-[#b42318]/15 text-[#ff827a]"
              : "border-[#d84a40] bg-[#fff0ee] text-[#b42318]"
            : isDark
              ? "border-white/15 bg-white/10 text-white"
              : "border-[#d4cdc0] bg-white text-[#1e211d]"
        }`}
        data-testid="release-notifications-button"
        onClick={openNotifications}
        ref={buttonRef}
        title={hasUnread ? "Open What's new to review unread PhotoView features" : "Open What's new and revisit recent PhotoView features"}
        type="button"
      >
        <span className={hasUnread ? "photoview-notification-bell-unread" : ""}>
          <Bell className="size-4" />
        </span>
        {hasUnread ? <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-2 rounded-full bg-[#d92d20] ring-2 ring-white" /> : null}
      </button>
      {panel}
    </>
  )
}
