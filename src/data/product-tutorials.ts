export type ProductTutorial = {
  slug: string
  order: number
  title: string
  summary: string
  introduction?: string
  outcome: string
  readTime: string
  category: "Build your website" | "Publish from Adobe" | "Protect your archive"
  sources?: Array<{ href: string; label: string }>
  author?: {
    name: string
    note: string
  }
  beforeYouStart: string[]
  checklist: string[]
  screenshot: {
    src: string
    alt: string
    caption: string
  }
  steps: {
    heading: string
    body: string[]
    tip?: string
    image?: {
      src: string
      alt: string
      caption: string
      width: number
      height: number
    }
  }[]
}

export const productTutorials: ProductTutorial[] = [
  {
    slug: "my-website-beginners-tour",
    order: 1,
    title: "My Website: A Complete Beginner’s Tour",
    summary: "Learn where the main website controls live and how the editor, Live Canvas, preview, and publishing tools work together.",
    outcome: "You will know how to move around My Website, make a safe draft change, preview it, and save it.",
    readTime: "7 min",
    category: "Build your website",
    beforeYouStart: [
      "Sign in on a desktop or laptop for the most comfortable editing workspace.",
      "Choose one small change to practice with. Nothing becomes public until you publish.",
    ],
    checklist: [
      "You can open and close cards in the left editing panel.",
      "You know the difference between Live Canvas, Preview, Save, and Publish.",
      "You checked the draft at desktop and mobile canvas sizes.",
      "The unsaved-changes warning cleared after you saved.",
    ],
    screenshot: {
      src: "/tutorials/website-builder-overview.webp",
      alt: "PhotoView My Website editor with page controls on the left and the Live Canvas on the right",
      caption: "The left panel contains the settings for the selected page. The Live Canvas on the right shows the effect of your changes before publishing.",
    },
    steps: [
      {
        heading: "Open My Website",
        body: [
          "Sign in to PhotoView and select My Website from the dashboard. The editor opens on the Home page.",
          "The page selector in the top toolbar lets you move among Home, About, Contact, and the other pages you have enabled.",
        ],
      },
      {
        heading: "Understand the two working areas",
        body: [
          "Use the left panel to edit identity, template styling, page blocks, text, images, and visibility. Use the Live Canvas to see the result.",
          "Open a card in the left panel to reveal its controls. The eye button shows or hides a block. The dotted handle lets you drag movable Home-page blocks into a new order.",
        ],
      },
      {
        heading: "Use the top toolbar",
        body: [
          "Switch between desktop and mobile canvas sizes to check responsive behavior. Highlights explains the controls on the current page, Ask AI How To answers a specific PhotoView question, and Tours walks you through a complete task.",
          "Every top control also has a short hover label, even when Highlights is off. Select Highlights to turn sectional highlighting off when you want an unobstructed preview, then turn it on again whenever you want editing guidance. PhotoView remembers the choice on that browser.",
          "The status near Save tells you whether you are editing an unpublished draft.",
        ],
      },
      {
        heading: "Make and save one draft change",
        body: [
          "Open a text field, make a small change, and check the Live Canvas. Select Save when the result is correct.",
          "Saving preserves the draft. It does not make the change public.",
        ],
        tip: "Work in small groups of changes and save after each group. It is much easier to spot which setting caused an unexpected result.",
      },
      {
        heading: "Preview before publishing",
        body: [
          "Select Preview in the Live Canvas header to inspect the website without the editing controls.",
          "Publishing is a separate action. Nothing in this beginner exercise needs to go live until you are ready.",
        ],
      },
    ],
  },
  {
    slug: "choose-website-template",
    order: 2,
    title: "Choose the Right Website Template",
    summary: "Compare PhotoView templates by presentation style, image shape, navigation, and the kind of story you want the site to tell.",
    outcome: "You will select a template that suits your photographs and understand what changes when a new template is applied.",
    readTime: "8 min",
    category: "Build your website",
    beforeYouStart: [
      "Prepare at least one portfolio containing portrait, landscape, panoramic, and square photographs when possible.",
      "Decide whether visitors should experience one image at a time, scan a collection, or move through a story.",
    ],
    checklist: [
      "The template supports the natural shapes of your photographs without unwanted cropping.",
      "Long names, headings, and navigation labels remain readable.",
      "Photo filename labels are shown or hidden consistently across the complete website.",
      "The site-wide portfolio sequence is intentional and remains consistent when templates change.",
      "Onscreen viewer arrows match your preference while keyboard arrows and mobile swiping still work.",
      "Template-specific controls such as headline size, color, font, speed, and position behave as expected.",
      "The complete template works on both desktop and mobile.",
    ],
    screenshot: {
      src: "/tutorials/choose-template.webp",
      alt: "PhotoView website builder displaying the Coral Panorama photography template",
      caption: "Templates change the presentation system—such as the panoramic contact sheet shown here—while continuing to use your own identity, photographs, portfolios, and captions.",
    },
    steps: [
      {
        heading: "Decide how visitors should experience the work",
        body: [
          "Choose a quiet editorial template when captions and projects should lead. Choose a cinematic template when one photograph at a time should dominate. Choose a masonry or panorama template when visitors should scan many differently shaped photographs.",
          "Do not choose only by color. Colors, type, spacing, and image treatments can be adjusted after the overall presentation is right.",
        ],
      },
      {
        heading: "Open the template chooser",
        body: [
          "In My Website, open Home and find Template controls. Open the template chooser and review the miniature previews.",
          "Select a template to apply its recommended starting layout to the draft.",
        ],
      },
      {
        heading: "Test with your real photographs",
        body: [
          "Look at portrait, landscape, square, and panoramic images in the Live Canvas. A template that looks striking with one photograph may not suit the range of your portfolio.",
          "Try the navigation and any template-specific grid, viewer, film-strip, contact-sheet, split-screen, or scrolling-headline controls. PhotoView shows headline size, color, font, speed, slowdown, alignment, and vertical-position controls only on templates that use them.",
          "Outside explicit thumbnail treatments, templates should preserve the complete photograph. If a display crops important content or adds an unexplained gray panel, change the image-fit control or choose a more appropriate template.",
        ],
      },
      {
        heading: "Choose whether the website shows file names",
        body: [
          "In My Website, expand Template controls. Turn on Hide photo file names when you want one universal rule that removes filename labels from every website portfolio and template on both desktop and mobile.",
          "This setting hides only filename-based labels. Captions and portfolio titles remain visible, and PhotoView does not rename or delete the original files stored in your dashboard.",
          "Save the draft and publish the website after changing this control. Standalone public portfolios continue to use their individual Photo display text settings.",
        ],
        tip: "Use the universal website switch for a clean site-wide presentation. Use each portfolio’s Photo display text setting when a standalone portfolio needs a title, caption, filename, any combination of those fields, or no text.",
      },
      {
        heading: "Discourage right-click image saving",
        body: [
          "In My Website, expand Template controls. Turn on Prevent right click to copy image to block the image context menu across every portfolio on that website.",
          "Save the draft and publish the website after changing the control. The protection applies to desktop and mobile presentations without changing the stored originals.",
          "This is a deterrent, not digital-rights enforcement. Visitors can still take screenshots, and images displayed by a browser can ultimately be retrieved. Add a watermark and use display-sized public images when stronger protection is appropriate.",
        ],
        tip: "Combine right-click prevention with a subtle watermark. Do not describe either control as making a public image impossible to copy.",
      },
      {
        heading: "Set the portfolio sequence and viewer navigation",
        body: [
          "Open Portfolio sequence above Home page blocks. Drag portfolios into the order visitors should see, or use Move up and Move down. The same sequence works with every template, including Fully Custom, and remains in place when you switch templates.",
          "In Template controls, turn on Hide onscreen photo navigation arrows when the viewer should look quieter. Desktop Left and Right Arrow keys and mobile left-or-right swiping continue to move through photographs.",
          "Save the draft, then test the sequence and both navigation methods in Preview before publishing.",
        ],
      },
      {
        heading: "Check desktop and mobile",
        body: [
          "Use both canvas buttons in the toolbar. Pay special attention to long photographer names, menu labels, captions, and portrait-oriented photographs.",
          "If the structure works in both sizes, refine it with Template controls instead of changing templates repeatedly.",
        ],
      },
      {
        heading: "Save the selected template",
        body: [
          "Select Save to keep the template in your website draft. Then open Preview and review the complete page from top to bottom.",
        ],
        tip: "Your photographs remain yours when templates change. The template controls their presentation, not the underlying portfolio files.",
      },
    ],
  },
  {
    slug: "website-name-logo-brand-identity",
    order: 3,
    title: "Set Your Website Name, Logo, and Brand Identity",
    summary: "Create a clear public identity using your photographer name, optional logo, colors, typography, and navigation labels.",
    outcome: "You will create a consistent website header that identifies you without competing with your photographs.",
    readTime: "7 min",
    category: "Build your website",
    beforeYouStart: [
      "Choose the exact public name visitors should remember.",
      "If you will use a logo, prepare a clean transparent PNG and keep a text-only fallback in mind.",
    ],
    checklist: [
      "Your name or logo is readable against every header treatment.",
      "Typography and colors are consistent across more than one page.",
      "Navigation labels are short and understandable on a phone.",
      "The identity supports the photography instead of overpowering it.",
    ],
    screenshot: {
      src: "/tutorials/website-identity.webp",
      alt: "PhotoView website editor showing a photography site identity above a large hero image",
      caption: "Website identity appears at the top of the Live Canvas. Keep the name readable and use the template controls to support—not overpower—the photography.",
    },
    steps: [
      {
        heading: "Open Website identity",
        body: [
          "Open My Website, choose Home, and expand Website identity in the left panel.",
          "Enter the public photographer or studio name exactly as you want visitors to see it.",
        ],
      },
      {
        heading: "Add an optional logo",
        body: [
          "Upload a clean logo with enough contrast for the chosen header. A transparent PNG works well for most marks.",
          "Preview the result at desktop and mobile sizes. If the logo becomes unreadable when small, use the text identity instead.",
        ],
      },
      {
        heading: "Choose supporting typography and colors",
        body: [
          "Open Template controls to choose the type and color treatment. Use one strong display choice and a highly readable body treatment.",
          "Choose a solid background or upload background images to the reusable background library. Switching to a color does not delete the saved images, so you can return to them later without uploading again.",
          "Check text over photographs as well as text on the page background.",
        ],
      },
      {
        heading: "Keep navigation labels short",
        body: [
          "Use familiar labels such as Home, About, Portfolios, Stories, and Contact. Short labels fit more reliably on phones.",
          "Your identity and navigation should make the site understandable within a few seconds.",
        ],
      },
      {
        heading: "Save and review the complete header",
        body: [
          "Save the draft, open Preview, and visit more than one page. Confirm that the name, logo, navigation, and colors remain consistent.",
        ],
      },
    ],
  },
  {
    slug: "build-photography-homepage",
    order: 4,
    title: "Build an Effective Photography Homepage",
    summary: "Arrange Hero, Featured Work, portfolios, film strips, and text sections into a focused introduction to your photography.",
    outcome: "You will create a homepage with a clear opening, a strong edit, and an intentional path into the rest of your work.",
    readTime: "9 min",
    category: "Build your website",
    beforeYouStart: [
      "Choose the three most important things a first-time visitor should see or do.",
      "Finish the portfolio covers and titles you expect to feature.",
    ],
    checklist: [
      "The first screen clearly identifies you and the kind of work you make.",
      "Featured Work and All Portfolios do not repeat the same visual job unnecessarily.",
      "Text, portfolio grids, film strips, and Accordion Story chapters appear in a deliberate order.",
      "Hidden or unfinished sections do not appear in Preview.",
      "A visitor has an obvious next step into a portfolio, story, About page, or Contact page.",
    ],
    screenshot: {
      src: "/tutorials/build-homepage.webp",
      alt: "Comparison showing custom homepage sections and the resulting PhotoView photography site",
      caption: "Home-page blocks let you create a deliberate sequence instead of placing every portfolio in one uninterrupted wall.",
    },
    steps: [
      {
        heading: "Choose one job for the homepage",
        body: [
          "Decide whether the homepage should introduce your range, lead with one current story, or direct visitors to a few specialties.",
          "A homepage is an edit, not an inventory. Keep the strongest destinations visible and let deeper pages hold the complete work.",
        ],
      },
      {
        heading: "Start with the Hero",
        body: [
          "Use one photograph, one video, or a rotating portfolio. Choose Fill frame for an immersive crop or Show full image when the entire composition must remain visible.",
          "Use a short headline and optional story label only when they add context.",
        ],
      },
      {
        heading: "Add Featured Work",
        body: [
          "Select a focused portfolio or curated group for Featured Work. Pick the display style that respects the photographs: slideshow, thumbnails, film strip, cover cards, or full-frame grid.",
        ],
      },
      {
        heading: "Create visual chapters",
        body: [
          "Use Text blocks to introduce subjects such as Portraits, Landscape, Travel, or Products. Follow each label with a Portfolio grid containing only the relevant destinations.",
          "A Film Strip can create a compact visual transition under the Hero or between larger sections.",
          "Use Accordion Story when you want two to six expandable chapters. Rename starter tabs such as Origin, write the story for each chapter, and optionally select a portfolio whose cover supplies the chapter image. Desktop uses vertical chapter tabs; mobile becomes a stacked accordion.",
        ],
      },
      {
        heading: "Reorder, hide, and review",
        body: [
          "Drag blocks into the intended reading order and use the eye controls to hide anything that is not ready.",
          "Review the full page in Preview. Remove repeated ideas and make sure the most important work appears before a visitor needs to scroll far.",
        ],
      },
    ],
  },
  {
    slug: "create-perfect-hero-section",
    order: 5,
    title: "Create the Perfect Hero Section",
    summary: "Control the Hero photograph, framing, heading, story label, text alignment, and background treatment.",
    outcome: "You will create a strong first screen without accidental cropping, black letterboxing, or unwanted overlay text.",
    readTime: "8 min",
    category: "Build your website",
    beforeYouStart: [
      "Choose a Hero source with enough resolution for a large display.",
      "Identify any part of the composition—such as a face, horizon, or architectural edge—that must never be cropped.",
    ],
    checklist: [
      "The important part of the image remains visible on desktop and mobile.",
      "Optional story-label text appears only when you intentionally enable it.",
      "Headline size, alignment, vertical position, color, and font remain readable.",
      "Any image frame is intentional; choose None when you do not want a thin, gold, shadow, or print treatment.",
      "Full-image space reveals the selected website background instead of an accidental gray or black box.",
    ],
    screenshot: {
      src: "/tutorials/hero-controls.webp",
      alt: "PhotoView Hero settings with the Show story label switch and the resulting hero image",
      caption: "Use the explicit Show story label switch when you do not want the small label. You do not need to erase the field or enter a blank space.",
    },
    steps: [
      {
        heading: "Open the Hero block",
        body: [
          "In My Website, open Home and expand Hero. Select the image, video, or portfolio source you want visitors to see first.",
        ],
      },
      {
        heading: "Choose how the image fits",
        body: [
          "Choose Fill frame when edge-to-edge impact matters and some cropping is acceptable. Choose Show full image when the entire composition must remain visible.",
          "When Show full image leaves space around the photograph, PhotoView uses the current website background color or background image instead of black.",
        ],
      },
      {
        heading: "Set the heading and supporting text",
        body: [
          "Edit the website-only Hero heading in the Hero controls. This text is independent from the portfolio title.",
          "Keep overlay copy short, choose its alignment, and check that it remains readable over both bright and dark areas.",
          "Templates with a moving headline add controls for size, color, font, scroll speed, center slowdown, and vertical position. Use one circulating copy of the headline; PhotoView repeats it only as needed to keep the motion continuous without leaving an empty screen.",
        ],
      },
      {
        heading: "Show or hide the story label",
        body: [
          "Use Show story label to control the small label above the headline. Turn it off when the photograph and main heading need a quieter presentation.",
          "Use Image frame in Template controls to choose None, Thin, Gold, Shadow, or Print. Frame thickness applies only when the selected frame supports it; choose None to remove an unwanted gold or decorative box.",
        ],
      },
      {
        heading: "Check several screens",
        body: [
          "Preview desktop and mobile. Look for cropped faces, cut-off architecture, text near the image edge, and low contrast.",
          "Save once the Hero works at both sizes.",
        ],
        tip: "If one source photograph cannot work at both wide and narrow sizes, Show full image is usually safer than forcing a severe Fill frame crop.",
      },
    ],
  },
  {
    slug: "display-best-work-homepage",
    order: 6,
    title: "Display Your Best Work on the Homepage",
    summary: "Choose the right portfolio source, image order, covers, and display style for the Featured Work section.",
    outcome: "You will present a concise selection in an arrangement that respects each photograph’s natural shape.",
    readTime: "8 min",
    category: "Build your website",
    beforeYouStart: [
      "Complete the source portfolio’s image order, visibility, title, and cover.",
      "Decide whether the section should display photographs directly or act as a set of portfolio destinations.",
    ],
    checklist: [
      "Only finished, visible photographs appear.",
      "Featured Work and All portfolios use independent selections.",
      "The opening images are strong and near-duplicates are separated or removed.",
      "Full-frame presentations preserve natural image proportions; only thumbnail treatments crop.",
      "Captions and portfolio titles come from subscriber content rather than unexplained starter labels.",
      "Controls, links, and horizontal movement remain understandable on mobile.",
    ],
    screenshot: {
      src: "/tutorials/featured-work.webp",
      alt: "PhotoView Featured Work controls with Full-frame grid selected and mixed-orientation photographs in the Live Canvas",
      caption: "Full-frame grid keeps portrait, landscape, square, and panoramic photographs in their natural proportions instead of forcing uniform crops.",
    },
    steps: [
      {
        heading: "Prepare the source portfolio",
        body: [
          "Choose a portfolio with a deliberate sequence and no unfinished work. Set strong titles, captions, and a cover where the selected presentation uses them.",
        ],
      },
      {
        heading: "Open Featured Work",
        body: [
          "In Home page blocks, expand Featured Work and select the portfolio or selection to feature.",
          "Showing, hiding, or selecting content in Featured Work does not change the separate All portfolios block. Configure each block independently.",
          "Use Portfolio sequence above Home page blocks when you want one site-wide portfolio order shared by every template and custom portfolio grid.",
        ],
      },
      {
        heading: "Choose a presentation",
        body: [
          "Use a slideshow for a slow, focused sequence; thumbnail grid for quick scanning; film strip for a compact horizontal edit; cover cards for portfolio destinations; or Full-frame grid for mixed orientations without cropping.",
        ],
      },
      {
        heading: "Edit for pace",
        body: [
          "Begin with one of the strongest photographs, vary distance and orientation, and avoid several near-duplicates in a row.",
          "A shorter selection usually creates a stronger first impression than showing every good photograph.",
        ],
      },
      {
        heading: "Test interaction and save",
        body: [
          "Click through the presentation in Live Canvas and Preview. Check hover text, captions, lightbox behavior, and mobile spacing before saving.",
        ],
      },
    ],
  },
  {
    slug: "organize-homepage-custom-sections",
    order: 7,
    title: "Organize Your Homepage with Custom Sections",
    summary: "Use Text blocks and Portfolio grids to separate your work into subjects, specialties, stories, or services.",
    outcome: "You will break a long homepage into clear, movable sections that visitors can understand quickly.",
    readTime: "7 min",
    category: "Build your website",
    beforeYouStart: [
      "Write a short list of the specialties, services, or stories that visitors actually need.",
      "Choose whether each idea needs a heading, a group of portfolio destinations, or an expandable Accordion Story chapter.",
    ],
    checklist: [
      "Each section has one clear purpose and a visitor-friendly heading.",
      "Portfolio grids contain only the destinations relevant to their chapter.",
      "Accordion Story tabs use meaningful names instead of untouched starter text such as Origin.",
      "The reading order works from top to bottom without repeated introductions.",
      "Sections you may use later are hidden rather than published unfinished.",
      "Any email signup form sends visitors to the intended provider and list.",
    ],
    screenshot: {
      src: "/tutorials/custom-sections.webp",
      alt: "PhotoView custom Text block controls with title, body, alignment, visibility, and move controls",
      caption: "Every custom block can be edited, shown or hidden, moved in the Home-page sequence, or removed. PhotoView supports up to 12 custom Home blocks.",
    },
    steps: [
      {
        heading: "Plan the sections",
        body: [
          "List the two to five categories that matter most to visitors, such as Portraits, Landscapes, Travel, Products, or Recent Stories.",
          "Use the language a prospective visitor would recognize, not internal folder names.",
        ],
      },
      {
        heading: "Add a Text block",
        body: [
          "Under Home page blocks, select Text block. Add a short title and optional introduction, then choose the alignment.",
          "Use the text as a chapter heading rather than a long essay.",
        ],
      },
      {
        heading: "Add a Portfolio grid",
        body: [
          "Select Portfolio grid and choose only the portfolios that belong under that chapter.",
          "Repeat the Text block and Portfolio grid pattern for other specialties when it improves clarity.",
        ],
      },
      {
        heading: "Add an Accordion Story when the visitor should reveal chapters",
        body: [
          "Open Accordion Story in the left menu and turn on Show on website. Replace My story with the complete section heading, then rename every starter tab so it describes the real chapter.",
          "Use each Story field for the text revealed by that tab. You can arrange two to six chapters, reorder them, and optionally choose a portfolio cover as the chapter image. Choose No image for a text-only chapter.",
          "Check the wide vertical tabs in Desktop Preview and the stacked accordion in Mobile Preview before publishing.",
        ],
      },
      {
        heading: "Add an email signup form when you want to grow a list",
        body: [
          "Under Home page blocks, open Email signup form. Paste the form embed code or hosted signup link from AWeber, Mailchimp, GetResponse, Kit, ActiveCampaign, Drip, Constant Contact, MailerLite, or GoHighLevel.",
          "Add a short heading and supporting sentence, then save and submit a test address in Preview. The email provider—not PhotoView—continues to manage contacts, confirmations, autoresponders, and unsubscribes.",
        ],
        tip: "Choose Take a Tour → Add a lead capture form when you want the guided version of this setup.",
      },
      {
        heading: "Move and hide blocks",
        body: [
          "Drag blocks with the dotted handle or use the move controls inside the open card. Use the eye control to hide a section without deleting its setup.",
        ],
      },
      {
        heading: "Keep the page edited",
        body: [
          "PhotoView supports up to 12 custom Home blocks, but a good homepage rarely needs the maximum. Preview the whole page and remove sections that repeat the same work.",
        ],
      },
    ],
  },
  {
    slug: "build-professional-about-page",
    order: 8,
    title: "Build a Professional About Page",
    summary: "Write a concise photographer biography, choose a useful portrait, and give visitors a natural next step.",
    outcome: "You will publish an About page that explains who you are, what you photograph, and why a visitor should continue.",
    readTime: "8 min",
    category: "Build your website",
    beforeYouStart: [
      "Write down what you photograph, whom you serve, where you work, and the one fact that makes your perspective distinctive.",
      "Prepare a current portrait, working photograph, or a short introduction video if you want media on the page.",
    ],
    checklist: [
      "The first paragraph quickly explains who you are and what you photograph.",
      "The biography is broken into readable paragraphs instead of one long block.",
      "Photo or video media displays correctly, with the still image acting as the video poster and fallback when both are saved.",
      "The About button has the intended label and destination.",
      "Contact or the most relevant portfolio is easy to reach next.",
    ],
    screenshot: {
      src: "/tutorials/about-page.webp",
      alt: "PhotoView published photography site showing About and Contact content",
      caption: "A useful About page combines a recognizable photograph or short introduction video, a focused biography, and an obvious route to Contact or the relevant portfolio.",
    },
    steps: [
      {
        heading: "Open the About page",
        body: [
          "Use the page selector in My Website and choose About me. Turn the page on if it is currently hidden from your website.",
        ],
      },
      {
        heading: "Write for a first-time visitor",
        body: [
          "Begin with what you photograph and where or for whom you work. Add the experience, point of view, or motivation that helps someone understand the work.",
          "Use short paragraphs and remove details that do not help a visitor decide to explore or contact you.",
        ],
      },
      {
        heading: "Choose a portrait, working image, or short video",
        body: [
          "Use a current photograph that feels consistent with your public identity, or upload a short MP4 or MOV introduction video. A portrait, studio view, photograph of you working, or concise on-camera welcome can all be appropriate.",
          "About videos can be up to 200 MB and 90 seconds. They stay paused in the editor and use visitor playback controls in Preview and on the published website.",
          "If you keep both a photo and a video, the video is displayed while the photo acts as its poster and fallback. Remove the video whenever you want to return to the still photograph.",
        ],
      },
      {
        heading: "Add proof selectively",
        body: [
          "Include meaningful exhibitions, clients, publications, awards, or locations when they establish relevant credibility. Avoid turning the page into an unedited résumé.",
        ],
      },
      {
        heading: "Provide a next step",
        body: [
          "The About button defaults to Get in touch and opens Contact. Change its label and destination when it should open a portfolio, booking page, another PhotoView page, or a secure external address.",
          "The button is intentionally inactive in the editable Live Canvas. Test it in Preview and on the published website.",
          "Make Contact available in the navigation when an inquiry is the desired outcome. If the biography mentions a specialty, make the corresponding portfolio easy to find.",
        ],
      },
    ],
  },
  {
    slug: "check-desktop-mobile",
    order: 9,
    title: "Check Your Website on Desktop and Mobile",
    summary: "Use the responsive canvas to catch image crops, long headings, menu issues, and spacing problems before visitors see them.",
    outcome: "You will complete a repeatable desktop-and-mobile quality check of every important page.",
    readTime: "6 min",
    category: "Build your website",
    beforeYouStart: [
      "Save the current draft so the review starts from a known state.",
      "Make a short list of every visible page, portfolio destination, button, and special interaction you need to test.",
    ],
    checklist: [
      "Navigation, logo, headings, and buttons remain readable and tappable.",
      "Faces, horizons, panoramas, and architecture are not damaged by unintended crops.",
      "Scrolling headlines, film strips, slideshows, Accordion Story chapters, and viewers work at both sizes.",
      "Hidden onscreen arrows do not disable desktop keyboard navigation or mobile swiping.",
      "No Save control or floating tool covers a setting or selection.",
      "Every visible page has been checked—not only the top of Home.",
      "The universal filename choice is consistent in every website portfolio at both sizes.",
    ],
    screenshot: {
      src: "/tutorials/mobile-preview.webp",
      alt: "PhotoView website builder showing the Coral Panorama template in the mobile Live Canvas",
      caption: "The mobile canvas is not just a smaller desktop view. Use it to inspect the mobile identity, navigation, image framing, viewers, and horizontal interactions.",
    },
    steps: [
      {
        heading: "Start with desktop",
        body: [
          "Select the desktop canvas button and review the header, Hero, every Home block, footer, and primary pages.",
          "Click menus, portfolio covers, viewers, previous and next controls, and any film strip or contact sheet.",
        ],
      },
      {
        heading: "Switch to mobile",
        body: [
          "Select the phone canvas button. Review the same journey instead of checking only the top of the Home page.",
          "Watch for names that wrap badly, labels that collide, buttons that feel too small, and text that sits too close to the edge.",
          "If filename labels should be removed everywhere, open Template controls and enable Hide photo file names. Confirm that filenames disappear in both desktop and phone previews while captions and portfolio titles remain available.",
        ],
      },
      {
        heading: "Inspect photograph framing",
        body: [
          "Check faces, horizons, architecture, and panoramas. If Fill frame removes essential content, use Show full image or choose a more flexible source image.",
        ],
      },
      {
        heading: "Check reading and interaction",
        body: [
          "Confirm that body text is readable, captions are not clipped, overlays have enough contrast, and horizontally scrolling presentations provide an obvious way to move.",
          "Open Accordion Story chapters, run slideshows, move through split-screen arrows, and watch at least one complete scrolling-headline cycle. A layout can fit correctly while its interaction still feels too fast, too high, or unclear.",
          "When Hide onscreen photo navigation arrows is enabled, verify Left and Right Arrow keys on a computer and swipe left or right on a phone. The controls are hidden, but navigation must remain available.",
        ],
      },
      {
        heading: "Repeat after major changes",
        body: [
          "Run this check whenever you change the template, identity, Hero, navigation, or page order. Save only after both canvas sizes are satisfactory.",
        ],
      },
    ],
  },
  {
    slug: "preview-publish-update-website",
    order: 10,
    title: "Preview, Publish, and Update Your Website",
    summary: "Understand the difference between editing, saving a draft, previewing, publishing, and checking the public website.",
    outcome: "You will publish deliberately and verify that the public site matches the draft you approved.",
    readTime: "7 min",
    category: "Build your website",
    beforeYouStart: [
      "Finish the content, responsive review, and Contact delivery address for every page you intend to publish.",
      "If using a purchased domain, have access to its DNS provider even when the registrar is a different company.",
    ],
    checklist: [
      "The saved draft and Preview match the version you intend to publish.",
      "The PhotoView.io address opens successfully.",
      "For a purchased domain, ownership and DNS checks both pass.",
      "The preferred root or www address opens and the alternate address permanently redirects to it.",
      "The public website, portfolio links, navigation, and Contact workflow work as a visitor would experience them.",
    ],
    screenshot: {
      src: "/tutorials/preview-publish.webp",
      alt: "PhotoView guided publishing screen for a subscriber website",
      caption: "Save preserves your draft; Preview lets you inspect it; Publish website sends the approved version to the public address.",
    },
    steps: [
      {
        heading: "Save the draft",
        body: [
          "Select Save after editing. Wait for the unsaved-change warning to clear before leaving My Website.",
          "A saved draft is not automatically public.",
        ],
      },
      {
        heading: "Open Preview",
        body: [
          "Select Preview in the Live Canvas header. Review the Home page and follow the real navigation to every page affected by the change.",
          "Return to the builder to correct anything that looks wrong.",
        ],
      },
      {
        heading: "Confirm the public address",
        body: [
          "Use Address to review the PhotoView website address or connect one purchased custom domain. Enter the preferred domain, such as example.com or www.example.com. PhotoView also connects the matching root or www address and redirects it to your preferred address.",
          "PhotoView detects many DNS providers. If Set up automatically appears, select it, review and approve the proposed records on the provider's website, then return to PhotoView. PhotoView never asks for the provider password or changes DNS without that approval.",
          "If automatic setup does not appear, open the detected provider and add the displayed A, CNAME, or TXT records exactly as shown. Use the Copy buttons, remove only conflicting records for the same host, and leave unrelated email, MX, SPF, DKIM, and verification records intact.",
          "Return to Address and select Check connection until Ownership verified and DNS points to PhotoView both pass. A pending result can simply mean DNS is still propagating. The PhotoView.io address remains available throughout setup.",
        ],
      },
      {
        heading: "Publish the approved version",
        body: [
          "Select Publish website only after Preview is correct. Confirm the action when prompted.",
          "Publishing updates the public website with the saved version; it does not publish unsaved changes.",
        ],
      },
      {
        heading: "Verify as a visitor",
        body: [
          "Open the public address in a fresh browser tab. Check the changed page on desktop and phone, open at least one portfolio, and test Contact when it was affected.",
          "For future updates, repeat Save, Preview, Publish, and public verification in that order.",
        ],
        tip: "Treat public verification as part of publishing, not as an optional final glance.",
      },
    ],
  },
  {
    slug: "publish-adobe-bridge-to-photoview",
    order: 11,
    title: "Publish from Adobe Bridge to PhotoView",
    summary: "Install the PhotoView extension, bring selected finished photographs into a portfolio, carry Bridge captions with them, and prepare optional WebP files safely.",
    outcome: "You will publish selected photographs from Adobe Bridge into the correct PhotoView portfolio without moving or changing the originals.",
    readTime: "12 min",
    category: "Publish from Adobe",
    author: {
      name: "Larry W. Odom",
      note: "Written by Larry W. Odom; reviewed and edited by PhotoView for product accuracy.",
    },
    beforeYouStart: [
      "Sign in to PhotoView on the computer where Adobe Bridge is installed.",
      "Finish the photographs you intend to publish. Bridge can send JPEG, PNG, WebP, HEIC, HEIF, and TIFF files up to 50 MB each.",
      "Decide whether the photographs should create a new portfolio or be added to an existing one.",
    ],
    checklist: [
      "The PhotoView extension is installed in the Startup Scripts folder for the Bridge version you use.",
      "Your private import key is hidden, has not been shared, and is less than 90 days old.",
      "Any intended caption appears in Bridge’s IPTC Core Description field before publishing.",
      "Optional WebP files are in sRGB, use sensible pixel dimensions, and pass a visual quality check.",
      "Bridge reports the expected number of photographs published to the intended PhotoView portfolio.",
      "The imported photographs, captions, order, privacy, and public display-text setting are correct in PhotoView.",
    ],
    screenshot: {
      src: "/tutorials/adobe-bridge-photoview-publish-markup.webp",
      alt: "PhotoView Adobe Bridge import page annotated with the Settings path, extension download, private-key generation, and installation outline",
      caption: "Open Settings > Imports > Adobe Bridge, download the extension and README, generate a private import key, and follow the installation outline.",
    },
    steps: [
      {
        heading: "Download and install the PhotoView extension",
        body: [
          "In PhotoView, open Settings, choose Imports, and select Adobe Bridge. Select Download extension, unzip the download, and keep PhotoViewIoBridge.jsx with its README while installing.",
          "Quit Bridge. Copy PhotoViewIoBridge.jsx into the Startup Scripts folder for your installed Bridge version, using the exact macOS or Windows location in the README. Reopen Bridge and approve the startup script when Adobe asks.",
          "The extension uses Bridge’s local startup-script system. It does not require an Adobe developer account, an Adobe cloud API key, or Adobe credits.",
        ],
        tip: "If Tools does not contain PhotoView.io after Bridge restarts, confirm that the JSX file is in the Startup Scripts folder for the Bridge version you actually opened.",
      },
      {
        heading: "Generate and protect the private import key",
        body: [
          "On the same PhotoView Adobe Bridge page, select Generate key and then Copy. The subscriber-specific key can also be used by PhotoView’s Lightroom and Smart Folder import tools.",
          "The key expires after 90 days. Treat it like a password: do not place it in screenshots, email it, or share it with another person. Generate a fresh key if Bridge reports that the current one is invalid or expired.",
        ],
      },
      {
        heading: "Add a caption in Adobe Bridge",
        body: [
          "Select a finished photograph in Bridge and open the Metadata workspace or Metadata panel. Expand IPTC Core and enter the portfolio caption in Description, then apply the metadata change to the file.",
          "When Bridge publishes the image, PhotoView reads the embedded XMP Description or IPTC Caption/Abstract and stores it as the photograph’s caption. Keep the text concise; PhotoView stores up to 240 characters for this imported caption.",
          "After import, open Settings > Portfolio in PhotoView. To display captions to visitors, select the portfolio and include Caption under Photo display text. A stored caption is not shown when that display field is disabled.",
        ],
        image: {
          src: "/tutorials/adobe-bridge-iptc-caption.webp",
          alt: "Adobe Bridge Metadata workspace with IPTC Core expanded and the Description field identified for a PhotoView caption",
          caption: "Use IPTC Core > Description for the human-readable caption that PhotoView should import with the photograph.",
          width: 2000,
          height: 1329,
        },
      },
      {
        heading: "Process your images in WebP format",
        body: [
          "WebP is optional: PhotoView also accepts JPEG, PNG, HEIC, HEIF, and TIFF. A carefully exported WebP can reduce transfer and display size, but compare the result with the source at 100% because the best format and quality setting depend on the image.",
          "To convert a layered 16-bit RGB master file in Photoshop into an 8-bit sRGB WebP file without altering the open master document, record the following steps in this exact order: Image > Duplicate; Edit > Assign Profile and choose sRGB; Image > Mode > 8 Bits/Channel; Image > Image Size and set the intended pixel dimensions; File > Automate > Fit Image for the desired size; Filter > Sharpen > Smart Sharpen; then File > Save a Copy and choose WebP.",
          "If your workflow also sets the resolution metadata to 72 ppi, remember: Pixel dimensions—not a 72 ppi resolution label—control how large the image appears in a browser. Apply output sharpening conservatively and inspect the result at 100% before closing the duplicate.",
          "Lossy quality 85 is a practical starting point, not a universal rule. Include XMP and EXIF only when you intend to retain that metadata.",
          "A valid WebP published through the Bridge extension is retained as the uploaded display file, so your export choices matter. PhotoView still validates the file before adding it to the portfolio.",
        ],
        tip: "For an initial test, export one representative image containing fine detail, smooth gradients, and deep shadows. Check it at 100% and in PhotoView before converting a complete portfolio.",
      },
      {
        heading: "Batch only after one file succeeds",
        body: [
          "After a single-file export works, you can run your own tested Photoshop action from File > Automate > Batch, or start the same batch from Bridge with Tools > Photoshop > Batch.",
          "Choose the intended action, source folder, and a separate destination folder. Enable Override Action Save As Commands only when the tested action contains the corresponding save step and you want the Batch destination to control the output location.",
          "Run the first batch on copies and inspect several results before using it for an entire portfolio. A batch can repeat an incorrect color conversion, resize, sharpening choice, or destination just as efficiently as a correct one.",
        ],
        image: {
          src: "/tutorials/photoshop-batch-webp.webp",
          alt: "Photoshop Batch dialog annotated with action, source folder, destination folder, profile-warning, and Save As override controls",
          caption: "Confirm the action, source, destination, naming, and Save As behavior before starting an unattended batch.",
          width: 1495,
          height: 960,
        },
      },
      {
        heading: "Publish the selected photographs from Bridge",
        body: [
          "In Bridge, select the finished photographs. Choose Tools > PhotoView.io > Publish selected photos. The dialog shows how many supported files are selected.",
          "Leave the API URL set to https://photoview.io, paste the private key, and choose Create a new portfolio or Add to an existing portfolio. For a new portfolio, enter its name and decide whether to make it public.",
          "Select Publish. Bridge copies the selected files to PhotoView and reports how many succeeded. The extension does not delete, move, edit, or continuously synchronize the originals.",
        ],
        tip: "If only some files fail, keep the completion message. It identifies the affected file and preserves PhotoView’s specific error so you can correct the right item.",
      },
      {
        heading: "Verify the portfolio in PhotoView",
        body: [
          "Open the destination portfolio in PhotoView and compare the imported count with Bridge’s completion message. Check filenames, captions, order, orientation, and the cover photograph.",
          "Confirm the portfolio privacy and Photo display text settings before sharing it. If you created a public portfolio, open its visitor view and inspect at least one landscape and one portrait image on desktop and mobile.",
          "Keep the original master files in your normal archive. The Bridge extension is a selective publishing path, not a backup or synchronization system.",
        ],
      },
    ],
  },
  {
    slug: "archive-and-restore-original-files",
    order: 1,
    title: "Archive and Restore Your Original Photography Files",
    summary: "Protect RAW captures, TIFF and PSD masters, and editing sidecars with manual browser upload or continuous one-way Mac folder synchronization.",
    introduction: "PhotoView Archive makes a private, integrity-checked copy of supported source files without moving or deleting the originals on your computer. Use browser upload for a one-time selection or the Mac desktop app for continuous one-way protection of approved folders, then restore a verified copy whenever you need one while the archived original remains unchanged.",
    outcome: "You will choose the right Archive path, verify protected files, understand storage and version behavior, and restore a checked copy without removing the archived original.",
    readTime: "12 min",
    category: "Protect your archive",
    beforeYouStart: [
      "Confirm that your PhotoView subscription or trial is active and open Settings > Archive.",
      "Decide whether you need a one-time browser upload or automatic protection for an approved Mac folder.",
      "Keep your local originals and existing backup practices in place. Standard Archive is one logical cloud copy with provider-managed redundancy, not a separately managed second backup.",
    ],
    checklist: [
      "You understand that Archive files remain private and separate from the Library and published portfolios.",
      "Every intended file is listed as Available or Verified after upload.",
      "The Archive inventory, source, folder, file count, and storage totals match the files you protected.",
      "A restored test file matches the original and the archived copy remains available.",
      "You know how Keep both, Replace the archived copy, and Skip affect changed or duplicate files.",
      "You know that Recently deleted files remain recoverable and count toward storage for 30 days.",
      "If using Desktop Folder Sync, only the intended folders are enabled and pause, resume, and Sync now are understood.",
    ],
    screenshot: {
      src: "/tutorials/archive-workflow.svg",
      alt: "Diagram showing browser upload and Mac Desktop Folder Sync feeding verified private PhotoView Archive storage and restoring a copy",
      caption: "Browser upload is manual. Desktop Folder Sync continuously protects supported new and changed files in approved folders. Both paths preserve the local original and create integrity-checked Archive copies.",
    },
    sources: [
      { href: "/dashboard?panel=settings&settings=archive", label: "PhotoView Archive: current controls, file policy, downloads, and inventory" },
      { href: "/pricing", label: "PhotoView pricing: plan storage and Archive terms" },
      { href: "/terms", label: "PhotoView Terms: storage, cancellation, retention, and deletion" },
    ],
    steps: [
      {
        heading: "Understand Archive, Library, and portfolios",
        body: [
          "Archive is private source-file storage for camera RAW captures, finished TIFF or PSD/PSB masters, color profiles, and editing sidecars such as XMP. Archive files do not appear in a public portfolio and do not enter the Library automatically.",
          "Use the Library for finished photographs and video that may be organized into portfolios and published. Use Archive for source files and masters you may need to recover later.",
          "Archiving copies a file. It never moves or deletes the source on your computer. Restoring also makes a copy; it does not remove the archived original.",
        ],
      },
      {
        heading: "Review access, storage, and the file policy",
        body: [
          "Open Settings > Archive. The storage dials show total account usage, Archive usage, available capacity, and the plan limit. Archive uses the storage already included with the PhotoView plan.",
          "Archive has a one-time $19.97 setup fee unless PhotoView waives it. There are no monthly Archive fees, per-file fees, restore fees, or separate Archive storage charges. Premier includes a waiver of the setup fee.",
          "Open Supported file types and upload limits before selecting a large folder. Browser upload accepts supported files up to 2 GB each. Desktop Folder Sync accepts supported files up to 5 GB each. Video, compressed archives, documents, applications, Lightroom catalogs, and files above the applicable limit are skipped rather than uploaded.",
        ],
      },
      {
        heading: "Use browser upload for a one-time copy",
        body: [
          "Under Add files to Archive, choose Select Files for individual files or Select Folders to preserve a folder hierarchy. PhotoView reviews the selection locally and shows supported, skipped, duplicate, and oversized files before upload.",
          "Choose what should happen when the same file and folder already exist: Keep both creates another archived version, Replace the archived copy replaces the active archived version while preserving audit history, and Skip leaves the existing archived file unchanged.",
          "Select Begin Upload and keep the tab open. Step Two shows transfer and verification progress. Step Three lists the most recent verified files after completion and remains available after a refresh.",
        ],
        tip: "Selecting files only reviews them locally. Nothing leaves the computer until you select the upload button in Step Two.",
      },
      {
        heading: "Install and pair Desktop Folder Sync on a Mac",
        body: [
          "For continuous protection, open Settings > Archive and download PhotoView Archive for Apple silicon or Intel Mac. The 0.1.0 Mac beta is Developer ID signed, Apple notarized, and verified by Gatekeeper. Windows remains in validation and is not available yet.",
          "In the Archive inventory area, enter a computer name and folder label, then create a pairing. Copy the one-time pairing token into the desktop app. The token is stored in the macOS Keychain and is scoped to that paired source.",
          "Choose one or more folders in the app. PhotoView watches only approved folders, copies supported new and changed files, and performs a periodic full scan. It never moves, renames, or deletes local files, and a local deletion never deletes the archived copy.",
        ],
      },
      {
        heading: "Control continuous folder synchronization",
        body: [
          "Use Sync now to scan immediately. Pause after current file stops later transfers without removing files already archived. Resume continues the durable queue, including work interrupted by a restart or temporary connection failure.",
          "Disable or remove a folder connection to stop watching that local folder. Existing local files and archived copies remain unchanged. Disconnect the computer or revoke its source in PhotoView to stop all future access for that pairing.",
          "Use exclusions for folders or file names that should not be considered. The activity list explains uploaded, skipped, oversized, retried, and failed work so you can correct the actual file rather than restart the entire folder.",
        ],
      },
      {
        heading: "Confirm integrity and inventory",
        body: [
          "PhotoView calculates a SHA-256 identity for every Archive upload and verifies the stored cloud object before marking the file Available. Desktop Folder Sync also calculates the storage checksum used to verify the transfer.",
          "Review Archived files, source or device totals, top-level folder totals, and the storage dials. Search and filter the inventory by file name, folder, type, or source. CSV and JSON exports provide a portable inventory list.",
          "If a transfer fails, leave the source file in place. The browser reports the failed item, while the desktop app retries interrupted transfers with bounded backoff and preserves its queue across restarts.",
        ],
      },
      {
        heading: "Restore a verified copy",
        body: [
          "Find an active archived file and choose Restore a copy. For a browser restore, PhotoView verifies the stored file, displays transfer progress, and downloads a complete copy to the browser's normal download location or the location you choose.",
          "For a paired-desktop restore, create a recovery job for that computer and choose the original folder or a new destination. The assigned desktop alone can claim that job. Keep both avoids overwriting a same-named file; Skip existing leaves the destination file untouched.",
          "After restoration, compare a representative file with the original. The archived item remains available and unchanged. Editing the restored local copy does not change Archive unless you upload it again or save it inside an approved synchronized folder.",
        ],
      },
      {
        heading: "Recover or permanently delete archived files",
        body: [
          "Moving a file to Recently deleted starts a 30-day recovery window. During that period, the file remains recoverable and continues counting toward plan storage. Recover returns it to the active Archive inventory.",
          "Permanent deletion releases capacity only after the storage provider confirms that the object was removed. Permanently deleting selected files or the complete Archive requires a fresh emailed security code and the exact confirmation phrase shown on screen.",
          "Never approve a deletion code you did not request. Removing a desktop folder, disconnecting a computer, or deleting a local source file does not permanently delete Archive data.",
        ],
      },
    ],
  },
]

export function getProductTutorial(slug: string) {
  return productTutorials.find((tutorial) => tutorial.slug === slug)
}
