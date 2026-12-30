/** Shared wording for Ask AI, public help, and guided tours. Check controls before changing these instructions. */
export type FeatureHelpGuide = {
  id: string
  title: string
  summary: string
  questions: string[]
  before: string[]
  steps: { heading: string; body: string[] }[]
  check: string[]
  quickSteps: string[]
  destination: "archive" | "gallery" | "mobile" | "style"
}

export const featureHelpGuides: FeatureHelpGuide[] = [
  {
    id: "archive-upload", title: "Upload files to your private Archive",
    summary: "Select files locally, begin the upload, and confirm the cloud copies are available. Your local originals stay in place.",
    questions: ["upload to archive", "archive upload", "archive raw files", "back up tiff masters", "select files to archive", "unsupported archive files", "nothing happened after selecting a folder"],
    destination: "archive",
    before: ["Sign in with your subscriber email and open Settings → Archive. If activation is required, review the fee or waiver shown for your account before continuing. If self-service activation is unavailable, contact support; do not keep retrying checkout.", "Archive is separate from Library and published portfolios. It uses your existing plan storage; adding a source file does not publish it."],
    steps: [
      { heading: "Choose the browser upload route", body: ["Open Settings → Archive. Expand the information at the top to compare browser uploads with Desktop folder sync. Browser upload is a one-time copy; folder monitoring requires the desktop app.", "Open the file-type policy before selecting a large batch. Browser files can be up to 2 GB each; Archive accepts supported RAW, TIFF, PSD/PSB, finished image, sidecar, and color-profile files. Video, ZIP archives, catalogs, and unrelated documents are excluded."] },
      { heading: "Step One: Select Files to Archive", body: ["Choose Select Files for individual files or Select Folders for a folder and its contents. Wait for the local selection check to finish.", "Review the supported count, total size, and skipped files with their reasons. Selection checks do not upload anything and do not move or delete your originals."] },
      { heading: "Decide how matching files are handled", body: ["Choose Keep both, Replace active copy, or Skip existing file for files with matching names and folders. Keep both preserves an additional version; replacement changes the active archived copy, not the file on your computer.", "Use Choose a different selection if the list is wrong. Do not start a second batch while the first is uploading."] },
      { heading: "Step Two: Begin Upload", body: ["Select the Upload button showing the file count and size. Keep the tab open and the computer awake while Uploading and verifying progresses.", "If a file fails, read its message and check the archived list before retrying. A local selection or partial progress bar is not proof that the complete batch is stored."] },
      { heading: "Step Three: Upload Complete", body: ["Review the list of files just uploaded below the completion message. In Archived files, confirm the expected files are Available.", "Restore a small test copy and open it before relying on the Archive. Keep your originals and another independent copy of irreplaceable work; Archive is one logical cloud copy, not a separately managed second backup."] },
    ],
    quickSteps: ["Open Settings → Archive, then Select Files or Select Folders.", "Wait for the local check; review supported files, skipped reasons, size, and matching-file behavior. Nothing has uploaded yet.", "Select Upload with the file count and keep the tab open through Uploading and verifying.", "Wait for Step Three: Upload Complete; check Available files and restore a test copy. Local originals remain unchanged."],
    check: ["Expected files are Available, not just selected locally.", "Skipped files and failures are accounted for.", "A restored test copy opens correctly."],
  },
  {
    id: "archive-desktop", title: "Set up automatic desktop folder backup",
    summary: "Connect the available Mac beta, choose folders, and start one-way copies of new and changed files. Windows is still in validation.",
    questions: ["desktop archive", "desktop folder sync", "automatic archive", "archive connection code", "archive token", "sync archive folder", "archive desktop download"],
    destination: "archive",
    before: ["Open Settings → Archive with an active subscriber account. Use only the approved download offered for your computer; if unavailable or verification fails, use browser uploads and contact support.", "Your computer, connected drive, and desktop app must be running and online for transfers. Cloud-drive files must be downloaded locally first."],
    steps: [
      { heading: "Download the right app", body: ["In Desktop folder sync, choose Apple silicon for an M-series Mac or Intel Mac for an Intel processor; check Apple menu → About This Mac if unsure. Quit an older PhotoView Archive app, open the installer, drag it into Applications, and choose Replace if asked. Open it from Applications. Windows remains in validation and is not offered in this screen yet.", "If your operating system blocks the installer, do not bypass its security checks. Report the download and warning to support."] },
      { heading: "Get a connection code", body: ["In the app, choose Open PhotoView to get my code. Sign in with your subscriber email. In Settings → Archive, find Pair a desktop folder or drive, enter a computer name and folder label, then choose Create pairing.", "Copy the code shown once. It authorizes this computer to upload to your Archive and retrieve files assigned to its recovery jobs. Keep it out of email, screenshots, and shared notes."] },
      { heading: "Connect the computer", body: ["Return to the app, paste the code into Paste your connection code, and select Connect to my PhotoView Archive. Wait for the connected status.", "Connecting alone does not upload files. If the code is rejected, check the subscriber account and create a new pairing rather than sharing credentials with support."] },
      { heading: "Choose folders and start", body: ["Select Add folder or Choose first folder. Select only the local or attached-drive folders you want protected and review them before choosing Start backing up.", "The desktop route accepts supported Archive files up to 5 GB each. Watch the queue, current file, and completed transfer counts during the first backup."] },
      { heading: "Understand ongoing changes", body: ["While the app is running, approved folders are monitored for supported new and changed files. This is one-way copying: local files are not moved or deleted, and deleting a local file does not delete its archived copy.", "Pause after current file pauses future work. Removing a folder stops its future sync without deleting local or archived files. In the web Archive, Connected sources lets you Pause, Resume, or Revoke device access."] },
    ],
    quickSteps: ["Open Settings → Archive and choose the approved Apple silicon or Intel Mac beta. Windows is still in validation.", "Under Pair a desktop folder or drive, enter the labels and Create pairing; copy the private connection code.", "Paste it into the app and choose Connect to my PhotoView Archive, then Add folder.", "Review the folders and choose Start backing up. Keep the app running; local originals are never deleted."],
    check: ["The intended subscriber account and computer are connected.", "Only approved folders appear in the list.", "A completed upload appears in the web Archive; connecting alone is not a backup."],
  },
  {
    id: "archive-recovery", title: "Restore archived files to your computer",
    summary: "Retrieve a copy through the browser or queue recovery to a connected desktop without removing the Archive original.",
    questions: ["restore archived original", "restore archive", "download archive", "retrieve archived files", "recover to new folder", "archive download destination"],
    destination: "archive",
    before: ["Find an Available file in Settings → Archive. Restore a copy downloads it; Recover in Recently deleted instead returns it to the active Archive.", "For recovery to a desktop folder, the correct connected computer must be online with the app running."],
    steps: [
      { heading: "Find the right version", body: ["In Archived files, search by filename or folder. Filter by file type or source and check the filename, version, and size before restoring."] },
      { heading: "Restore one file in the browser", body: ["Select Restore a copy, review the recovery window, then choose Begin recovery. Keep it open through verification and transfer.", "Your browser controls the final save location, normally Downloads or a save dialog. Check that folder and open the file; a prepared download link alone does not prove it was saved to disk. The Archive original remains stored."] },
      { heading: "Recover a group of files", body: ["Select Available files and choose Download in browser, Restore to original source, or Restore to a new folder. For desktop recovery choose the connected desktop and, for a new folder, its destination path.", "Choose Keep both if a file exists or Skip files that already exist, then Prepare selected recovery. This interface does not offer overwriting existing local files."] },
      { heading: "Complete and check the transfer", body: ["Browser recovery provides individual Restore links; Download manifest is an inventory of the job, not a ZIP containing your photographs. Only the first 20 links are shown in the panel; use smaller selections when you need to download each file in the browser.", "Desktop jobs wait for that computer to check in. Follow progress in the app and inspect the destination. A queued job is not a completed recovery."] },
      { heading: "Decide what happens after editing", body: ["Editing a restored file does not change the cloud original by itself. Upload the changed file again, or keep it in an approved folder watched by the running desktop app.", "Restoration does not remove archived copies or free storage."] },
    ],
    quickSteps: ["Open Settings → Archive and find an Available file in Archived files.", "Choose Restore a copy, then Begin recovery; keep the window open through verification and transfer.", "Check your browser’s Downloads or chosen destination and open the file. The archived original stays stored.", "For several files, select them and Prepare selected recovery; desktop destinations require a connected, running app."],
    check: ["The recovered file exists at the intended destination and opens.", "The archived original remains Available.", "Queued desktop jobs are not mistaken for completed transfers."],
  },
  {
    id: "archive-delete", title: "Recover deleted files or free Archive space",
    summary: "Use the 30-day recovery window or verified permanent deletion; understand when storage is released.",
    questions: ["delete archive", "free archive space", "recently deleted archive", "recover deleted archive files", "empty archive", "delete entire archive"],
    destination: "archive",
    before: ["This applies to Archive files, not Library deletion or cancellation of an account.", "Before deleting, keep any files you still need. Permanent deletion cannot be undone."],
    steps: [
      { heading: "Move only the intended files", body: ["Open Settings → Archive, select the files in Archived files, and choose Move selected to Recently deleted. This does not delete files on your computer."] },
      { heading: "Recover during the retention window", body: ["Open Recently deleted and choose Recover or Recover selected to return files to the active Archive within 30 days.", "Recently deleted files continue to count toward storage. Moving them there does not immediately free capacity."] },
      { heading: "Permanently remove selected files", body: ["In Recently deleted, select the intended files and choose Permanently delete selected. Read the scope, request a fresh email verification code, and enter the exact confirmation phrase displayed.", "Wait for provider deletion to succeed before expecting storage to drop. A pending or blocked deletion must not be treated as completed."] },
      { heading: "Understand the whole-Archive control", body: ["Delete entire Archive removes both active and recently deleted Archive files. It requires a fresh email code and DELETE MY ARCHIVE. Do not use it just to free a small amount of space.", "If a source is still being watched, pause or remove that folder connection before cleanup when you do not want future new or changed files uploaded."] },
    ],
    quickSteps: ["Open Settings → Archive and select only the files you want removed.", "Move selected to Recently deleted; they remain recoverable and count toward storage for 30 days.", "Use Recover to keep them, or Permanently delete selected with the fresh email code and displayed confirmation phrase.", "Check storage after deletion succeeds. Delete entire Archive also removes active files and cannot be undone."],
    check: ["Deletion scope was reviewed before confirmation.", "Recoverable files still count toward usage.", "Capacity is released only after permanent storage deletion succeeds."],
  },
  {
    id: "archive-inventory", title: "Check Archive usage, file types, and sources",
    summary: "Find files, see which folders use space, and distinguish an inventory from a backup.",
    questions: ["archive storage usage", "archive file types", "archive inventory", "archive capacity", "archive pricing", "archive setup fee"],
    destination: "archive",
    before: ["Archive and Library share your plan allowance. There is no separate monthly Archive, per-file, or restore fee.", "Premier includes a setup-fee waiver; the standard one-time setup fee is $19.97 for other plans. Check the activation screen for the fee or waiver actually applied to your account; do not assume a promotion is still active."],
    steps: [
      { heading: "Read the totals", body: ["Open Settings → Archive. Review stored files and bytes, plan capacity, and recoverable deleted files. Finished Library originals and generated display files also use plan space."] },
      { heading: "Find the source of usage", body: ["Review file-type totals, By source or device, and By top-level folder. The summary shows leading groups; CSV inventory or JSON inventory provides a detailed list.", "An exported inventory lists records; it does not contain the archived files themselves."] },
      { heading: "Find and verify a file", body: ["In Archived files, combine Search file or folder with file-type and source filters; sort by Date, Name, or Size.", "Select up to 100 Available files and choose Verify selected when you need an integrity check. A verification check is separate from restoring a local copy."] },
      { heading: "Handle capacity before another upload", body: ["If capacity is low, open Settings → My Account to review plan changes, or remove unneeded files with the Archive deletion controls. Review the displayed billing before confirming a plan change.", "Files in Recently deleted still count until permanent removal succeeds. Keep an independent copy of files you cannot afford to lose."] },
    ],
    quickSteps: ["Open Settings → Archive and review storage and file-type totals.", "Inspect By source or device and By top-level folder; export CSV inventory for a detailed list.", "Search Archived files and filter by file type or source; inventories are lists, not downloaded photographs.", "If space is low, review plans in Settings → My Account or use Archive deletion controls."],
    check: ["You know which sources and file types use space.", "Inventory exports are not mistaken for restored files.", "Any fee or plan change is checked on the account’s current billing screen."],
  },
  {
    id: "proofing-setup", title: "Enable client proofing for a portfolio",
    summary: "Let a client send Yes/No selections and private comments without creating a PhotoView account.",
    questions: ["client proofing", "enable client selections", "set up client review", "client review portfolio", "client proofing template"],
    destination: "gallery",
    before: ["Choose the correct portfolio and review which photographs are visible. Proofing is enabled per portfolio, not for every portfolio automatically.", "Visitor favorites are personal browser bookmarks. They do not send choices or comments to the photographer."],
    steps: [
      { heading: "Open the portfolio controls", body: ["Choose the portfolio, then Settings → Portfolio. Expand Client proofing and selections."] },
      { heading: "Enable selections and optional comments", body: ["Turn on Enable client proofing and selections. Turn on Allow private comments sent to you with each photo if you want written feedback. Save portfolio changes before sharing."] },
      { heading: "Choose who can access it", body: ["Review Portfolio Access and any containing Gallery protection. Private link is unlisted, not a password. Existing passwords and email verification still apply.", "Only visible still photographs are offered for selection; hidden images and videos are excluded."] },
      { heading: "Share the full portfolio link", body: ["Use Settings → Sharing to copy the portfolio link. A separate client website is optional; choosing the Client Proofs website template does not enable proofing on its own.", "Give clients the full portfolio link so they can open Review and select photos and submit the complete review."] },
      { heading: "Tell the client what to expect", body: ["Clients enter their name once, make Yes/No choices, save each note, then submit when finished. Their name is self-entered, not verified; a different browser or device creates a separate review.", "This collects requests, not purchases or final orders. Contracts, invoicing, and print sales require another workflow."] },
    ],
    quickSteps: ["Choose the portfolio, then open Settings → Portfolio → Client proofing and selections.", "Enable client proofing and optional private comments, then save portfolio changes.", "Review access protection and share the full portfolio link from Settings → Sharing.", "Clients choose Review and select photos; you see their responses in the same proofing section."],
    check: ["Only the intended portfolio has proofing enabled.", "The client link has the intended access protection.", "Client Proofs styling is not mistaken for enabling review collection."],
  },
  {
    id: "proofing-submit", title: "Select photos and submit a client review",
    summary: "Make choices, save comments, and tell the photographer you have finished.",
    questions: ["submit client review", "select proofs", "save client comments", "finish reviewing photos", "client yes no", "client not reviewed"],
    destination: "gallery",
    before: ["Open the full portfolio link supplied by the photographer. Complete its password or email check if requested.", "Use the same browser to continue an unfinished review; another device or browser starts a separate one."],
    steps: [
      { heading: "Start your review", body: ["Choose Review and select photos, enter Your name, and select Start reviewing. No PhotoView client account is required."] },
      { heading: "Make a choice for each photo", body: ["Choose Yes — select or No — not selected. Wait for saved confirmation. Clear choice returns the photo to Not reviewed; an untouched photo is not a No.", "Use the page controls to review further photographs when more than one page is available."] },
      { heading: "Save comments separately", body: ["If Private note to photographer is available, type your comment and choose Save note for that photo. Typed but unsaved notes are not submitted.", "If saving fails, keep your note safe before using Reload saved choices, which replaces unsaved text with the last saved version."] },
      { heading: "Submit when finished", body: ["Choose I’m finished reviewing, read the confirmation, then Submit reviewed choices. Save unfinished notes first. At least one saved response is required.", "Wait for Review completed. Submission locks this browser’s review; contact the photographer for later changes. Choices are requests, not a final order."] },
    ],
    quickSteps: ["Open the full portfolio link, choose Review and select photos, enter your name, and Start reviewing.", "Choose Yes — select or No — not selected and wait for saved confirmation; untouched photos remain Not reviewed.", "For each written comment, select Save note before moving on.", "Choose I’m finished reviewing, then Submit reviewed choices; wait for Review completed. Contact the photographer for later changes."],
    check: ["Each intended comment was saved.", "The screen confirms Review completed.", "Unanswered photos remain Not reviewed rather than being counted as rejected."],
  },
  {
    id: "proofing-results", title: "See client selections, comments, and completion",
    summary: "Use dashboard notifications and portfolio results to follow reviews without relying on email delivery.",
    questions: ["see client results", "review client notes", "where are client comments", "client finished notification", "filter selected proofs", "client review results"],
    destination: "gallery",
    before: ["Sign in as the photographer and choose the portfolio that received the review.", "Responses save while clients work. Completed means submitted, not a final order."],
    steps: [
      { heading: "Open a completion notification", body: ["When a client submits, the dashboard receives a Client reviews notification. Choose View choices and comments to open the relevant portfolio results.", "An email is also queued for workspace owners, but delivery may be delayed or fail. Check the dashboard rather than relying only on email."] },
      { heading: "Open results directly", body: ["Go to Settings → Portfolio → Client proofing and selections. Results load in that section; select Refresh client choices to fetch newer responses."] },
      { heading: "Filter and read the results", body: ["Under Show choose Selected for Yes choices, Not selected for No choices, With notes for comments, or All responses.", "Read Reviewer, Photo, Choice, Private note, and Saved. Each reviewer is marked In progress or Completed. This screen offers filters; it is not a sortable photo-export order form."] },
      { heading: "Keep review history clear", body: ["Names are self-entered and separate browsers can create separate reviews. Check the review number as well as the name before interpreting duplicate names.", "Mark read dismisses a notification without deleting results. Turning off client proofing stops new responses while keeping existing review history."] },
    ],
    quickSteps: ["Open Client reviews in the dashboard and choose View choices and comments, or Settings → Portfolio → Client proofing and selections.", "Select Refresh client choices for the latest responses.", "Use Show → Selected, Not selected, With notes, or All responses.", "Read the reviewer, filename, choice, note, and In progress or Completed status; email is only an additional notification."],
    check: ["The correct portfolio and reviewer are identified.", "Yes choices and comments can be filtered independently.", "In-progress responses are distinguished from a submitted review."],
  },
  {
    id: "portfolio-appearance", title: "Set portfolio appearance and shared Gallery defaults",
    summary: "Control captions and opening views per portfolio, or apply a Gallery default with a way back.",
    questions: ["gallery presentation defaults", "presentation source", "portfolio appearance", "restore portfolio settings", "caption alignment", "caption size"],
    destination: "gallery",
    before: ["Choose the intended Gallery and portfolio. Gallery defaults are scoped to that Gallery, not every website or account.", "Website templates may intentionally omit text on cover cards. Appearance defaults do not change the template, cover, photo order, or privacy."],
    steps: [
      { heading: "Open the right section", body: ["Open Settings → Portfolio and expand Photo appearance and captions. Open and close other sections separately for access, downloads, favorites, proofing, and watermark controls."] },
      { heading: "Choose inherited or custom appearance", body: ["Use gallery defaults replaces this portfolio’s labels, opening view, thumbnail size, and caption alignment and size with its Gallery defaults and follows future changes.", "Editing those controls directly customizes just this portfolio. Under Photo display text, select Title, Caption, and/or File name; clear all three for no labels."] },
      { heading: "Change defaults for a Gallery", body: ["Find Gallery presentation defaults for the selected Gallery. Set the defaults, then choose Save Gallery defaults.", "Select Also change existing Portfolios in this Gallery only if you intend to replace their customized appearance; then choose Save and apply to existing."] },
      { heading: "Restore a previous appearance", body: ["Undo last Gallery-wide update restores the saved state before the most recent bulk application. Restore this Portfolio’s previous settings restores the saved appearance from before its last reset, when that button is available.", "These are appearance reversions, not an unlimited version history. Save pending changes and compare the standalone portfolio and website Preview before sharing."] },
    ],
    quickSteps: ["Choose the portfolio and open Settings → Portfolio → Photo appearance and captions.", "Choose Use gallery defaults to inherit, or edit labels, opening view, and caption controls for this portfolio.", "For a Gallery-wide change, review Also change existing Portfolios in this Gallery before Save and apply to existing.", "Use the displayed Gallery-wide Undo or portfolio Restore previous settings when needed; check the visitor view."],
    check: ["Only the intended Gallery or portfolio changed.", "The public photo labels match the chosen fields.", "Available undo controls and their limited scope are understood."],
  },
  {
    id: "template-review", title: "Check a template’s photos, spacing, and navigation",
    summary: "Compare template settings without changing your photographs, then check the actual visitor view.",
    questions: ["template spacing", "gray boxes around photos", "grey boxes around photos", "swiss sequence", "scroll stack", "gallery room", "template compatibility", "off center photos"],
    destination: "style",
    before: ["Open My Website and confirm the selected website name. Website templates, standalone portfolio settings, and Mobile Companion are separate presentations.", "Keep a note of the current template and important settings before experimenting. A draft preview is not proof the published website has changed."],
    steps: [
      { heading: "Compare without losing content", body: ["Choose a template in the filmstrip. Carry over my current settings preserves your design choices; Use the new template’s recommended settings applies its preset. Review the result before saving.", "The choice preserves photographs and written content. Different templates have different compositions, and only applicable specialized controls are offered."] },
      { heading: "Check the photograph treatment", body: ["In Template controls choose Image frame → None for an unframed design. An intentional Print mat, line, or shadow is a different treatment; a builder highlight is not a published frame.", "Swiss Sequence uses an asymmetric editorial arrangement; the photographs themselves should keep their proportions without a gray padded box. Scroll Stack places the header above the photograph; check balanced spacing within each card, including portrait and panoramic covers."] },
      { heading: "Check specialized layouts", body: ["For Gallery Room choose the room, artwork size, and frame. Compare Artwork view to see the full photograph without the room. The room is illustrative, not an exact print-size preview; phones start in Artwork view.", "Choose Full-frame grid to preserve the complete image in a masonry display. Thumbnail and cover treatments can crop by design; compare them with the full viewer before deciding the image is wrong."] },
      { heading: "Review all visible content", body: ["Preview desktop and mobile widths. Check long titles, captions, navigation links, section order, and portrait, landscape, and panoramic images. Open the menu and every enabled page, rather than inspecting only the first screen.", "Check Home Hero placement only where the selected template supports it. Hide photo file names and Hide onscreen photo navigation arrows affect the website; Mobile Companion retains its own viewing controls."] },
      { heading: "Save, publish, and verify", body: ["Save changes, open Preview, and return with Back to builder for corrections. Publish when ready, then open the actual public address and check it again.", "If an unexplained frame, overlap, or offset remains, report the template name, public URL, device, and screenshot through Bug/Feature Request. Do not crop the original merely to hide a layout problem."] },
    ],
    quickSteps: ["Open My Website and choose the template; review whether to keep current settings or use its recommendations.", "In Template controls choose Image frame → None if you want an unframed display.", "Preview desktop and mobile with portrait, landscape, and panoramic photos; check spacing, long text, menus, and links.", "Save and publish only after checking; open the public address to confirm. Report remaining layout problems with the template and screenshot."],
    check: ["Images retain intended proportions and no unwanted padded frame remains.", "All enabled pages and navigation work in desktop and mobile Preview.", "The public address is checked after publishing."],
  },
  {
    id: "mobile-companion-viewing", title: "Share a full-screen Mobile Companion",
    summary: "Save a phone-friendly link, tap a portfolio to open its first photograph, and return with the upper-left control.",
    questions: ["mobile companion", "saved mobile icon", "phone home screen", "mobile first photo", "mobile back to portfolios", "mobile template"],
    destination: "mobile",
    before: ["Use Settings → Mobile to choose the portfolios. This is an automatic mobile presentation, not a website template you must select.", "The home-screen shortcut opens the hosted companion. It is separate from a native iOS app; it does not promise offline storage or native iPhone uploads."],
    steps: [
      { heading: "Choose and send the link", body: ["Open Settings → Mobile, choose the portfolios to include, and copy or send the generated link to the phone.", "The selected portfolio list travels in the link. After changing that selection, use the newly generated link and replace an old saved shortcut if necessary."] },
      { heading: "Add the shortcut", body: ["On iPhone open the link in Safari and choose Share → Add to Home Screen. On Android use Chrome’s menu and Add to Home screen or Install app when offered."] },
      { heading: "Open a portfolio", body: ["Tap a portfolio cover to open its first presentation photograph directly in the full-screen viewer. Complete any access check first. Photos remain uncropped, so a landscape image can have black space above and below on a portrait phone."] },
      { heading: "Move through photographs and go back", body: ["Swipe left or right, or use the visible arrows when there is more than one photograph. Rotate the phone to compare the landscape view.", "Use the upper-left Back to all portfolios control to return to the selected portfolio list. The companion viewer keeps text out of the photograph area. Browser controls may remain when opened in a regular browser tab."] },
    ],
    quickSteps: ["Open Settings → Mobile, choose portfolios, and copy or send the generated link.", "Open it in Safari on iPhone or Chrome on Android and choose Add to Home Screen.", "Tap a portfolio for its first photograph; swipe or use arrows to browse.", "Use the upper-left Back to all portfolios control. If you change the included selection, replace the old shortcut with the new link."],
    check: ["The saved link contains the intended portfolio selection.", "A portfolio opens in the viewer and arrows/swipes advance photos.", "The upper-left control returns to the same selected list."],
  },
]
