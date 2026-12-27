import assert from "node:assert/strict"
import { createHmac, createVerify, generateKeyPairSync } from "node:crypto"
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"
import { uploadPhotoFromClient } from "../src/lib/client-photo-upload.ts"
import { createJpegXlDecoderLoader } from "../src/lib/client-jpeg-xl-preview.ts"
import { createServerJpegXlPreview } from "../src/lib/server-jpeg-xl-preview.ts"
import { getAmazonCreatorsProductData, normalizeAmazonCreatorsCredentialVersion } from "../src/lib/amazon-creators.ts"
import { mapWithConcurrency } from "../src/lib/async-concurrency.ts"
import { featureAcademySequence } from "../src/lib/feature-academy.ts"
import { isDeliverableAutomationEmail, isReservedEmailAddress } from "../src/lib/email-address-safety.ts"
import { getAppUrl } from "../src/lib/app-url.ts"
import { getWebsiteTemplateHomeCapabilities } from "../src/lib/website-template-capabilities.ts"
import { hasAuthorizedBearerSecret } from "../src/lib/bearer-auth.ts"
import { normalizeAiHelpAnswer, normalizeAiHelpStepAnswer } from "../src/lib/ai-help-format.ts"
import {
  aiHelpRecipes,
  findAiHelpRecipe,
  formatAiHelpRecipeAnswer,
  rankAiHelpRecipes,
  subscriberFeatureHelpCoverage,
} from "../src/lib/ai-help-recipes.ts"
import {
  aiHelpTopics,
  findCanonicalAiHelpTopic,
  findRelevantAiHelpTopics,
  formatConciseAiHelpTopicAnswer,
  formatAiHelpTopicAnswer,
} from "../src/lib/ai-help-knowledge.ts"
import { autoresponderAudiences, notifyAutoresponder } from "../src/lib/autoresponder.ts"
import { isAdminIdentity } from "../src/lib/admin-access.ts"
import { normalizeDatabaseConnectionString } from "../src/lib/database-connection.ts"
import {
  customDomainUrl,
  getCustomDomainCompanion,
  getCustomDomainLookupCandidates,
  getCustomSiteHost,
  normalizeCustomDomain,
} from "../src/lib/custom-domain.ts"
import {
  canonicalDomainConnectQuery,
  createSignedDomainConnectApplyUrl,
  detectDnsProvider,
} from "../src/lib/domain-connect.ts"
import { createDomainConnectState, verifyDomainConnectState } from "../src/lib/domain-connect-state.ts"
import { createCancellationSurveyToken, verifyCancellationSurveyToken } from "../src/lib/cancellation-survey-token.ts"
import {
  createGalleryAccessToken,
  createPortfolioGroupAccessToken,
  hashGalleryPassword,
  verifyGalleryAccessToken,
  verifyPortfolioGroupAccessToken,
  verifyGalleryPassword,
} from "../src/lib/gallery-access.ts"
import { createImportToken, verifyImportToken } from "../src/lib/import-token.ts"
import {
  getAmazonGearSearchUrl,
  getAmazonAsin,
  getAmazonProductNameFromMetadata,
  getRetailerProductImageFallback,
  normalizeGearSearchEntry,
  withRetailerAffiliateTracking,
} from "../src/lib/gear-retailer.ts"
import { validateGearProductImageUrl } from "../src/lib/gear-image-validation.ts"
import { validateFeedbackAttachment } from "../src/lib/feedback-attachment-safety.ts"
import {
  createR2ObjectReference,
  getPhotoDeliveryUrl,
  getPhotoStorageProvider,
  resolveR2ObjectReference,
  uniqueManagedPhotoReferences,
} from "../src/lib/photo-storage.ts"
import { findStoredCoverPhotoId, findStoredCoverPhotoIdByUrl } from "../src/lib/portfolio-cover.ts"
import { formatGalleryPosition, formatImageCount } from "../src/lib/portfolio-counts.ts"
import { resolvePortfolioGroupName } from "../src/lib/portfolio-grouping.ts"
import { isAllowedPortfolioImageContentType } from "../src/lib/portfolio-upload-rules.ts"
import {
  isPhotoshopContentType,
  isPhotoshopFileName,
  PHOTOSHOP_UPLOAD_SAFETY_BYTES,
  photoshopFileVersion,
} from "../src/lib/photoshop-upload.ts"
import { isPrivateOrReservedAddress, validatePublicImageUrl } from "../src/lib/public-network-url.ts"
import { readResponseBytesLimited } from "../src/lib/limited-response.ts"
import { isSameOriginRequest } from "../src/lib/request-origin.ts"
import {
  createVisitorTwoFactorChallenge,
  verifyVisitorTwoFactorChallenge,
} from "../src/lib/visitor-two-factor.ts"
import {
  getPublicSiteHost,
  getPublicSiteSubdomain,
  getPublicSiteUrl,
} from "../src/lib/site-domain.ts"
import {
  calculateSubscriberOnboardingProgress,
  previewedWorkspaceIds,
} from "../src/lib/onboarding-progress-rules.ts"
import {
  criticalAlertCooldownElapsed,
  stripeWebhookStaleBefore,
  usageAlertWasDelivered,
} from "../src/lib/operational-health-rules.ts"
import {
  activeGalleryPhoto,
  defaultSiteSettings,
  embedGalleryPath,
  embedPhotoKey,
  embedPortfolioPath,
  galleryAccessPath,
  getPortfolioPhotoDisplayLabel,
  getPublicGalleryCoverUrl,
  isPublicPortfolioGallery,
  isRenderableAsset,
  isRenderableImage,
  isVideoAsset,
  mobilePortfolioPath,
  mergeSiteSettings,
  parseEmbedPhotoKey,
  photoMatchesCover,
  publicGalleryPath,
  publicGalleryPhotoPath,
  publicPortfolioPath,
  requestedPublicGalleryPhotoId,
  resolvePublicGallerySegments,
  uniqueGalleryPhotos,
  type PortfolioPhoto,
} from "../src/lib/gallery-utils.ts"
import { getWebsitePhotoDisplayLabel } from "../src/lib/website-photo-labels.ts"
import {
  moveWebsitePortfolio,
  normalizeWebsitePortfolioOrder,
  orderWebsitePortfolios,
} from "../src/lib/website-portfolio-order.ts"
import { hasJpegXlSignature, isJpegXlContentType, isJpegXlFileName } from "../src/lib/jpeg-xl.ts"
import { sumStoredPhotoBytes } from "../src/lib/storage-math.ts"
import { normalizeSocialAccountInput, normalizeSocialAccounts } from "../src/lib/social-account-url.ts"
import {
  getWebsiteBackgroundStyle,
  normalizeWebsiteBackgroundBrightness,
  normalizeWebsiteBackgroundImageLibrary,
  normalizeWebsiteBackgroundScreenBack,
} from "../src/lib/website-background-style.ts"
import {
  getWebsiteAboutBodyFontSizeStyle,
  getWebsiteFontSizeStyle,
  getWebsiteSectionHeadlineSizeStyle,
  normalizeWebsiteFontSize,
  normalizeWebsiteAboutBodyFontSize,
  normalizeWebsiteSectionHeadlineSize,
} from "../src/lib/website-font-size.ts"
import { createStripePortalSession } from "../src/lib/stripe-rest.ts"
import {
  getInvoiceSubscriptionStatus,
  isPaidStripeInvoice,
  isStripeSubscriptionCancellationScheduled,
} from "../src/lib/stripe-lifecycle-rules.ts"
import { isSubscriberLifecycleVerificationObject } from "../src/lib/stripe-webhook-notification-rules.ts"
import { verifyStripeWebhookSignature } from "../src/lib/stripe-webhook-signature.ts"
import { buildTrialSignupAlert } from "../src/lib/trial-signup-alert-message.ts"
import { resolveTrialSignupAlertEmail } from "../src/lib/trial-signup-alert-recipient.ts"
import { getSafeWebsiteActionUrl, getSafeWebsiteTripLinkUrl } from "../src/lib/website-url-safety.ts"
import { evaluateSubscriptionAccess } from "../src/lib/subscription-access-rules.ts"
import {
  getCanonicalPlanSlug,
  getPlanPriceEnvNames,
  getSubscriberPlan,
  subscriberPlans,
} from "../src/lib/plans.ts"
import {
  DEFAULT_WEBSITE_HOME_SECTION_ORDER,
  DEFAULT_WEBSITE_PAGE_ORDER,
  carryWebsiteTemplateSettings,
  getWebsiteHomeBlockOffsetTarget,
  getWebsiteSectionOffsetTarget,
  getWebsiteContentWidthClass,
  getWebsiteHomePageSectionOrder,
  getWebsiteTemplateEnabledBlocks,
  getWebsiteTemplateHomeSectionOrder,
  MAX_WEBSITE_CUSTOM_BLOCKS,
  MAX_WEBSITE_CUSTOM_PAGES,
  normalizeWebsiteContentWidthMode,
  normalizeWebsiteFooterSize,
  normalizeWebsiteCustomBlocks,
  normalizeWebsiteCustomPages,
  normalizeWebsiteHomeBlockOrder,
  normalizeWebsiteHeadlineAlignment,
  normalizeWebsiteNavigationPlacement,
  normalizeWebsitePageOrder,
  websiteNavigationPlacementIncludesBottom,
  websiteNavigationPlacementIncludesTop,
  type WebsiteEnabledBlocks,
} from "../src/lib/website-builder-rules.ts"
import { getWebsiteImageFramePresentation } from "../src/lib/website-image-frame.ts"
import { getWebsitePublicationIssues, prepareWebsiteForPublication } from "../src/lib/website-publication-readiness.ts"
import { stripPrivateWebsiteSettings } from "../src/lib/website-settings-security.ts"
import {
  getWebsiteHeroHeadlineStyle,
  getWebsiteHeroScrollDuration,
  normalizeWebsiteHeroHeadlineSize,
  normalizeWebsiteHeroScrollSlowdown,
  normalizeWebsiteHeroScrollSpeed,
} from "../src/lib/website-hero-typography.ts"
import {
  addApprovedWebsiteGearItems,
  getCompletedWebsiteGearCategories,
  getSafeWebsiteGearImageUrl,
  getSafeWebsiteGearLink,
  getWebsiteGearItemValidationIssues,
  normalizeWebsiteGearItemSize,
  normalizeWebsiteGearCategories,
  removeWebsiteGearItem,
} from "../src/lib/website-gear.ts"
import {
  classifyWebsiteWalkthroughGoal,
  getWebsiteEditHint,
  getWebsiteWalkthrough,
} from "../src/lib/website-walkthroughs.ts"
import {
  buildSocialQueue,
  normalizeSocialSchedule,
  socialScheduleIssue,
} from "../src/lib/social-scheduler.ts"
import {
  applySocialCampaignTemplate,
  defaultSocialCampaignDesign,
} from "../src/lib/social-campaign-design.ts"
import { signSocialRender, verifySocialRender } from "../src/lib/social-render-signing.ts"
import { createSocialOAuthState, verifySocialOAuthState } from "../src/lib/social-oauth-state.ts"
import { decryptSocialToken, encryptSocialToken } from "../src/lib/social-token-crypto.ts"
import { settingsTabs } from "../src/components/portfolio/portfolio-dashboard-model.ts"
import {
  missingWebhookEvents,
  validatePrice,
} from "../scripts/verify-stripe-cutover.mjs"
import {
  deployMigrationsWithRetry,
  isRetryableMigrationFailure,
} from "../scripts/deploy-production-migrations.mjs"

function withPhotoStorageProvider(value: string | undefined, assertion: () => void) {
  const previousValue = process.env.PHOTO_STORAGE_PROVIDER

  if (value === undefined) {
    delete process.env.PHOTO_STORAGE_PROVIDER
  } else {
    process.env.PHOTO_STORAGE_PROVIDER = value
  }

  try {
    assertion()
  } finally {
    if (previousValue === undefined) {
      delete process.env.PHOTO_STORAGE_PROVIDER
    } else {
      process.env.PHOTO_STORAGE_PROVIDER = previousValue
    }
  }
}

function readWebsiteBuilderImplementation() {
  return [
    "src/components/portfolio/portfolio-dashboard.tsx",
    "src/components/portfolio/website-builder/website-builder-model.ts",
    "src/components/portfolio/website-builder/website-live-canvas.tsx",
    "src/components/portfolio/website-builder/website-section-editor.tsx",
    "src/components/portfolio/website-builder/use-website-builder-state.ts",
  ].map((path) => readFileSync(join(process.cwd(), path), "utf8")).join("\n")
}

test("trial signup alerts identify the subscriber, plan, cycle, and Eastern signup time", () => {
  const alert = buildTrialSignupAlert({
    billingCycle: "MONTHLY",
    email: "beta@example.com",
    firstName: "Beta",
    lastName: "Tester",
    planName: "Studio",
    signupAt: new Date("2026-07-19T15:30:00.000Z"),
    trialEndsAt: new Date("2026-08-02T15:30:00.000Z"),
  })

  assert.equal(alert.subject, "[PhotoView.io] New Studio trial — Beta Tester")
  assert.match(alert.text, /Subscriber: Beta Tester/)
  assert.match(alert.text, /Email: beta@example\.com/)
  assert.match(alert.text, /Plan: Studio/)
  assert.match(alert.text, /Billing cycle: Monthly/)
  assert.match(alert.text, /Signed up: Sunday, July 19, 2026 at 11:30:00 AM EDT/)
  assert.match(alert.html, /Trial level<\/td><td>Studio/)
})

test("trial signup alerts default to the support mailbox and honor a configured recipient", () => {
  assert.equal(resolveTrialSignupAlertEmail(), "support@photoview.io")
  assert.equal(resolveTrialSignupAlertEmail("  alerts@example.com  "), "alerts@example.com")
})

test("sharing uses opaque secure links and confirms clipboard success", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const secureRouteSource = readFileSync(join(process.cwd(), "src/app/s/[token]/page.tsx"), "utf8")
  const mediaRouteSource = readFileSync(join(process.cwd(), "src/app/api/media/[galleryId]/[photoId]/route.ts"), "utf8")

  assert.match(dashboardSource, /fetch\("\/api\/secure-share-links"/)
  assert.match(dashboardSource, /Share link copied to clipboard\./)
  assert.match(dashboardSource, /<span>Copied<\/span>/)
  assert.match(dashboardSource, /setShareLinkCopyStatus\("error"\)/)
  assert.match(secureRouteSource, /parseSecureShareToken/)
  assert.match(secureRouteSource, /robots: \{ follow: false, index: false \}/)
  assert.match(mediaRouteSource, /secureShareTargetAllows/)
})

test("password-protected portfolio media accepts the verified password cookie without a second share token", () => {
  const mediaRouteSource = readFileSync(join(process.cwd(), "src/app/api/media/[galleryId]/[photoId]/route.ts"), "utf8")

  assert.match(mediaRouteSource, /!isWebsiteCover && gallery\.privacy === "UNLISTED"/)
  assert.doesNotMatch(mediaRouteSource, /gallery\.privacy === "UNLISTED" \|\| gallery\.privacy === "PASSWORD"/)
  assert.match(mediaRouteSource, /verifyGalleryAccessToken\(accessToken, gallery\.id\)/)
})

test("portfolio video delivery links remain valid during playback and seeking", () => {
  const mediaRouteSource = readFileSync(join(process.cwd(), "src/app/api/media/[galleryId]/[photoId]/route.ts"), "utf8")
  const storageSource = readFileSync(join(process.cwd(), "src/lib/photo-storage.ts"), "utf8")

  assert.match(mediaRouteSource, /kind: true/)
  assert.match(mediaRouteSource, /VIDEO_DELIVERY_URL_TTL_SECONDS = 6 \* 60 \* 60/)
  assert.match(mediaRouteSource, /expiresIn: photo\.kind === "VIDEO" \? VIDEO_DELIVERY_URL_TTL_SECONDS : 60/)
  assert.match(storageSource, /MAX_R2_SIGNED_URL_TTL_SECONDS = 6 \* 60 \* 60/)
})

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? sourceFiles(path) : [path]
  })
}

test("active application source uses only the PhotoView.io subscriber-facing brand", () => {
  const legacyReferences = sourceFiles(join(process.cwd(), "src"))
    .filter((path) => /\.(?:ts|tsx)$/.test(path))
    .flatMap((path) => {
      const contents = readFileSync(path, "utf8")
      return /PhotoViewPro|PhotoVue|photoviewpro\.com/.test(contents) ? [path] : []
    })

  assert.deepEqual(legacyReferences, [])
})

test("subscriber registration requires and records a versioned license click-signature", () => {
  const registerSource = readFileSync(join(process.cwd(), "src/components/auth/registration-setup.tsx"), "utf8")
  const registrationRouteSource = readFileSync(join(process.cwd(), "src/app/api/trial/register/route.ts"), "utf8")
  const onboardingSource = readFileSync(join(process.cwd(), "src/lib/subscriber-onboarding.ts"), "utf8")
  const licenseSource = readFileSync(join(process.cwd(), "src/app/license/2026-07-16/page.tsx"), "utf8")
  const schemaSource = readFileSync(join(process.cwd(), "prisma/schema.prisma"), "utf8")

  assert.match(registerSource, /name="subscriberLicenseAccepted" required type="checkbox"/)
  assert.match(registerSource, /Checking this box is my electronic signature/)
  assert.match(registerSource, /href=\{SUBSCRIBER_LICENSE_PATH\}/)
  assert.match(registerSource, /Subscriber License Agreement shown above|Subscriber License Agreement shown/)
  assert.match(registerSource, /SUBSCRIBER_LICENSE_SECTIONS\.map/)
  assert.doesNotMatch(registerSource, /name="marketingConsent"/)
  assert.match(registerSource, /Essential account and billing emails are always sent/)
  assert.match(registrationRouteSource, /subscriberLicenseAccepted: z\.literal\(true\)/)
  assert.match(registrationRouteSource, /subscriberLicenseVersion: SUBSCRIBER_LICENSE_VERSION/)
  assert.match(onboardingSource, /subscriberLicenseSignerName/)
  assert.match(schemaSource, /subscriberLicenseAcceptedAt DateTime\?/)
  assert.match(licenseSource, /Version \{SUBSCRIBER_LICENSE_VERSION\}/)
  assert.match(licenseSource, /registration checkbox is not preselected/)
})

test("website builder keeps templates above one unified accordion menu", () => {
  const source = [
    "src/components/portfolio/portfolio-dashboard.tsx",
    "src/components/portfolio/website-builder/website-live-canvas.tsx",
    "src/components/portfolio/website-builder/website-section-editor.tsx",
    "src/components/portfolio/website-builder/website-template-selector.tsx",
    "src/components/portfolio/website-builder/website-identity-controls.tsx",
    "src/components/portfolio/website-builder/website-template-controls.tsx",
  ].map((path) => readFileSync(join(process.cwd(), path), "utf8")).join("\n")

  assert.match(source, /data-testid="website-template-filmstrip"/)
  assert.match(source, /Choose a site template/)
  assert.match(source, /aria-label="Search site templates"/)
  assert.match(source, /placeholder="Search templates, Blank canvas, or Accordion Story"/)
  assert.match(source, /filteredTemplates/)
  assert.match(source, /No templates match/)
  assert.match(source, /Build your site/)
  assert.match(source, /Website identity/)
  assert.match(source, /data-testid="website-identity-controls-card"/)
  assert.match(source, /Upload logo/)
  assert.match(source, /Show name and logo/)
  assert.match(source, /data-testid="website-live-identity"/)
  assert.match(source, /siteLogoUrl: uploadedPhoto\.url/)
  assert.match(source, /await saveWebsiteDraft\(nextSettings, \{ requireRemote: true \}\)/)
  assert.match(source, /title: "Website logo"/)
  assert.match(source, /Template controls/)
  assert.match(source, /Customize colors, fonts, image frames, and shapes/)
  assert.match(source, /className=\{`w-full min-w-0 max-w-full shrink-0 overflow-hidden rounded-md border transition/)
  assert.match(source, /data-testid="website-template-controls-card"/)
  assert.match(source, /data-testid="website-template-controls-panel"/)
  assert.match(source, /aria-label="Close Template controls"/)
  assert.match(source, /aria-label="Template controls options"/)
  assert.doesNotMatch(source, /aria-label="Scrollable template controls"/)
  assert.doesNotMatch(source, /height: "min\(52vh, 520px\)"/)
  assert.match(source, /w-full min-w-0 max-w-full accent/)
  assert.doesNotMatch(source, /Step 1\. Design|Step 2\. Site|Step 3\. Build/)
  assert.match(source, /aria-expanded=\{isOpen\}/)
  assert.match(source, /aria-expanded=\{isOpen\}/)
  assert.match(source, /createPortal\(/)
  assert.match(source, /Set your website identity, then open Template controls, a Home page block, or another page below\./)

  const visitorPreviewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  assert.match(visitorPreviewSource, /settings\.showSiteIdentity/)
  assert.match(visitorPreviewSource, /settings\.siteLogoUrl/)
  assert.match(visitorPreviewSource, /settings\.siteName\.trim\(\)/)
  assert.match(visitorPreviewSource, /Created with PhotoView\.io/)
  assert.doesNotMatch(visitorPreviewSource, /PhotoView\.io Website|Cinematic home template/)
})

test("website width modes stay responsive and custom pages are independent and capped", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const templateControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-controls.tsx"), "utf8")
  const additionalPagesSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-additional-pages-menu.tsx"), "utf8")
  const builderSource = `${dashboardSource}\n${templateControlsSource}\n${additionalPagesSource}`
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const legacyPage = {
    body: "Preserved legacy copy",
    headlineAlignment: "right" as const,
    headlineSize: 100,
    id: "custom-1",
    navigationLabel: "Workshops",
    navigationPlacement: "bottom" as const,
    showBody: true,
    showHeadline: true,
    showInNavigation: true,
    title: "Workshops",
    visible: true,
  }

  assert.equal(normalizeWebsiteContentWidthMode("full"), "full")
  assert.equal(normalizeWebsiteContentWidthMode("unexpected"), "adaptive")
  assert.match(getWebsiteContentWidthClass("adaptive"), /max-w-\[1120px\]/)
  assert.match(getWebsiteContentWidthClass("full"), /max-w-none/)
  assert.deepEqual(normalizeWebsiteCustomPages(undefined, legacyPage), [legacyPage])
  assert.equal(
    normalizeWebsiteCustomPages([{ ...legacyPage, navigationPlacement: "both" }], legacyPage)[0]?.navigationPlacement,
    "both",
  )
  assert.equal(
    normalizeWebsiteCustomPages(Array.from({ length: 8 }, (_, index) => ({ ...legacyPage, id: `page-${index}` })), legacyPage).length,
    MAX_WEBSITE_CUSTOM_PAGES,
  )
  assert.deepEqual(normalizeWebsiteCustomPages([], legacyPage), [])
  assert.match(builderSource, /Adaptive Width/)
  assert.match(builderSource, /Full Screen/)
  assert.match(builderSource, /Add up to five custom pages/)
  assert.match(builderSource, /Both choices automatically adapt to phones and tablets/)
  assert.match(builderSource, /Create and manage up to five independent pages/)
  assert.match(dashboardSource, /customPages: current\.customPages\.map/)
  assert.match(previewSource, /settings\.customPages\.map/)
  assert.match(previewSource, /contentWidthClass/)
  assert.equal(findRelevantAiHelpTopics("How do I make my website full width?", 1)[0]?.title, "Responsive website width")
  assert.equal(findRelevantAiHelpTopics("How do I add five custom pages?", 1)[0]?.title, "Custom website pages")
  const firstSiteTour = getWebsiteWalkthrough("first-site")
  assert.match(firstSiteTour.steps.find((step) => step.id === "first-width")?.description ?? "", /Adaptive Width/)
  assert.match(firstSiteTour.steps.find((step) => step.id === "first-custom-pages")?.description ?? "", /five independent pages/)
})

test("website builder surfaces every home canvas block as a standalone left-menu card", () => {
  const source = [
    "src/components/portfolio/portfolio-dashboard.tsx",
    "src/components/portfolio/website-builder/website-home-block-menu.tsx",
    "src/components/portfolio/website-builder/website-additional-pages-menu.tsx",
  ].map((path) => readFileSync(join(process.cwd(), path), "utf8")).join("\n")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.match(source, /data-testid="website-home-block-menu"/)
  assert.match(source, /Home page blocks/)
  assert.match(source, /orderedBlockKeys\.map/)
  assert.match(source, /data-website-home-block=\{homeBlock\}/)
  assert.match(source, /Open one to edit it, use the eye to show or hide it, or drag it to change the layout\./)
  assert.match(source, /pageOptions\.map/)
  assert.doesNotMatch(source, />Home page sections</)
  assert.match(helpSource, /Featured work is a standalone Home page block in the left menu, not part of Hero\./)
})

test("adding or reopening a custom Home block clears obstructing editor state before revealing controls", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const homeBlockMenuSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-home-block-menu.tsx"), "utf8")
  const addHandler = dashboardSource.slice(
    dashboardSource.indexOf("const addWebsiteCustomBlock"),
    dashboardSource.indexOf("const addWebsiteGallerySections"),
  )
  const showHandler = dashboardSource.slice(
    dashboardSource.indexOf("const showWebsiteControl"),
    dashboardSource.indexOf("const getWebsiteCanvasMenuPath"),
  )

  assert.match(addHandler, /setWebsiteBuilderTool\("pages"\)/)
  assert.match(addHandler, /setWebsiteBuilderPage\("home"\)/)
  assert.match(addHandler, /setWebsiteInspectorOpen\(false\)/)
  assert.match(addHandler, /setWebsiteCanvasHint\(null\)/)
  assert.doesNotMatch(showHandler, /websiteCustomBlockActionRef\.current\) return/)
  assert.match(homeBlockMenuSource, /Opening controls…/)
})

test("custom Home blocks support text separators and curated portfolio grids across builder and published preview", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const homeBlockMenuSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-home-block-menu.tsx"), "utf8")
  const builderSource = `${dashboardSource}\n${homeBlockMenuSource}`
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const blocks = normalizeWebsiteCustomBlocks([
    { id: "intro", type: "text", title: "Portraits", body: "People and place.", visible: true },
    { id: "travel", type: "portfolio", title: "Travel", galleryIds: ["one", "two"], visible: true },
    { id: "signup", type: "email-signup", title: "Stay in touch", embedCode: "https://example.ck.page/news", visible: true },
  ])

  assert.equal(MAX_WEBSITE_CUSTOM_BLOCKS, 12)
  assert.deepEqual(normalizeWebsiteHomeBlockOrder(
    ["hero", "custom:intro", "portfolioGrid", "custom:travel"],
    blocks,
  ), [
    "hero",
    "custom:intro",
    "portfolioGrid",
    "custom:travel",
    "filmStrip",
    "textBlock",
    "featuredPortfolio",
    "custom:signup",
  ])
  assert.match(builderSource, /Text block/)
  assert.match(builderSource, /Portfolio grid/)
  assert.match(builderSource, /Email signup form/)
  assert.match(builderSource, /AWeber, Mailchimp, GetResponse, Kit, ActiveCampaign, Drip, Constant Contact, MailerLite, and GoHighLevel/)
  assert.match(builderSource, /Portfolios in this grid/)
  assert.match(builderSource, /moveWebsiteHomeBlock/)
  assert.match(dashboardSource, /data-website-custom-section=\{block\.id\}/)
  assert.match(dashboardSource, /websiteBuilderPage === "home" && websiteSettings\.customBlocks/)
  assert.match(dashboardSource, /websiteSupportsCustomBlocks=\{websiteTemplateHomeCapabilities\.supportsCustomBlocks\}/)
  assert.match(previewSource, /settings\.customBlocks/)
  assert.match(previewSource, /activePage === "home" && settings\.customBlocks/)
  assert.match(previewSource, /block\.type === "email-signup"/)
  assert.match(previewSource, /getWebsiteTemplateHomeCapabilities\(settings\.template\)\.supportsCustomBlocks/)
  assert.match(previewSource, /id=\{`custom-block-\$\{block\.id\}`\}/)
  assert.match(previewSource, /publicGalleryPath\(gallery\.id, gallery\.workspaceSlug\)/)
})

test("Home block Move up skips blocks hidden by the active template in one click", () => {
  const visibleOrder = ["hero", "featuredPortfolio", "custom:intro"] as const

  assert.equal(
    getWebsiteHomeBlockOffsetTarget(visibleOrder, "custom:intro", -1),
    "featuredPortfolio",
  )
  assert.equal(
    getWebsiteHomeBlockOffsetTarget(visibleOrder, "hero", -1),
    null,
  )
  assert.equal(
    getWebsiteHomeBlockOffsetTarget(visibleOrder, "custom:intro", 1),
    null,
  )
})

test("scroll stack keeps its pinned Hero while reordering the remaining visible blocks", () => {
  const visibleOrder = ["hero", "filmStrip", "custom:signup"] as const

  assert.equal(
    getWebsiteHomeBlockOffsetTarget(visibleOrder, "filmStrip", -1, "hero"),
    null,
  )
  assert.equal(
    getWebsiteHomeBlockOffsetTarget(visibleOrder, "hero", 1, "hero"),
    null,
  )
  assert.equal(
    getWebsiteHomeBlockOffsetTarget(visibleOrder, "custom:signup", -1, "hero"),
    "filmStrip",
  )
})

test("section Move up uses the adjacent section on the same builder surface", () => {
  const sectionOrder = [
    "home:hero",
    "home:portfolioGrid",
    "page:about",
    "page:gear",
    "page:contact",
  ] as const

  assert.equal(getWebsiteSectionOffsetTarget(sectionOrder, "page:about", -1), null)
  assert.equal(getWebsiteSectionOffsetTarget(sectionOrder, "page:gear", -1), "page:about")
  assert.equal(getWebsiteSectionOffsetTarget(sectionOrder, "home:portfolioGrid", 1), null)
  assert.equal(getWebsiteSectionOffsetTarget(sectionOrder, "home:portfolioGrid", -1), "home:hero")
})

test("custom Home blocks remain ahead of a Contact section placed after the Home content", () => {
  const homeBlockOrder = [
    "hero",
    "filmStrip",
    "textBlock",
    "featuredPortfolio",
    "portfolioGrid",
    "custom:fauna-heading",
    "custom:fauna-portfolios",
    "custom:flora-heading",
    "custom:flora-portfolios",
    "custom:landscapes-heading",
    "custom:landscapes-portfolios",
    "custom:abstracts-heading",
    "custom:abstracts-portfolios",
    "custom:travel-heading",
    "custom:travel-portfolios",
  ] as const

  const order = getWebsiteHomePageSectionOrder([
    "home:hero",
    "home:filmStrip",
    "home:textBlock",
    "home:featuredPortfolio",
    "home:portfolioGrid",
    "page:about",
    "page:gear",
    "page:blog",
    "page:articles",
    "page:custom",
    "page:contact",
  ], homeBlockOrder)

  assert.ok(order.indexOf("custom:travel-portfolios") < order.indexOf("page:contact"))
  assert.equal(order.at(-1), "page:contact")
})

test("website section editors isolate reordering, preserve multiline copy, and close at either end", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const heroControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-hero-controls.tsx"), "utf8")
  const homeBlockMenuSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-home-block-menu.tsx"), "utf8")
  const editorCommonSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-section-editor-common.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const homeCardStart = homeBlockMenuSource.indexOf("data-website-home-block={homeBlock}")
  const homeHandleStart = homeBlockMenuSource.indexOf("aria-label={`Reorder ${label}", homeCardStart)
  const homeHandleEnd = homeBlockMenuSource.indexOf("</button>", homeHandleStart)
  const heroControlsStart = heroControlsSource.indexOf("Show button on hero")
  const heroButtonTextStart = heroControlsSource.indexOf("Button text", heroControlsStart)
  const heroButtonLinkStart = heroControlsSource.indexOf("Button link", heroControlsStart)

  assert.ok(homeCardStart >= 0)
  assert.ok(homeHandleStart > homeCardStart)
  assert.doesNotMatch(homeBlockMenuSource.slice(homeCardStart, homeHandleStart), /draggable/)
  assert.match(homeBlockMenuSource.slice(homeHandleStart, homeHandleEnd), /draggable/)
  assert.ok(heroControlsStart >= 0 && heroControlsStart < heroButtonTextStart && heroButtonTextStart < heroButtonLinkStart)
  assert.match(editorCommonSource, /aria-label=\{`\$\{label\} body text`\}/)
  assert.match(editorCommonSource, /press Return for paragraph spacing/)
  assert.match(editorCommonSource, /Hidden on website/)
  assert.match(editorCommonSource, /This text remains saved and editable/)
  assert.doesNotMatch(dashboardSource, /\{\(websiteSettings\.showSectionBodies\[activeWebsiteSectionKey\] \?\? true\) && \(\s*<label/)
  assert.match(dashboardSource, /Close section/)
  assert.match(dashboardSource, /whitespace-pre-wrap[^\n]*data-website-edit-control="body"/)
  assert.match(previewSource, /whitespace-pre-wrap[^\n]*\{settings\.pageCopy\.aboutBody\}/)
  assert.match(previewSource, /whitespace-pre-wrap[^\n]*\{settings\.pageCopy\.introBody\}/)
  assert.match(dashboardSource, /whitespace-pre-wrap[^\n]*data-website-edit-control="body"[^\n]*\{websiteSettings\.heroSubhead\}/)
  assert.match(previewSource, /whitespace-pre-wrap[^\n]*\{settings\.heroSubhead\}/)
  const storyExperienceSource = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")
  assert.match(storyExperienceSource, /whitespace-pre-wrap[^\n]*\{subhead\}/)
  assert.equal((storyExperienceSource.match(/whitespace-pre-wrap[^\n]*introBody/g) ?? []).length, 2)
  assert.equal((readFileSync(join(process.cwd(), "src/components/site/inspired-portfolio-experience.tsx"), "utf8").match(/whitespace-pre-wrap/g) ?? []).length, 7)
  assert.match(readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8"), /Every open block or page has a Close section button at both the top and bottom/)
})

test("website headlines support safe per-section left, center, and right alignment", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const headlineControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-headline-controls.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const normalized = normalizeWebsiteHeadlineAlignment({
    "home:hero": "center",
    "page:about": "right",
  })

  assert.equal(normalized["home:hero"], "center")
  assert.equal(normalized["page:about"], "right")
  assert.equal(normalized["home:textBlock"], "left")
  assert.match(headlineControlsSource, /Headline alignment/)
  assert.match(headlineControlsSource, /\["left", "center", "right"\]/)
  assert.match(dashboardSource, /headlineAlignment: \{ \.\.\.current\.headlineAlignment, \[activeWebsiteSectionKey\]: headlineAlignment \}/)
  assert.equal((dashboardSource.match(/textAlign: websiteSettings\.headlineAlignment\[/g) ?? []).length, 10)
  assert.equal((previewSource.match(/textAlign: settings\.headlineAlignment\[/g) ?? []).length, 10)
  assert.match(dashboardSource, /textAlign: activeCustomPage\.headlineAlignment/)
  assert.match(previewSource, /textAlign: customPage\.headlineAlignment/)
})

test("website font controls use distinct typography in the builder and published preview", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const templateControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-controls.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const globalStyles = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8")

  for (const fontClass of ["website-font-clean", "website-font-editorial", "website-font-classic", "website-font-notes"]) {
    assert.match(dashboardSource, new RegExp(fontClass))
    assert.match(previewSource, new RegExp(fontClass))
    assert.match(globalStyles, new RegExp(`\\.${fontClass}`))
  }
  assert.match(globalStyles, /font-family: Didot, "Bodoni 72"/)
  assert.match(globalStyles, /font-family: Palatino, "Palatino Linotype"/)
  assert.doesNotMatch(dashboardSource, /siteFontStyle === "editorial"\s*\? "font-serif"/)
  assert.doesNotMatch(previewSource, /siteFontStyle === "editorial"\s*\? "font-serif"/)
  assert.equal(normalizeWebsiteFontSize(undefined), 100)
  assert.equal(normalizeWebsiteFontSize(60), 75)
  assert.equal(normalizeWebsiteFontSize(150), 140)
  assert.equal(normalizeWebsiteFontSize(115), 115)
  assert.equal(getWebsiteFontSizeStyle(125)["--text-base"], "1.25rem")
  assert.match(templateControlsSource, /Site font size/)
  assert.match(templateControlsSource, /onUpdate\(\{ siteFontSize \}\)/)
  assert.match(dashboardSource, /siteFontSize: normalizeWebsiteFontSize/)
  assert.match(previewSource, /getWebsiteFontSizeStyle\(settings\.siteFontSize\)/)
  assert.match(globalStyles, /\.website-font-size-scaled/)
})

test("About biography text has an independent saved font-size control", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const aboutControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-about-controls.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.equal(normalizeWebsiteAboutBodyFontSize(undefined), 100)
  assert.equal(normalizeWebsiteAboutBodyFontSize(40), 60)
  assert.equal(normalizeWebsiteAboutBodyFontSize(160), 140)
  assert.equal(getWebsiteAboutBodyFontSizeStyle(80, 125)["--text-lg"], "1.125rem")
  assert.match(aboutControlsSource, /Bio text size/)
  assert.match(aboutControlsSource, /onUpdate\(\{ aboutBodyFontSize:/)
  assert.match(dashboardSource, /aboutBodyFontSize: normalizeWebsiteAboutBodyFontSize/)
  assert.match(dashboardSource, /getWebsiteAboutBodyFontSizeStyle\(websiteSettings\.aboutBodyFontSize/)
  assert.match(previewSource, /getWebsiteAboutBodyFontSizeStyle\(settings\.aboutBodyFontSize/)
})

test("every editable non-Hero headline has an independent saved text-size slider", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const controlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-headline-controls.tsx"), "utf8")
  const storySource = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.equal(normalizeWebsiteSectionHeadlineSize(undefined), 100)
  assert.equal(normalizeWebsiteSectionHeadlineSize(20), 50)
  assert.equal(normalizeWebsiteSectionHeadlineSize(175), 150)
  assert.equal(getWebsiteSectionHeadlineSizeStyle(125, 100)["--text-4xl"], "2.8125rem")
  assert.match(controlsSource, /Headline text size/)
  assert.match(controlsSource, /min=\{MIN_WEBSITE_SECTION_HEADLINE_SIZE\}/)
  assert.match(controlsSource, /max=\{MAX_WEBSITE_SECTION_HEADLINE_SIZE\}/)
  assert.match(dashboardSource, /headlineSize: \{ \.\.\.current\.headlineSize, \[activeWebsiteSectionKey\]: headlineSize \}/)
  assert.match(dashboardSource, /getWebsiteSectionHeadlineSizeStyle\(websiteSettings\.headlineSize/)
  assert.match(previewSource, /getWebsiteSectionHeadlineSizeStyle\(settings\.headlineSize/)
  assert.match(storySource, /featuredHeadlineStyle/)
  assert.match(storySource, /introHeadlineStyle/)
  assert.match(storySource, /portfolioGridHeadlineStyle/)
  assert.match(helpSource, /Headline text size slider from 50% to 150%/)
})

test("website footer size is adjustable without removing required footer content", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const controlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-controls.tsx"), "utf8")
  const storySource = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.equal(normalizeWebsiteFooterSize(undefined), "standard")
  assert.equal(normalizeWebsiteFooterSize("compact"), "compact")
  assert.equal(normalizeWebsiteFooterSize("spacious"), "spacious")
  assert.equal(normalizeWebsiteFooterSize("tiny"), "standard")
  assert.match(controlsSource, /aria-label="Website footer size"/)
  assert.match(controlsSource, /Compact/)
  assert.match(controlsSource, /Standard/)
  assert.match(controlsSource, /Spacious/)
  assert.match(controlsSource, /aria-label="Include Home link in website footer"/)
  assert.match(dashboardSource, /footerSize: normalizeWebsiteFooterSize/)
  assert.match(dashboardSource, /includeHomeInFooter: parsedSettings\.includeHomeInFooter === true/)
  assert.match(dashboardSource, /websiteSettings\.footerSize === "compact"/)
  assert.match(previewSource, /settings\.footerSize === "compact"/)
  assert.match(previewSource, /data-testid="subscriber-website-footer"/)
  assert.match(previewSource, /footerNavItems\.map/)
  assert.match(previewSource, /openPreviewPage\("home", "#home"\)/)
  assert.match(storySource, /footerSize === "compact"/)
  assert.match(previewSource, /Created with PhotoView\.io/)
  assert.match(previewSource, /Copyright &amp; DMCA/)
  assert.match(helpSource, /Compact, Standard, or Spacious under Footer size/)
})

test("Settings lets subscribers switch the portfolio being edited without leaving the page", () => {
  const dashboardSource = readWebsiteBuilderImplementation()

  assert.match(dashboardSource, /aria-label="Portfolio being edited in settings"/)
  assert.match(dashboardSource, /onChange=\{\(event\) => setActiveGalleryId\(event\.target\.value\)\}/)
  assert.match(dashboardSource, /\{galleries\.map\(\(gallery\) => \(/)
})

test("story templates keep every enabled website link and defer to the shared site footer", () => {
  const storySource = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")
  const inspiredSource = readFileSync(join(process.cwd(), "src/components/site/inspired-portfolio-experience.tsx"), "utf8")

  assert.doesNotMatch(storySource, /navItems\.slice/)
  assert.doesNotMatch(inspiredSource, /navItems\.slice/)
  assert.doesNotMatch(storySource, /<footer/)
  assert.match(storySource, /data-template-navigation-bar/)
})

test("featured work controls reveal their section and discard stale portfolio selections", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const portfolioControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-portfolio-content-controls.tsx"), "utf8")

  assert.match(portfolioControlsSource, /Changing a control also turns this section on so the result appears immediately in Live Canvas\./)
  assert.match(dashboardSource, /enabledBlocks:\s*\{\s*\.\.\.current\.enabledBlocks,\s*\.\.\.\(activeWebsiteHomeBlock \? \{ \[activeWebsiteHomeBlock\]: true \} : \{\}\),/)
  assert.match(dashboardSource, /featuredGalleryIds: workSourceMode === "featured" && validFeaturedGalleryIds\.length === 0/)
  assert.match(portfolioControlsSource, /\{selectedFeaturedCount\} selected/)
  assert.match(portfolioControlsSource, /Choose featured portfolios/)
  assert.match(portfolioControlsSource, /aria-labelledby="featured-portfolio-picker-title"/)
  assert.match(portfolioControlsSource, /createPortal\(/)
  assert.match(portfolioControlsSource, /if \(option\.key === "featured"\) setFeaturedPickerOpen\(true\)/)
  assert.match(portfolioControlsSource, /Card size/)
  assert.match(portfolioControlsSource, /Number to show/)
  assert.match(portfolioControlsSource, /Show all selected/)
  assert.match(dashboardSource, /featuredPortfolioCardSize: "medium"/)
  assert.match(dashboardSource, /featuredPortfolioLimit: 0/)
  assert.match(dashboardSource, /websiteVisibleWorkGalleries = websiteSettings\.featuredPortfolioLimit > 0/)
  assert.doesNotMatch(dashboardSource, /websiteWorkGalleries\.slice\(0, 8\)\.map/)
  assert.match(dashboardSource, /const configuredFeaturedGalleryIds = websiteFeaturedGalleryIdsKey\.split\("\|"\)/)
})

test("published featured work honors card size and selected portfolio quantity", () => {
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const storySource = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")

  assert.match(previewSource, /selected\.length > 0 \? selected : galleries/)
  assert.doesNotMatch(previewSource, /selected\.length > 0 \? selected : galleries\.slice\(0, 4\)/)
  assert.doesNotMatch(storySource, /experienceStories\.slice\(0, 4\)\.map/)
  assert.match(previewSource, /featuredPortfolioCardSize: "compact" \| "small" \| "medium" \| "large"/)
  assert.match(previewSource, /featuredPortfolioCardSize === "compact"[\s\S]*?grid-cols-2 md:grid-cols-5/)
  assert.match(previewSource, /featuredPortfolioCardSize === "small"[\s\S]*?grid-cols-2 md:grid-cols-4/)
  assert.match(previewSource, /visibleWorkGalleries = settings\.featuredPortfolioLimit > 0/)
  assert.match(previewSource, /settings\.featuredPortfolioCardSize === "small"/)
  assert.match(previewSource, /visibleWorkGalleries\.map\(\(gallery\) =>/)
  assert.doesNotMatch(previewSource, /workGalleries\.slice\(0, 8\)\.map/)
})

test("All Portfolios display choices update the canvas and published site independently", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const portfolioControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-portfolio-content-controls.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.match(portfolioControlsSource, /portfolioGridDisplayMode: WebsiteWorkDisplayMode/)
  assert.match(dashboardSource, /\? \{ portfolioGridDisplayMode: displayMode \}/)
  assert.equal((dashboardSource.match(/websiteSettings\.portfolioGridDisplayMode ===/g) ?? []).length, 5)
  assert.equal((previewSource.match(/settings\.portfolioGridDisplayMode ===/g) ?? []).length, 5)
  assert.match(previewSource, /portfolioGridDisplayMode:\s*parsedSettings\.portfolioGridDisplayMode \?\? parsedSettings\.workDisplayMode/)
  assert.match(helpSource, /Featured Work and All Portfolios each have their own Display as control/)
  assert.match(dashboardSource, />Featured work<\/p>/)
  assert.match(dashboardSource, />All portfolios<\/p>/)
  assert.match(previewSource, />Featured work<\/p>/)
  assert.match(previewSource, />All portfolios<\/p>/)
  assert.match(dashboardSource, /getWebsiteSectionLabel\(activeWebsiteSectionKey\)\} is hidden/)
  assert.match(dashboardSource, /Any portfolio images still visible belong to another enabled block/)
})

test("All Portfolios supports persistent drag ordering with accessible controls", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const homeBlockMenuSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-home-block-menu.tsx"), "utf8")
  const portfolioControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-portfolio-content-controls.tsx"), "utf8")
  const liveCanvasSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const galleries = [{ id: "a" }, { id: "b" }, { id: "c" }]

  assert.deepEqual(normalizeWebsitePortfolioOrder(["c", "c", "missing", "a"], ["a", "b", "c"]), ["c", "a", "b"])
  assert.deepEqual(orderWebsitePortfolios(galleries, ["b", "a"]).map((gallery) => gallery.id), ["b", "a", "c"])
  assert.deepEqual(moveWebsitePortfolio(["a", "b", "c"], "c", "a"), ["c", "a", "b"])
  assert.match(portfolioControlsSource, /Portfolio order/)
  assert.match(portfolioControlsSource, /activeBlock === "portfolioGrid" \|\| activeBlock === "featuredPortfolio"/)
  assert.match(portfolioControlsSource, /draggable/)
  assert.match(portfolioControlsSource, /Move .* up/)
  assert.match(portfolioControlsSource, /Move .* down/)
  assert.match(dashboardSource, /portfolioOrder: normalizeWebsitePortfolioOrder/)
  assert.match(dashboardSource, /portfolioGridOrder: normalizeWebsitePortfolioOrder/)
  assert.match(dashboardSource, /portfolioGridSourceMode/)
  assert.match(dashboardSource, /const websitePortfolioGridGalleries = websiteSettings\.portfolioGridSourceMode/)
  assert.match(dashboardSource, /orderWebsitePortfolios\(websitePublicGalleries, websiteSettings\.portfolioOrder\)/)
  assert.match(dashboardSource, /const websiteFeaturedGalleries = orderWebsitePortfolios/)
  assert.match(previewSource, /orderWebsitePortfolios\(galleries, settings\.portfolioOrder\)/)
  assert.match(previewSource, /orderWebsitePortfolios\(galleries, settings\.portfolioGridOrder\)/)
  assert.match(previewSource, /return orderWebsitePortfolios\(selected\.length > 0 \? selected : galleries, settings\.portfolioOrder\)/)
  assert.match(helpSource, /newly created portfolios are added to the end automatically/)
  assert.match(homeBlockMenuSource, /data-testid="website-portfolio-order-menu"/)
  assert.match(homeBlockMenuSource, /Portfolio sequence/)
  assert.match(homeBlockMenuSource, /Applies to every website template/)
  assert.match(homeBlockMenuSource, /onReorderPortfolios\(moveWebsitePortfolio/)
  assert.match(dashboardSource, /portfolioOrder=\{websiteSettings\.portfolioOrder\}/)
  assert.match(helpSource, /available with every template, including Quiet sequence and fully custom layouts/)
  assert.match(liveCanvasSource, /orderWebsitePortfolios\([\s\S]*?websiteSettings\.portfolioOrder/)
  assert.match(previewSource, /orderWebsitePortfolios\([\s\S]*?settings\.portfolioOrder/)
})

test("left and right arrow keys navigate subscriber-facing photo viewers", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const embedSource = readFileSync(join(process.cwd(), "src/components/portfolio/embed-gallery-view.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const inspiredSource = readFileSync(join(process.cwd(), "src/components/site/inspired-portfolio-experience.tsx"), "utf8")
  const publicGallerySource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")
  const storySource = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")

  for (const source of [dashboardSource, embedSource, inspiredSource, publicGallerySource, storySource]) {
    assert.match(source, /event\.key === "ArrowLeft"/)
    assert.match(source, /event\.key === "ArrowRight"/)
    assert.match(source, /addEventListener\("keydown"/)
    assert.match(source, /removeEventListener\("keydown"/)
  }
  assert.match(inspiredSource, /template === "quiet-sequence"[\s\S]*?setActivePhotoIndex/)
  assert.match(inspiredSource, /template === "quiet-sequence"[\s\S]*?activePhotos\.map/)
  assert.match(inspiredSource, /template === "triptych-stage"[\s\S]*?displayPhotoCount/)
  assert.match(storySource, /isCoralPanorama[\s\S]*?setCoralPhotoIndex/)
  assert.match(storySource, /isDarkFilmstrip[\s\S]*?setActivePhotoIndex/)
  assert.match(embedSource, /const itemCount = photos\.length \+ 1/)
  assert.match(helpSource, /use the Left and Right Arrow keys to move through photographs/)
  assert.match(helpSource, /standalone portfolios, website-template viewers, and embedded galleries/)
})

test("gallery template picker fills the live-preview row while preserving its own scrolling", () => {
  const source = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")

  assert.match(source, /data-testid="gallery-template-scroll-region"/)
  assert.match(source, /aria-label="Portfolio shown in live gallery preview"/)
  assert.match(source, /onChange=\{\(event\) => setActiveGalleryId\(event\.target\.value\)\}/)
  assert.match(source, /\{galleries\.map\(\(gallery\) => \(/)
  assert.match(source, /rounded-md border border-\[#e5ded2\] p-3 lg:flex lg:min-h-0 lg:flex-col/)
  assert.match(source, /h-\[470px\] min-h-\[320px\] max-h-\[60vh\].*lg:h-0 lg:min-h-\[470px\] lg:max-h-none lg:flex-1/)
  assert.doesNotMatch(source, /self-start rounded-md border border-\[#e5ded2\] p-3/)
  assert.doesNotMatch(source, /grid max-h-\[430px\] gap-2 overflow-y-auto/)
})

test("website builder keeps a compact side-by-side laptop workspace and sticky Preview action", () => {
  const source = readWebsiteBuilderImplementation()
  const toolbarSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-builder-toolbar.tsx"), "utf8")

  assert.match(source, /lg:grid-cols-\[360px_minmax\(0,1fr\)\]/)
  assert.match(source, /xl:grid-cols-\[380px_minmax\(0,1fr\)\]/)
  assert.match(source, /lg:max-h-\[calc\(100vh-7rem\)\]/)
  assert.match(source, /data-testid="website-live-canvas-header"[\s\S]*data-testid="website-live-preview-button"/)
  assert.match(source, /Current template[\s\S]*data-testid="website-live-canvas-template-name"[\s\S]*\{activeWebsiteTemplate\.label\}/)
  assert.match(source, /Live canvas · \{websiteBuilderPage === "custom"/)
  assert.doesNotMatch(source, /rounded-full border px-3 py-1[\s\S]*\{activeWebsiteTemplate\.label\}/)
  assert.match(source, /lg:sticky lg:top-2 lg:col-start-2/)
  assert.doesNotMatch(source, /Editing section|openWebsiteSectionEditor/)
  assert.match(source, /Its controls are open in the <strong>Build your site<\/strong> panel on the left/)
  assert.match(source, /websiteInspectorOpen && websiteEditHintsEnabled && \(/)
  assert.match(toolbarSource, /function WebsiteToolbarTooltip/)
  assert.match(toolbarSource, /group-hover\/website-toolbar-tip:block/)
  assert.match(toolbarSource, /group-focus-within\/website-toolbar-tip:block/)
  for (const tooltip of [
    "Back to the photo dashboard",
    "Choose the website page to edit",
    "Show the desktop layout",
    "Show the mobile layout",
    "Ask AI how to use PhotoView",
    "Start a guided website-builder tour",
    "Review new PhotoView features",
    "Choose your PhotoView.io address or connect a purchased domain",
  ]) {
    assert.match(toolbarSource, new RegExp(tooltip))
  }
  assert.match(source, /Hero video paused while editing/)
  assert.doesNotMatch(source, /autoPlay/)

  const visitorPreviewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  assert.match(visitorPreviewSource, /<video[\s\S]*autoPlay/)
})

test("Edit Hints connect hovered and focused canvas elements to exact left-menu controls", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const toolbarSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-builder-toolbar.tsx"), "utf8")
  const liveCanvasSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")
  const canvasHintSource = readFileSync(join(process.cwd(), "src/components/website/website-canvas-hint.tsx"), "utf8")

  assert.match(liveCanvasSource, /onMouseOver=\{handleWebsiteCanvasInteraction\}/)
  assert.match(liveCanvasSource, /onFocusCapture=\{handleWebsiteCanvasInteraction\}/)
  assert.match(liveCanvasSource, /Hover or tab to an element to find its controls in the left menu/)
  assert.match(dashboardSource, /getWebsiteCanvasMenuPath/)
  assert.match(dashboardSource, /Home page blocks.*Pages/)
  assert.match(dashboardSource, /data-scroll-stack-intro/)
  assert.match(dashboardSource, /data-story-hero-layout/)
  assert.match(dashboardSource, /data-inspired-template/)
  assert.match(canvasHintSource, /Left menu · \{hint\.menuPath\}/)
  assert.match(canvasHintSource, /Open these controls/)
  assert.match(canvasHintSource, /border-2 border-\[#d8a84f\]/)
  assert.match(toolbarSource, /Highlights: \{websiteEditHintsEnabled \? "On" : "Off"\}/)
  assert.match(toolbarSource, /Turn sectional highlighting/)
  assert.match(dashboardSource, /WEBSITE_EDIT_HINTS_STORAGE_KEY/)
  assert.match(dashboardSource, /if \(!websiteEditHintsEnabled\) return/)
  assert.match(dashboardSource, /hint=\{websiteEditHintsEnabled \? websiteCanvasHint : null\}/)
})

test("subscriber guided help is presented as Tours", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const toursSource = readFileSync(join(process.cwd(), "src/components/website/merlin-walkthrough.tsx"), "utf8")
  const walkthroughSource = readFileSync(join(process.cwd(), "src/lib/website-walkthroughs.ts"), "utf8")

  assert.match(dashboardSource, /ToursWalkthrough/)
  assert.match(toursSource, /PhotoView\.io Tours/)
  assert.match(toursSource, /Take a Tour/)
  assert.match(toursSource, /Build my tour/)
  assert.match(walkthroughSource, /Start Here: Learn PhotoView\.io/)
  assert.match(walkthroughSource, /The complete recommended path from first upload to sharing/)
  assert.match(walkthroughSource, /kind: "panel", panel: "photos"/)
  assert.match(walkthroughSource, /kind: "panel", panel: "library"/)
  assert.match(walkthroughSource, /kind: "panel", panel: "website"/)
  assert.doesNotMatch(toursSource, />Merlin|Merlin walkthrough|tell Merlin/)
})

test("signed-in subscribers can send secure feedback with supporting files", () => {
  const feedbackSource = readFileSync(join(process.cwd(), "src/components/feedback/subscriber-feedback.tsx"), "utf8")
  const shortcutSource = readFileSync(join(process.cwd(), "src/components/feedback/subscriber-shortcut-tray.tsx"), "utf8")
  const dashboardPageSource = readFileSync(join(process.cwd(), "src/app/dashboard/page.tsx"), "utf8")
  const feedbackRouteSource = readFileSync(join(process.cwd(), "src/app/api/feedback/route.ts"), "utf8")

  assert.match(shortcutSource, /Bug\/Feature Request/)
  assert.match(feedbackSource, /<option value="bug">Bug<\/option>/)
  assert.match(feedbackSource, /<option value="improvement">Feature request<\/option>/)
  assert.match(feedbackSource, /<option value="question">Question<\/option>/)
  assert.match(feedbackSource, /<option value="feedback">Feedback<\/option>/)
  assert.match(feedbackSource, /Take screenshot/)
  assert.match(feedbackSource, /foreignObjectRendering: true/)
  assert.match(feedbackSource, /normalizeLiveScreenshotColors/)
  assert.match(feedbackSource, /Array\.from\(computedStyle\)/)
  assert.match(feedbackSource, /inlineScreenshotImages/)
  assert.match(feedbackSource, /element\.removeAttribute\("srcset"\)/)
  assert.match(feedbackSource, /suppressScreenshotPseudoElements/)
  assert.match(feedbackSource, /data-feedback-capture-ignore/)
  assert.match(feedbackSource, /The feedback form will return when the screenshot is attached\./)
  assert.match(feedbackSource, /Screenshot captured and attached\./)
  assert.match(feedbackSource, /Attach files/)
  assert.match(feedbackSource, /subscriberEmail/)
  assert.match(feedbackSource, /subscriberName/)
  assert.match(feedbackSource, /bug report was sent to support@photoview\.io/)
  assert.match(feedbackSource, /feature request was sent to support@photoview\.io/)
  assert.doesNotMatch(feedbackSource, /sent to Mitch/)
  assert.match(dashboardPageSource, /subscriberEmail=\{session\?\.user\?\.email/)
  assert.match(dashboardPageSource, /subscriberName=\{session\?\.user\?\.name/)
  assert.match(feedbackRouteSource, /const session = await auth\(\)/)
  assert.match(feedbackRouteSource, /checkRequestRateLimit\(`feedback:/)
  assert.match(feedbackRouteSource, /MAX_TOTAL_ATTACHMENT_BYTES/)
  assert.match(feedbackRouteSource, /createSupportCase/)
  assert.match(feedbackRouteSource, /deliverSupportEmailOutbox/)
  assert.match(feedbackRouteSource, /deliverSupportAlerts/)
  assert.match(feedbackSource, /submissionIdRef/)
  assert.match(feedbackRouteSource, /dispatchAutomatedBugRepair/)
  assert.doesNotMatch(feedbackRouteSource, /api\.resend\.com/)
})

test("PhotoView contact and support workflows use the support inbox", () => {
  const contactRouteSource = readFileSync(join(process.cwd(), "src/app/api/contact/route.ts"), "utf8")

  assert.match(contactRouteSource, /publishedContact\?\.destination \?\?/) 
  assert.match(contactRouteSource, /supportEmailAddress\(\)/)
  assert.doesNotMatch(contactRouteSource, /hello@mitchrusso\.com/)
})

test("subscriber shortcuts expose referrals and the compact website toolbar", () => {
  const feedbackSource = readFileSync(join(process.cwd(), "src/components/feedback/subscriber-feedback.tsx"), "utf8")
  const shortcutSource = readFileSync(join(process.cwd(), "src/components/feedback/subscriber-shortcut-tray.tsx"), "utf8")
  const accountSource = readFileSync(join(process.cwd(), "src/components/account/overage-settings-form.tsx"), "utf8")
  const dashboardSource = readWebsiteBuilderImplementation()
  const toolbarSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-builder-toolbar.tsx"), "utf8")

  assert.match(shortcutSource, />\s*Earn more storage\s*</)
  assert.match(shortcutSource, /href="\/account#referrals"/)
  assert.match(shortcutSource, /aria-label="Open PhotoView shortcuts"/)
  assert.match(shortcutSource, /onMouseLeave=\{\(\) => onExpandedChange\(false\)\}/)
  assert.match(feedbackSource, /showFloatingShortcuts = pathname === "\/dashboard" \|\| pathname\.startsWith\("\/dashboard\/"\)/)
  assert.match(feedbackSource, /\{showFloatingShortcuts \? \(/)
  assert.match(accountSource, /id="referrals"/)
  assert.match(toolbarSource, /data-testid="website-builder-toolbar"/)
  assert.match(toolbarSource, /flex-wrap items-center gap-2 overflow-visible rounded-md border/)
  assert.doesNotMatch(toolbarSource, /website-builder-toolbar[^\n]*overflow-x-auto/)
  assert.match(toolbarSource, /w-full min-w-0 flex-wrap items-center gap-2 xl:w-auto xl:flex-1 xl:flex-nowrap/)
  assert.match(toolbarSource, /w-full min-w-0 flex-wrap items-center gap-2 xl:ml-auto xl:w-auto xl:shrink-0 xl:flex-nowrap/)
  assert.match(toolbarSource, /hidden w-max max-w-56[\s\S]*?group-hover\/website-toolbar-tip:block/)
  assert.doesNotMatch(toolbarSource, /opacity-0[\s\S]*?group-hover\/website-toolbar-tip:opacity-100/)
  assert.match(
    readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-selector.tsx"), "utf8"),
    /<div className="min-w-0">[\s\S]*?Choose a site template/,
  )
  assert.match(dashboardSource, /activePanel !== "website"/)
  assert.match(toolbarSource, /data-testid="website-builder-active-name"/)
  assert.match(toolbarSource, /Editing website/)
  assert.match(toolbarSource, /title=\{websiteName\}>\{websiteName\}/)
  assert.match(toolbarSource, /max-2xl:w-11 max-2xl:justify-center/)
  assert.match(shortcutSource, /size-11/)
  assert.doesNotMatch(shortcutSource, /w-\[calc\(240px-2rem\)\]/)
})

test("subscriber dashboard header keeps its title visible while tools scroll only on narrow screens", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const dashboardPageSource = readFileSync(join(process.cwd(), "src/app/dashboard/page.tsx"), "utf8")

  assert.match(dashboardSource, /data-testid="dashboard-header-toolbar"/)
  assert.match(dashboardSource, /title=\{subscriberName\}>\{subscriberName\}/)
  assert.doesNotMatch(dashboardSource, />Portfolio dashboard</)
  assert.match(dashboardPageSource, /subscriberName=\{session\?\.user\?\.name\?\.trim\(\) \|\| "Your portfolio"\}/)
  assert.match(dashboardSource, /flex-wrap items-center gap-3 overflow-hidden border-b px-5 py-2\.5/)
  assert.match(dashboardSource, /sm:flex-nowrap/)
  assert.match(dashboardSource, /w-full flex-1 items-center gap-3 sm:w-auto/)
  assert.match(dashboardSource, /w-full shrink-0 items-center gap-2 overflow-x-auto[\s\S]*?sm:overflow-visible/)
  assert.match(dashboardSource, /truncate text-lg font-semibold md:text-xl/)
  assert.equal(
    (dashboardSource.match(/buttonClassName=\{`flex h-10 w-10 shrink-0 items-center justify-center gap-0 rounded-md border px-0 text-\[0px\] font-medium/g) ?? []).length,
    0,
  )
  assert.match(dashboardSource, /data-testid="settings-help-tools"/)
  assert.match(dashboardSource, /context=\{activePanel === "settings" \? "settings" : activePanel === "website" \? "website" : "dashboard"\}/)
  assert.match(dashboardSource, /hideTrigger/)
  assert.match(dashboardSource, /openRequest=\{tourOpenRequest\}/)
  assert.match(dashboardSource, /Take a guided tour, including Start Here for new subscribers/)
  assert.match(dashboardSource, /data-testid="dashboard-contextual-hint"/)
  assert.match(dashboardSource, /Turn sectional highlighting/)
  assert.match(dashboardSource, /className=\{`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border px-0 text-sm font-medium/)
  assert.match(dashboardSource, /<span className="sr-only">\{isDark \? "Light" : "Dark"\}<\/span>/)
  assert.doesNotMatch(dashboardSource, /dashboard-header-toolbar[^\n]*overflow-x-auto/)
})

test("subscriber dashboard uses a compact, labeled mobile navigation menu", () => {
  const dashboardSource = readWebsiteBuilderImplementation()

  assert.match(dashboardSource, /aria-label=\{isMobileNavigationOpen \? "Close dashboard navigation" : "Open dashboard navigation"\}/)
  assert.match(dashboardSource, /aria-expanded=\{isMobileNavigationOpen\}/)
  assert.match(dashboardSource, /flex size-11 items-center justify-center rounded-md border/)
  assert.match(dashboardSource, /data-testid="rename-current-gallery"/)
  assert.match(dashboardSource, /mt-3 min-h-9 rounded px-1 text-\[11px\] font-medium/)
  assert.match(dashboardSource, /flex min-h-11 w-full items-center gap-2 rounded bg-\[#d8a84f\]/)
  assert.match(dashboardSource, /isMobileNavigationOpen \? "block" : "hidden"/)
  assert.match(dashboardSource, /setIsMobileNavigationOpen\(false\)/)
  assert.doesNotMatch(dashboardSource, /<button className="rounded-md border border-white\/15 p-2 text-white\/80 lg:hidden">\s*<Search/)
})

test("subscriber portfolio controls reflow without widening the mobile dashboard", () => {
  const dashboardSource = readWebsiteBuilderImplementation()

  assert.match(dashboardSource, /flex h-11 w-full min-w-0 items-center gap-3 rounded-md border/)
  assert.match(dashboardSource, /min-w-0 flex-1 accent-\[#d8a84f\] sm:w-40 sm:flex-none/)
  assert.match(dashboardSource, /w-12 shrink-0 text-right text-xs/)
})

test("subscribers receive a login-scoped welcome video until they dismiss future reminders", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const dashboardPageSource = readFileSync(join(process.cwd(), "src/app/dashboard/page.tsx"), "utf8")
  const onboardingSource = readFileSync(join(process.cwd(), "src/lib/subscriber-onboarding.ts"), "utf8")
  const welcomeRouteSource = readFileSync(join(process.cwd(), "src/app/api/account/welcome-tour/route.ts"), "utf8")
  const welcomeMigrationSource = readFileSync(join(process.cwd(), "prisma/migrations/20261111103000_welcome_video_prompt/migration.sql"), "utf8")
  const schemaSource = readFileSync(join(process.cwd(), "prisma/schema.prisma"), "utf8")

  assert.match(schemaSource, /welcomeTourPending\s+Boolean\s+@default\(false\)/)
  assert.match(onboardingSource, /welcomeTourPending: true/)
  assert.match(dashboardPageSource, /isSubscriberWelcomeTourPending/)
  assert.match(dashboardPageSource, /loginSessionId=\{session\?\.user\?\.loginSessionId/)
  assert.match(dashboardPageSource, /initialWelcomeTourPending=\{welcomeTourPending \|\| \(process\.env\.NODE_ENV !== "production"/)
  assert.match(welcomeRouteSource, /data: \{ welcomeTourPending: false \}/)
  assert.match(welcomeMigrationSource, /SET "welcomeTourPending" = true/)
  assert.match(dashboardSource, /Welcome to PhotoView\.io/)
  assert.match(dashboardSource, /photoview-welcome-video:\$\{loginSessionId\}/)
  assert.match(dashboardSource, /photoview-welcome-full-application-tour\.mp4/)
  assert.match(dashboardSource, /Continue to PhotoView/)
  assert.match(dashboardSource, /Dismiss future reminders/)
  assert.match(dashboardSource, /Welcome Video/)
})

test("library exposes permanent single, bulk, and portfolio deletion controls", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const portfolioDeleteRoute = readFileSync(join(process.cwd(), "src/app/api/portfolio/galleries/[galleryId]/route.ts"), "utf8")

  assert.match(dashboardSource, /void deleteLibraryPhotos\(selectedLibraryItems\)/)
  assert.match(dashboardSource, /void deleteLibraryPhotos\(\[activeLibraryItem\]\)/)
  assert.match(dashboardSource, /onClick=\{openPortfolioDeleteConfirmation\}/)
  assert.match(dashboardSource, /onSubmit=\{deleteConfirmedPortfolio\}/)
  assert.match(dashboardSource, /Type DELETE to confirm/)
  assert.match(dashboardSource, /portfolioDeleteConfirmation !== "DELETE"/)
  assert.doesNotMatch(dashboardSource, /disabled=\{portfolioDeleteStatus === "deleting" \|\| galleries\.length <= 1\}/)
  assert.match(dashboardSource, /This is your only portfolio\./)
  assert.match(portfolioDeleteRoute, /await tx\.gallery\.delete/)
  assert.match(portfolioDeleteRoute, /name: "My First Portfolio"/)
  assert.match(portfolioDeleteRoute, /replacement,/)
  assert.match(portfolioDeleteRoute, /processStorageDeletionJobs/)
})

test("marketing highlights Hero video and no longer links to a private-photo demo", () => {
  const homeSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")
  const heroSource = readFileSync(join(process.cwd(), "src/components/site/home-hero.tsx"), "utf8")
  const headerSource = readFileSync(join(process.cwd(), "src/components/site/site-header.tsx"), "utf8")
  const footerSource = readFileSync(join(process.cwd(), "src/components/site/site-footer.tsx"), "utf8")

  assert.match(homeSource, /website header can use a photograph or an uploaded looping MP4 video/)
  assert.match(homeSource, /one uploaded MP4 Hero video/)
  assert.doesNotMatch(heroSource, /href="\/demo"/)
  assert.doesNotMatch(headerSource, /\["Demo", "\/demo"\]/)
  assert.match(headerSource, /\/brand\/photoview-logo-horizontal-transparent-small\.webp/)
  assert.match(footerSource, /\/brand\/photoview-logo-horizontal-transparent-small\.webp/)
  assert.doesNotMatch(headerSource, /<Camera/)
  assert.doesNotMatch(footerSource, /<Camera/)
})

test("public homepage sharing uses a dedicated PhotoView.io image instead of subscriber photography", () => {
  const layoutSource = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8")
  const openGraphSource = readFileSync(join(process.cwd(), "src/app/opengraph-image.tsx"), "utf8")

  assert.match(layoutSource, /url: "\/opengraph-image"/)
  assert.match(layoutSource, /card: "summary_large_image"/)
  assert.match(openGraphSource, /width: 1200/)
  assert.match(openGraphSource, /height: 630/)
  assert.match(openGraphSource, /Your photographs\. Your portfolio\. One connected place\./)
  assert.doesNotMatch(openGraphSource, /migratedGalleries|subscriber|gallery\.cover|\/api\/media/)
})

test("hero headline sizing stays proportional across builder and preview", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const headlineControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-headline-controls.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.equal(normalizeWebsiteHeroHeadlineSize(undefined), 100)
  assert.equal(normalizeWebsiteHeroHeadlineSize(5), 20)
  assert.equal(normalizeWebsiteHeroHeadlineSize(25), 25)
  assert.equal(normalizeWebsiteHeroHeadlineSize(55), 55)
  assert.equal(normalizeWebsiteHeroHeadlineSize(155), 140)
  assert.equal(normalizeWebsiteHeroScrollSpeed(25), 50)
  assert.equal(normalizeWebsiteHeroScrollSpeed(250), 200)
  assert.equal(normalizeWebsiteHeroScrollSlowdown(-10), 0)
  assert.equal(normalizeWebsiteHeroScrollSlowdown(120), 100)
  assert.equal(getWebsiteHeroScrollDuration(100), 18)
  assert.equal(getWebsiteHeroScrollDuration(200), 9)
  assert.deepEqual(getWebsiteHeroHeadlineStyle(100), {
    "--website-hero-headline-scale": 1,
    fontSize: "clamp(2.250rem, 5.500cqw, 4.500rem)",
  })
  assert.match(headlineControlsSource, /aria-label="Hero headline size"/)
  assert.match(headlineControlsSource, /min=\{MIN_WEBSITE_HERO_HEADLINE_SIZE\}/)
  assert.match(headlineControlsSource, /Move left to shrink the headline or right to enlarge it\./)
  assert.match(headlineControlsSource, /const heroHeadlineSize = Number\(event\.currentTarget\.value\)\s*onSetHeroHeadlineSize/)
  assert.match(dashboardSource, /getWebsiteHeroHeadlineStyle\(websiteSettings\.heroHeadlineSize\)/)
  assert.match(previewSource, /getWebsiteHeroHeadlineStyle\(settings\.heroHeadlineSize\)/)
  assert.match(dashboardSource, /containerType: "inline-size"/)
  assert.match(previewSource, /containerType: "inline-size"/)
})

test("Hero video is direct-uploaded, server-verified, paused in builder, and rendered in visitor preview", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const heroControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-hero-controls.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const routeSource = readFileSync(join(process.cwd(), "src/app/api/website/hero-video/route.ts"), "utf8")
  const storageSource = readFileSync(join(process.cwd(), "src/lib/photo-storage.ts"), "utf8")

  assert.match(heroControlsSource, /Upload Hero video/)
  assert.match(dashboardSource, /HERO_VIDEO_MAX_BYTES = 200 \* 1024 \* 1024/)
  assert.match(dashboardSource, /HERO_VIDEO_MAX_SECONDS = 90/)
  assert.match(dashboardSource, /fetch\(initialized\.uploadUrl/)
  assert.match(dashboardSource, /Hero video paused while editing/)
  assert.doesNotMatch(dashboardSource, /autoPlay/)
  assert.match(previewSource, /settings\.heroImageMode === "video"/)
  assert.match(previewSource, /autoPlay[\s\S]*loop[\s\S]*muted[\s\S]*playsInline/)
  assert.doesNotMatch(previewSource, /poster=\{normalizedHeroCoverSources\[0\]\}/)
  assert.match(previewSource, /absolute inset-0 size-full bg-transparent object-contain/)
  assert.match(previewSource, /absolute inset-0 size-full bg-transparent object-cover/)
  assert.match(previewSource, /failedHeroVideoUrl !== settings\.heroVideoUrl/)
  assert.match(previewSource, /onError=\{\(\) => setFailedHeroVideoUrl\(settings\.heroVideoUrl\)\}/)
  assert.match(routeSource, /const HERO_VIDEO_MAX_BYTES = 200 \* 1024 \*\* 2/)
  assert.match(routeSource, /const HERO_VIDEO_MAX_SECONDS = 90/)
  assert.match(routeSource, /readMp4Duration/)
  assert.match(routeSource, /assetPurpose: "website"/)
  assert.match(storageSource, /createDirectPhotoUpload/)
  assert.match(storageSource, /HeadObjectCommand/)
})

test("About video is independently uploaded, protected, and rendered with visitor controls", () => {
  const aboutControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-about-controls.tsx"), "utf8")
  const dashboardSource = readWebsiteBuilderImplementation()
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const routeSource = readFileSync(join(process.cwd(), "src/app/api/website/hero-video/route.ts"), "utf8")
  const tutorialSource = readFileSync(join(process.cwd(), "src/data/product-tutorials.ts"), "utf8")

  assert.match(dashboardSource, /aboutVideoUrl: string/)
  assert.match(aboutControlsSource, /About photo or video/)
  assert.match(aboutControlsSource, /void onUploadVideo\(file\)/)
  assert.match(dashboardSource, /onUploadVideo=\{uploadWebsiteAboutVideo\}/)
  assert.match(dashboardSource, /placement: "about"/)
  assert.match(dashboardSource, /About video paused while editing/)
  assert.match(aboutControlsSource, /Remove video/)
  assert.match(routeSource, /website\/about-video/)
  assert.match(routeSource, /aboutVideo: true/)
  assert.match(routeSource, /asRecord\(photo\.metadata\)\[video\.metadataKey\]/)
  assert.match(previewSource, /showAboutVideo/)
  assert.match(previewSource, /aria-label="About the photographer video"/)
  assert.match(previewSource, /controls[\s\S]*poster=\{settings\.aboutImageUrl \|\| undefined\}[\s\S]*preload="metadata"/)
  assert.match(previewSource, /setFailedAboutVideoUrl\(settings\.aboutVideoUrl\)/)
  assert.match(helpSource, /About video accepts MP4 or MOV up to 200 MB and 90 seconds/)
  assert.match(tutorialSource, /visitor playback controls/)
})

test("website help and tooltips describe the unified builder interface", () => {
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.match(helpSource, /Site templates appear in a horizontal filmstrip above the workspace/)
  assert.match(helpSource, /left Build your site menu starts with Website identity and Template controls/)
  assert.match(helpSource, /upload an optional PNG, JPG, WebP, or AVIF logo/)
  assert.match(helpSource, /Use Save changes after editing text, design, or page order/)
  assert.doesNotMatch(helpSource, /Build, Design, and Site tools|Open Design|Open Site|Open Build|left Build menu/)
  assert.doesNotMatch(helpSource, /Save draft/)
  assert.doesNotMatch(previewSource, /Start Over|resetWebsiteDraft/)
  assert.match(previewSource, /You can keep editing and publish again at any time/)
  assert.doesNotMatch(previewSource, /select the Design tab/)
  assert.match(getWebsiteEditHint("Featured work", "section").description, /Build your site menu/)
})

test("trip entries can link directly to a selected subscriber portfolio", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const tripControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-trip-controls.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.match(dashboardSource, /<WebsiteTripControls/)
  assert.match(tripControlsSource, /Portfolio for this trip/)
  assert.match(tripControlsSource, /Trip \$\{tripIndex \+ 1\} associated portfolio/)
  assert.match(tripControlsSource, /gallery\.privacy === "Public"/)
  assert.match(tripControlsSource, /const moveTrip = \(tripIndex: number, offset: -1 \| 1\)/)
  assert.match(tripControlsSource, /Move trip \$\{tripIndex \+ 1\} up/)
  assert.match(tripControlsSource, /Move trip \$\{tripIndex \+ 1\} down/)
  assert.match(previewSource, /gallery\.id === trip\.galleryId/)
  assert.match(previewSource, /publicGalleryPath\(linkedGallery\.id, linkedGallery\.workspaceSlug\)/)
  assert.match(helpSource, /select the exact portfolio the trip button should open/)
})

test("published blog links keep private-link portfolios protected and usable on mobile", () => {
  const publicationSource = readFileSync(join(process.cwd(), "src/lib/website-publication.ts"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const persistenceSource = readFileSync(join(process.cwd(), "src/lib/portfolio-persistence.ts"), "utf8")

  assert.match(publicationSource, /privacy: \{ in: \["UNLISTED", "PASSWORD"\] \}/)
  assert.match(publicationSource, /workspaceId: workspace\.id/)
  assert.match(publicationSource, /secureSharePath\(createSecureShareToken\(/)
  assert.match(publicationSource, /enabledPages\.blog !== true && visiblePages\.blog !== true/)
  assert.match(previewSource, /settings\.tripSecureShareUrls\[trip\.id\]/)
  assert.match(previewSource, /entry\[1\]\.startsWith\("\/s\/"\)/)
  assert.match(persistenceSource, /blobUrl: deliveryUrl,\s+deliveryUrl,\s+displayUrl: deliveryUrl,/)
})

test("website builder keeps Trips and Contact forms in focused editor components", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const contactControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-contact-controls.tsx"), "utf8")
  const tripControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-trip-controls.tsx"), "utf8")

  assert.match(dashboardSource, /<WebsiteTripControls[\s\S]*?tripEntries=\{websiteSettings\.tripEntries\}/)
  assert.match(dashboardSource, /<WebsiteContactControls[\s\S]*?contactEmail=\{websiteSettings\.contactEmail\}/)
  assert.match(tripControlsSource, /Trip entries/)
  assert.match(tripControlsSource, /onChange\(tripEntries\.map/)
  assert.match(contactControlsSource, /Form delivery email/)
  assert.match(contactControlsSource, /data-website-editor-field="content"/)
})

test("website builder delegates canvas, editor, and UI state to focused modules", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const canvasSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")
  const editorSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-section-editor.tsx"), "utf8")
  const stateSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/use-website-builder-state.ts"), "utf8")
  const modelSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-builder-model.ts"), "utf8")

  assert.match(dashboardSource, /<WebsiteLiveCanvas/)
  assert.match(dashboardSource, /<WebsiteSectionEditor/)
  assert.match(dashboardSource, /useWebsiteBuilderState\(\(\) => createDefaultWebsiteSettings/)
  assert.doesNotMatch(dashboardSource, /data-testid="website-live-canvas-header"/)
  assert.doesNotMatch(dashboardSource, /<WebsiteSectionEditorShell/)
  assert.match(canvasSource, /data-testid="website-live-canvas-header"/)
  assert.match(canvasSource, /data-website-section="home:hero"/)
  assert.match(editorSource, /return createPortal\(/)
  assert.match(editorSource, /<WebsiteHeroControls/)
  assert.match(stateSource, /const \[websiteSettings, setWebsiteSettings\] = useState\(createInitialSettings\)/)
  assert.match(stateSource, /const websitePreviewScrollRef = useRef<HTMLDivElement>\(null\)/)
  assert.match(modelSource, /export type WebsiteBuilderSettings =/)
})

test("website design controls render only through the active Template controls component", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const templateControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-controls.tsx"), "utf8")

  assert.match(dashboardSource, /<WebsiteTemplateControls/)
  assert.doesNotMatch(dashboardSource, /<details className="hidden">[\s\S]*?Site design/)
  assert.doesNotMatch(dashboardSource, /websiteFontOptions|websiteFrameOptions|websiteShapeOptions/)
  assert.match(templateControlsSource, /\{ label: "Background", key: "siteBackgroundColor"/)
  assert.match(templateControlsSource, /\{ label: "Text", key: "siteTextColor"/)
  assert.match(templateControlsSource, /\{ label: "Accent", key: "siteAccentColor"/)
  assert.match(templateControlsSource, /aria-label=\{`\$\{color\.label\} color`\}/)
  assert.match(templateControlsSource, /Image frame/)
  assert.match(templateControlsSource, /Image shape/)
})

test("published website subdomains accept safe workspace slugs and reject platform hosts", () => {
  assert.equal(getPublicSiteSubdomain("mitch-russo.photoview.io"), "mitch-russo")
  assert.equal(getPublicSiteSubdomain("MITCH-RUSSO.PHOTOVIEW.IO:443"), "mitch-russo")
  assert.equal(getPublicSiteSubdomain("photoview.io"), "")
  assert.equal(getPublicSiteSubdomain("www.photoview.io"), "")
  assert.equal(getPublicSiteSubdomain("nested.mitch-russo.photoview.io"), "")
  assert.equal(getPublicSiteSubdomain("mitch-russo.example.com"), "")
  assert.equal(getPublicSiteHost("Mitch-Russo"), "mitch-russo.photoview.io")
  assert.equal(getPublicSiteUrl("mitch-russo"), "https://mitch-russo.photoview.io")
})

test("custom website domains normalize safely and exclude platform or development hosts", () => {
  assert.equal(normalizeCustomDomain("Example.COM"), "example.com")
  assert.equal(normalizeCustomDomain("https://www.example.com"), "www.example.com")
  assert.equal(normalizeCustomDomain("example.com/portfolio"), "")
  assert.equal(normalizeCustomDomain("example.com:8443"), "")
  assert.equal(normalizeCustomDomain("photoview.io"), "")
  assert.equal(normalizeCustomDomain("client.photoview.io"), "")
  assert.equal(normalizeCustomDomain("photo-portfolio.vercel.app"), "")
  assert.equal(normalizeCustomDomain("localhost"), "")
  assert.equal(normalizeCustomDomain("127.0.0.1"), "")
  assert.equal(getCustomSiteHost("WWW.Example.com:443"), "www.example.com")
  assert.equal(customDomainUrl("www.example.com"), "https://www.example.com")
  assert.equal(getCustomDomainCompanion("example.com", "example.com"), "www.example.com")
  assert.equal(getCustomDomainCompanion("www.example.com", "example.com"), "example.com")
  assert.equal(getCustomDomainCompanion("portfolio.example.com", "example.com"), "")
  assert.deepEqual(getCustomDomainLookupCandidates("example.com"), ["example.com", "www.example.com"])
  assert.deepEqual(getCustomDomainLookupCandidates("www.example.com"), ["www.example.com", "example.com"])
})

test("published websites render saved settings on the first server and client pass", () => {
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const publicationSource = readFileSync(join(process.cwd(), "src/lib/website-publication.ts"), "utf8")
  const persistenceSource = readFileSync(join(process.cwd(), "src/lib/portfolio-persistence.ts"), "utf8")

  assert.match(previewSource, /return mode === "published"\s+\? mergeWebsitePreviewSettings\(defaults, \(initialSettings \?\? \{\}\)/)
  assert.match(previewSource, /const \[hasDraft, setHasDraft\] = useState\(mode === "published"\)/)
  assert.match(publicationSource, /getPublicWorkspacePortfolioGalleries/)
  assert.doesNotMatch(publicationSource, /getWorkspacePortfolioGalleries/)
  assert.match(persistenceSource, /privacy: \{[\s\S]*?in: \["PUBLIC"\]/)
  assert.match(persistenceSource, /blobUrl: deliveryUrl/)
  assert.match(persistenceSource, /downloadUrl: `\$\{deliveryUrl\}\$\{deliveryUrl\.includes\("\?"\) \? "&" : "\?"\}variant=download`/)
})

test("subscribers can save a public website address without changing their workspace slug", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const addressDialogSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-address-dialog.tsx"), "utf8")
  const addressRouteSource = readFileSync(join(process.cwd(), "src/app/api/website/address/route.ts"), "utf8")
  const publicationSource = readFileSync(join(process.cwd(), "src/lib/website-publication.ts"), "utf8")

  assert.match(dashboardSource, /<WebsiteAddressDialog/)
  assert.match(dashboardSource, /onSave=\{saveWebsiteAddress\}/)
  assert.match(addressDialogSource, /event\.target\.value\.toLowerCase\(\)\.replace\(\/\[\^a-z0-9-\]\/g, ""\)/)
  assert.doesNotMatch(addressDialogSource, /readOnly\s+value=/)
  assert.match(addressDialogSource, /aria-modal="true"/)
  assert.match(addressDialogSource, /Save address/)
  assert.match(addressRouteSource, /websiteSubdomain: subdomain/)
  assert.match(addressRouteSource, /already in use/)
  assert.match(publicationSource, /websiteSubdomain: publicSiteSlug/)
})

test("website address dialog traps focus and restores it when closed", () => {
  const addressDialogSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-address-dialog.tsx"), "utf8")

  assert.match(addressDialogSource, /requestAnimationFrame\(\(\) => inputRef\.current\?\.focus\(\)\)/)
  assert.match(addressDialogSource, /event\.key === "Escape"/)
  assert.match(addressDialogSource, /event\.key !== "Tab"/)
  assert.match(addressDialogSource, /previouslyFocused\?\.focus\(\)/)
  assert.match(addressDialogSource, /aria-describedby="website-address-description"/)
  assert.match(addressDialogSource, /aria-errormessage=\{addressError \? "website-address-error" : undefined\}/)
  assert.match(addressDialogSource, /className=\{`flex size-11/)
  assert.match(addressDialogSource, /className="h-11 rounded-md bg/)
})

test("website builder and published templates keep mobile controls comfortably tappable", () => {
  const cssSource = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8")
  const toolbarSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-builder-toolbar.tsx"), "utf8")
  const homeMenuSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-home-block-menu.tsx"), "utf8")
  const pagesMenuSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-additional-pages-menu.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.match(cssSource, /@media \(max-width: 767px\)[\s\S]*?\[data-inspired-template\] button,[\s\S]*?\[data-story-template\] button[\s\S]*?min-height: 44px;[\s\S]*?min-width: 44px;/)
  assert.match(toolbarSource, /className=\{`flex size-11 items-center justify-center rounded/)
  assert.match(homeMenuSource, /className="flex h-11 items-center justify-center/)
  assert.match(pagesMenuSource, /className="flex h-11 shrink-0 items-center/)
  assert.match(previewSource, /inline-flex min-h-11 items-center hover:underline sm:min-h-0/)
})

test("TinyEmail contacts are assigned to the PhotoView.io audience that triggers their sequence", async () => {
  const originalFetch = globalThis.fetch
  const previousApiKey = process.env.TINYEMAIL_API_KEY
  const previousApiBaseUrl = process.env.TINYEMAIL_API_BASE_URL
  const requests: Array<{ body?: string; method: string; url: string }> = []

  process.env.TINYEMAIL_API_KEY = "tinyemail-test-key"
  process.env.TINYEMAIL_API_BASE_URL = "https://tinyemail.example/v1"
  globalThis.fetch = async (input, init) => {
    const url = String(input)
    const method = init?.method ?? "GET"
    requests.push({ body: typeof init?.body === "string" ? init.body : undefined, method, url })

    if (url.endsWith("/account/customer/test%40example.com")) return new Response(null, { status: 404 })
    if (url.endsWith("/account/customer")) return Response.json({ ok: true })
    if (url.endsWith("/audiences")) {
      return Response.json({ contacts: [{ id: "trial-audience", name: autoresponderAudiences.trial }] })
    }
    if (url.endsWith("/audiences/trial-audience")) return new Response(null, { status: 204 })
    return new Response(null, { status: 500 })
  }

  try {
    assert.equal(await notifyAutoresponder({
      addTags: ["photoviewpro:trial"],
      email: "test@example.com",
      event: "trial_started",
      firstName: "Test",
      lastName: "Photographer",
      list: autoresponderAudiences.trial,
    }), "sent")

    const assignment = requests.find((request) => request.url.endsWith("/audiences/trial-audience"))
    assert.ok(assignment)
    assert.equal(assignment.method, "PUT")
    assert.deepEqual(JSON.parse(assignment.body ?? "{}"), {
      assignMembers: [{
        email: "test@example.com",
        firstName: "Test",
        lastName: "Photographer",
        source: "PhotoView.io",
        tags: ["photoviewpro:trial"],
      }],
      unAssignMembers: [],
    })
  } finally {
    globalThis.fetch = originalFetch
    if (previousApiKey === undefined) delete process.env.TINYEMAIL_API_KEY
    else process.env.TINYEMAIL_API_KEY = previousApiKey
    if (previousApiBaseUrl === undefined) delete process.env.TINYEMAIL_API_BASE_URL
    else process.env.TINYEMAIL_API_BASE_URL = previousApiBaseUrl
  }
})

test("feature academy schedules 15 unique tutorials without an existing-customer email burst", () => {
  const lifecycleSource = readFileSync(join(process.cwd(), "src/lib/lifecycle-email.ts"), "utf8")

  assert.equal(featureAcademySequence.length, 15)
  assert.equal(new Set(featureAcademySequence.map((item) => item.key)).size, 15)
  assert.deepEqual(featureAcademySequence.map((item) => item.customerDay), [
    14, 18, 22, 26, 30, 34, 38, 42, 46, 50, 54, 58, 62, 66, 70,
  ])
  assert.deepEqual(featureAcademySequence.map((item) => item.rolloutDay), [
    1, 5, 9, 13, 17, 21, 25, 29, 33, 37, 41, 45, 49, 53, 57,
  ])
  assert.match(lifecycleSource, /Your ten-part PhotoView Website Builder course/)
  assert.match(lifecycleSource, /Open the tutorial course/)
  assert.match(lifecycleSource, /\/tutorials/)
})

test("trial day 6 links directly to the homepage cover settings", () => {
  const lifecycleSource = readFileSync(join(process.cwd(), "src/lib/lifecycle-email.ts"), "utf8")

  assert.match(lifecycleSource, /input\.key === "trial_day_6_homepage"/)
  assert.match(lifecycleSource, /\/dashboard\?panel=settings&settings=design/)
  assert.match(lifecycleSource, /Open homepage cover settings/)
})

test("lifecycle automation skips reserved development and test email domains", () => {
  assert.equal(isDeliverableAutomationEmail("dev@example.com"), false)
  assert.equal(isDeliverableAutomationEmail("qa@sub.example.org"), false)
  assert.equal(isDeliverableAutomationEmail("tester@product.test"), false)
  assert.equal(isDeliverableAutomationEmail("owner@localhost"), false)
  assert.equal(isDeliverableAutomationEmail("subscriber@yahoo.com"), true)
})

test("public account capture rejects reserved email domains without blocking real inboxes", () => {
  assert.equal(isReservedEmailAddress("test@example.com"), true)
  assert.equal(isReservedEmailAddress("qa@sub.example.net"), true)
  assert.equal(isReservedEmailAddress("tester@product.test"), true)
  assert.equal(isReservedEmailAddress("subscriber@yahoo.com"), false)
})

test("static public portfolio covers bypass database-only media routes", () => {
  const staticGallery = {
    cover: "https://images.example/cover.jpg",
    id: "legacy-gallery",
    photos: [],
  }

  assert.equal(getPublicGalleryCoverUrl(staticGallery), staticGallery.cover)
  assert.equal(normalizeAiHelpAnswer("Open **My Website** and choose `Build`."), "Open My Website and choose Build.")
})

test("Ask AI normalizes every answer into simple numbered steps", () => {
  assert.equal(
    normalizeAiHelpStepAnswer("Answer\n\n- Open **My Website**.\n- Choose `Template controls`.\n- Select None."),
    "1. Open My Website.\n2. Choose Template controls.\n3. Select None.",
  )
})

test("Ask AI how-to answers use short numbered steps for the exact control", () => {
  const questions = [
    "How do I get rid of the frame around the hero image?",
    "How do I remove the frame from the hero image?",
    "Where can I turn off the border on my hero?",
  ]
  const topic = findCanonicalAiHelpTopic(questions[0])

  for (const question of questions) {
    assert.equal(findCanonicalAiHelpTopic(question)?.title, "Website image frames", question)
  }
  assert.equal(
    formatConciseAiHelpTopicAnswer(topic!),
    [
      "1. Open My Website → Template controls.",
      "2. Under Image frame, choose None.",
      "3. Select Save changes.",
    ].join("\n"),
  )
})

test("Ask AI routes portfolio questions to granular verified instructions", () => {
  const questions = [
    ["How do I order my portfolio photos by date?", "Photo order"],
    ["How do I undo the AI portfolio description?", "AI curation help"],
    ["Can I customize the portfolio view to match my homepage?", "Customizing a portfolio view"],
    ["Why is the Home button missing from portfolio navigation?", "Portfolio Home navigation"],
  ] as const

  for (const [question, expectedTopic] of questions) {
    assert.equal(findCanonicalAiHelpTopic(question)?.title, expectedTopic, question)
  }

  const photoOrder = findCanonicalAiHelpTopic(questions[0][0])
  assert.match(formatAiHelpTopicAnswer(photoOrder!), /does not currently provide an automatic Sort by date control/)
})

test("AI portfolio descriptions are editable, persistent, and reversible", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const publicGallerySource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")
  const aiHelpRouteSource = readFileSync(join(process.cwd(), "src/app/api/ai/help/route.ts"), "utf8")

  assert.match(dashboardSource, /Portfolio description/)
  assert.match(dashboardSource, /Undo AI description/)
  assert.match(dashboardSource, /previousDescription: activeGallery\.description/)
  assert.match(dashboardSource, /persistActiveGalleryField\(\{ description: aiAssistantSuggestion\.intro \}\)/)
  assert.match(dashboardSource, /Edit description/)
  assert.match(publicGallerySource, /<House className="size-4" \/>[\s\S]*Home/)
  assert.match(aiHelpRouteSource, /ask one short clarifying question instead of guessing/)
  assert.match(aiHelpRouteSource, /Which PhotoView page are you on/)
})

test("portfolio actions separate reversible portfolio visibility from photo hiding", () => {
  const source = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")

  assert.match(source, /Hide photo/)
  assert.match(source, /Hide portfolio/)
  assert.match(source, /Show portfolio/)
  assert.match(source, /persistActiveGalleryField\(\{ privacy: "Private link" \}\)/)
  assert.match(source, /persistActiveGalleryField\(\{ privacy: "Public" \}\)/)
  assert.match(source, /This portfolio is already hidden by its protected access setting/)
  assert.match(source, /aria-describedby="portfolio-visibility-tooltip"/)
  assert.match(source, /group-hover\/portfolio-visibility-tip:block/)
  assert.match(source, /group-focus-within\/portfolio-visibility-tip:block/)
  assert.match(source, /Add this portfolio to your published gallery\. You can hide it again later without deleting it\./)
})

test("website previews exclude portfolios hidden from public visitors", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.equal(isPublicPortfolioGallery({ privacy: "Public" }), true)
  assert.equal(isPublicPortfolioGallery({ privacy: "Private link" }), false)
  assert.equal(isPublicPortfolioGallery({ privacy: "Password" }), false)
  assert.equal(isPublicPortfolioGallery({ privacy: "Client portal" }), false)
  assert.match(dashboardSource, /const websitePublicGalleries = galleries\.filter\(isPublicPortfolioGallery\)/)
  assert.match(dashboardSource, /galleries=\{websitePublicGalleries\}/)
  assert.match(previewSource, /galleriesPayload\.galleries\.filter\(isPublicPortfolioGallery\)/)
})

test("database connections preserve strict TLS semantics without warning noise", () => {
  const prismaConfigSource = readFileSync(join(process.cwd(), "prisma.config.ts"), "utf8")

  assert.equal(
    normalizeDatabaseConnectionString("postgres://example.test/db?sslmode=require"),
    "postgres://example.test/db?sslmode=verify-full",
  )
  assert.equal(
    normalizeDatabaseConnectionString("postgres://example.test/db?pool=true&sslmode=prefer"),
    "postgres://example.test/db?pool=true&sslmode=verify-full",
  )
  assert.equal(
    normalizeDatabaseConnectionString("postgres://example.test/db?sslmode=disable"),
    "postgres://example.test/db?sslmode=disable",
  )
  assert.match(prismaConfigSource, /DATABASE_URL_UNPOOLED/)
  assert.match(prismaConfigSource, /POSTGRES_URL_NON_POOLING/)
  assert.ok(prismaConfigSource.indexOf("DATABASE_URL_UNPOOLED") < prismaConfigSource.indexOf('process.env["DATABASE_URL"]'))
})

test("operational health rules preserve retries without duplicate alerts", () => {
  const now = new Date("2026-07-14T20:30:00.000Z")

  assert.equal(criticalAlertCooldownElapsed(null, now), true)
  assert.equal(criticalAlertCooldownElapsed(new Date("2026-07-14T20:01:00.000Z"), now), false)
  assert.equal(criticalAlertCooldownElapsed(new Date("2026-07-14T20:00:00.000Z"), now), true)
  assert.equal(stripeWebhookStaleBefore(now).toISOString(), "2026-07-14T20:25:00.000Z")
  assert.equal(usageAlertWasDelivered({ autoresponderStatus: "failed", emailStatus: "failed" }), false)
  assert.equal(usageAlertWasDelivered({ autoresponderStatus: "sent", emailStatus: "failed" }), true)
  assert.equal(usageAlertWasDelivered({ autoresponderStatus: "failed", emailStatus: "sent" }), true)
})

test("public gallery routes are workspace scoped and preserve legacy links", () => {
  assert.equal(publicGalleryPath("travel", "mitch-russo"), "/g/mitch-russo/travel")
  assert.equal(publicGalleryPhotoPath("travel", "mountain landscape", "mitch-russo"), "/g/mitch-russo/travel?photo=mountain%20landscape")
  assert.equal(publicGalleryPhotoPath("travel", "  ", "mitch-russo"), "/g/mitch-russo/travel")
  assert.equal(embedGalleryPath("travel", "mitch-russo"), "/embed/mitch-russo/travel")
  assert.equal(galleryAccessPath("travel", "mitch-russo"), "/api/gallery-access/mitch-russo/travel")
  assert.equal(publicGalleryPath("travel"), "/g/travel")
  assert.notEqual(publicGalleryPath("travel", "photographer-a"), publicGalleryPath("travel", "photographer-b"))
  assert.equal(publicGalleryPath("My Trip", "Jane Doe"), "/g/Jane%20Doe/My%20Trip")
})

test("featured work links open the selected photograph in the public portfolio viewer", () => {
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const galleryViewSource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")

  assert.match(previewSource, /publicGalleryPhotoPath\(primaryWorkGallery\.id, photo\.id, primaryWorkGallery\.workspaceSlug\)/)
  assert.match(previewSource, /href=\{primaryWorkPhotoHref\(photo\)\}/)
  assert.equal(requestedPublicGalleryPhotoId("?photo=mountain%20landscape"), "mountain landscape")
  assert.equal(requestedPublicGalleryPhotoId("?mode=viewer&photo=mountain+landscape&share=1"), "mountain landscape")
  assert.equal(requestedPublicGalleryPhotoId("?photo=%E0%A4%A"), "")
  assert.match(galleryViewSource, /requestedPublicGalleryPhotoId\(window\.location\.search\)/)
  assert.match(galleryViewSource, /setActivePhotoIndex\(visibleCoverPhoto\?\.id === requestedPhotoId \? -1 : requestedPhotoIndex\)/)
  assert.match(galleryViewSource, /setPortfolioViewMode\("viewer"\)/)
})

test("public gallery navigation returns to a real portfolio grid and accepts website addresses", () => {
  const publicGalleryPageSource = readFileSync(
    join(process.cwd(), "src/app/g/[...galleryPath]/page.tsx"),
    "utf8",
  )
  const secureSharePageSource = readFileSync(
    join(process.cwd(), "src/app/s/[token]/page.tsx"),
    "utf8",
  )
  const persistenceSource = readFileSync(join(process.cwd(), "src/lib/portfolio-persistence.ts"), "utf8")
  const workspacePortfolioPageSource = readFileSync(
    join(process.cwd(), "src/app/portfolio/[workspaceSlug]/page.tsx"),
    "utf8",
  )

  assert.match(publicGalleryPageSource, /galleryGridHref=\{mobileReturnPath \?\? publicPortfolioPath\(gallery\.workspaceSlug, gallery\.galleryName\)\}/)
  assert.match(publicGalleryPageSource, /galleryGridLabel=\{mobileReturnPath \? "All portfolios" : "Gallery grid"\}/)
  assert.match(publicGalleryPageSource, /gallery\.websiteSubdomain \? getPublishedWebsite\(gallery\.websiteSubdomain\) : Promise\.resolve\(null\)/)
  assert.match(publicGalleryPageSource, /const websiteHomeHref = gallery\.workspaceSlug && publishedWebsite/)
  assert.doesNotMatch(publicGalleryPageSource, /getPublicSiteUrl/)
  const publicGalleryViewSource = readFileSync(
    join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"),
    "utf8",
  )
  assert.match(publicGalleryViewSource, /\{websiteHomeHref && \(/)
  assert.match(publicGalleryViewSource, /href=\{websiteHomeHref\}/)
  assert.doesNotMatch(publicGalleryViewSource, /websiteHomeHref \|\|/)
  assert.match(secureSharePageSource, /galleryGridHref=\{galleryGridHref\}/)
  assert.match(secureSharePageSource, /type: "workspace"/)
  assert.match(secureSharePageSource, /getPublishedWebsite\(share\.gallery\.websiteSubdomain\)/)
  assert.match(secureSharePageSource, /getPublicWebsiteHomeHref\(/)
  assert.match(secureSharePageSource, /websiteHomeHref=\{websiteHomeHref\}/)
  assert.match(publicGalleryViewSource, /aria-label="Gallery actions"/)
  assert.match(publicGalleryViewSource, /flex w-full min-w-0 flex-nowrap gap-2 overflow-x-auto/)
  assert.match(publicGalleryViewSource, /h-11 shrink-0 items-center/)
  assert.match(persistenceSource, /\{ websiteSubdomain: workspaceSlug \}/)
  assert.match(persistenceSource, /workspaceSlug: workspace\.slug/)
  assert.match(persistenceSource, /websiteSubdomain: workspace\.websiteSubdomain/)
  assert.match(workspacePortfolioPageSource, /getPublicWorkspacePortfolioProfile\(workspaceSlug\)/)
  assert.match(workspacePortfolioPageSource, /getPublishedWebsite\(profile\.websiteSubdomain \?\? profile\.workspaceSlug\)/)
  assert.match(workspacePortfolioPageSource, /getPublicWebsiteHomeHref\(/)
  assert.match(workspacePortfolioPageSource, /href=\{websiteHomeHref\}/)
  assert.match(workspacePortfolioPageSource, />\s*Home\s*</)
})

test("the built-in public portfolio demo links to working demo gallery routes", () => {
  const portfolioPageSource = readFileSync(join(process.cwd(), "src/app/portfolio/page.tsx"), "utf8")
  const portfolioGridSource = readFileSync(
    join(process.cwd(), "src/components/portfolio/public-portfolio-grid.tsx"),
    "utf8",
  )
  const demoGalleryPageSource = readFileSync(
    join(process.cwd(), "src/app/demo/[galleryId]/page.tsx"),
    "utf8",
  )

  assert.match(portfolioPageSource, /<PublicPortfolioGrid demoMode/)
  assert.match(portfolioGridSource, /\? `\/demo\/\$\{encodeURIComponent\(gallery\.id\)\}`/)
  assert.match(portfolioGridSource, /returnTo=\$\{encodeURIComponent\(returnHref\)\}/)
  assert.match(portfolioGridSource, /loading=\{index === 0 \? "eager" : "lazy"\}/)
  assert.match(demoGalleryPageSource, /findDemoGallery/)
  assert.match(demoGalleryPageSource, /<PublicGalleryView demoMode/)
  assert.match(demoGalleryPageSource, /galleryGridHref="\/portfolio"/)
})

test("portfolio assistant requests recover from slow external AI responses", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const routeSource = readFileSync(join(process.cwd(), "src/app/api/ai/portfolio/route.ts"), "utf8")

  assert.match(dashboardSource, /window\.setTimeout\(\(\) => controller\.abort\(\), 20_000\)/)
  assert.match(dashboardSource, /The portfolio assistant took too long to respond\. Please try again\./)
  assert.match(routeSource, /new OpenAI\(\{ apiKey, maxRetries: 0, timeout: 15_000 \}\)/)
  assert.match(routeSource, /mode: "local"/)
})

test("portfolio assistant uses structured output and does not leave fallback incidents open", () => {
  const routeSource = readFileSync(join(process.cwd(), "src/app/api/ai/portfolio/route.ts"), "utf8")

  assert.match(routeSource, /responses\.parse\(/)
  assert.match(routeSource, /zodTextFormat\(portfolioAiSuggestionSchema, "portfolio_suggestion"\)/)
  assert.match(routeSource, /max_output_tokens: 6000/)
  assert.doesNotMatch(routeSource, /JSON\.parse\(text\)/)
  assert.match(routeSource, /resolveOperationalEventByFingerprint\("ai:portfolio-assistant"\)/)
})

test("daily operations email summarizes plans, media, and storage without listing every subscriber", () => {
  const reportSource = readFileSync(join(process.cwd(), "src/lib/daily-operations-report.ts"), "utf8")

  assert.match(reportSource, /\["Plan", "Live", "In trial", "Unsubscribed", "Attention", "Total"\]/)
  assert.match(reportSource, /\["Media", "Uploaded in 24 hours", "Stored items", "Storage used"\]/)
  assert.match(reportSource, /_sum: \{ bytes: true, displayBytes: true, thumbnailBytes: true \}/)
  assert.match(reportSource, /mediaType\(row\.kind\)/)
  assert.doesNotMatch(reportSource, /const subscribersTable = table/)
  assert.doesNotMatch(reportSource, /SubscriberReportRow/)
  assert.doesNotMatch(reportSource, /TrialReportRow/)
  assert.doesNotMatch(reportSource, /SUBSCRIBERS\\n\$\{subscriberText\}/)
})

test("operational email health explains send failures that cause degradation", () => {
  const monitoringSource = readFileSync(join(process.cwd(), "src/lib/operational-monitoring.ts"), "utf8")

  assert.match(monitoringSource, /failedEmails24Hours = failedAutomationEmails \+ failedSupportEmails \+ failedTransactionalEmails/)
  assert.match(monitoringSource, /\$\{failedEmails24Hours\} send failures in 24 hours/)
})

test("subscriber AI routes use a supported OpenAI fallback model", () => {
  const routePaths = [
    "src/app/api/ai/help/route.ts",
    "src/app/api/ai/portfolio/route.ts",
    "src/app/api/ai/walkthrough/route.ts",
  ]

  for (const routePath of routePaths) {
    const source = readFileSync(join(process.cwd(), routePath), "utf8")
    assert.match(source, /gpt-4\.1-mini/)
    assert.doesNotMatch(source, /gpt-4\.1-nano/)
  }

  const helpSource = readFileSync(join(process.cwd(), "src/app/api/ai/help/route.ts"), "utf8")
  const walkthroughSource = readFileSync(join(process.cwd(), "src/app/api/ai/walkthrough/route.ts"), "utf8")
  assert.match(helpSource, /resolveOperationalEventByFingerprint\("ai:subscriber-help"\)/)
  assert.match(walkthroughSource, /resolveOperationalEventByFingerprint\("ai:merlin-walkthrough"\)/)
})

test("portfolio share and embed routes remain workspace scoped with explicit selections", () => {
  const dashboardSource = readWebsiteBuilderImplementation()

  assert.equal(publicPortfolioPath("photographer-a"), "/portfolio/photographer-a")
  assert.equal(publicPortfolioPath("photographer-a", "Fine Art"), "/portfolio/photographer-a?gallery=Fine%20Art")
  assert.equal(embedPortfolioPath("photographer-a"), "/embed/photographer-a")
  assert.equal(
    embedPortfolioPath("photographer-a", { galleryIds: ["portraits", "travel", "portraits"] }),
    "/embed/photographer-a?galleries=portraits%2Ctravel",
  )
  assert.equal(embedPhotoKey("travel", "photo-1"), "travel::photo-1")
  assert.deepEqual(parseEmbedPhotoKey("travel::photo-1"), { galleryId: "travel", photoId: "photo-1" })
  assert.equal(parseEmbedPhotoKey("not-a-photo-key"), null)
  assert.equal(
    embedPortfolioPath("photographer-a", { photoKeys: ["travel::photo-1"] }),
    "/embed/photographer-a?photos=travel%3A%3Aphoto-1",
  )
  assert.notEqual(embedPortfolioPath("photographer-a"), embedPortfolioPath("photographer-b"))
  assert.match(dashboardSource, /aria-label="Saved embed profiles"/)
  assert.match(dashboardSource, /New embed/)
  assert.match(dashboardSource, /Each tab remembers its own selection and code/)
})

test("saved embed profiles retain independent selections and invalid data falls back safely", () => {
  const profiles = [
    {
      galleryIds: ["travel"],
      id: "travel-page",
      name: "Travel page",
      photoKeys: [],
      scope: "one" as const,
      singleGalleryId: "travel",
    },
    {
      galleryIds: ["portraits", "events"],
      id: "homepage-grid",
      name: "Homepage grid",
      photoKeys: [],
      scope: "multiple" as const,
      singleGalleryId: "",
    },
  ]
  const merged = mergeSiteSettings({ embedProfiles: profiles })

  assert.deepEqual(merged.embedProfiles, profiles)
  assert.deepEqual(mergeSiteSettings({ embedProfiles: [] }).embedProfiles, defaultSiteSettings.embedProfiles)
})

test("Smart Folders route multiple desktop export folders into portfolios that can feed independent embeds", () => {
  const profiles = [
    {
      clientName: "",
      galleryName: "Wildlife",
      id: "wildlife-route",
      name: "Wildlife website",
      recursive: false,
      watchFolder: "$HOME/Pictures/PhotoView-Wildlife",
    },
    {
      clientName: "Architecture client",
      galleryName: "Architecture",
      id: "architecture-route",
      name: "Architecture website",
      recursive: true,
      watchFolder: "$HOME/Pictures/PhotoView-Architecture",
    },
  ]
  const merged = mergeSiteSettings({
    desktopUploader: {
      ...defaultSiteSettings.desktopUploader,
      enabled: true,
      profiles,
    },
  })
  const legacy = mergeSiteSettings({
    desktopUploader: {
      clientName: "Legacy client",
      enabled: true,
      galleryName: "Legacy portfolio",
      recursive: true,
      watchFolder: "$HOME/Pictures/Legacy",
    } as typeof defaultSiteSettings.desktopUploader,
  })
  const dashboardSource = readWebsiteBuilderImplementation()
  const uploaderSource = readFileSync(join(process.cwd(), "scripts/photoviewpro-desktop-uploader.mjs"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const articleSource = readFileSync(join(process.cwd(), "src/data/articles.ts"), "utf8")

  assert.deepEqual(merged.desktopUploader.profiles, profiles)
  assert.equal(legacy.desktopUploader.profiles[0].galleryName, "Legacy portfolio")
  assert.equal(legacy.desktopUploader.profiles[0].watchFolder, "$HOME/Pictures/Legacy")
  assert.match(dashboardSource, /aria-label="Saved Smart Folder routes"/)
  assert.match(dashboardSource, /Add up to 12 routes/)
  assert.match(dashboardSource, /`--routes \$\{encodedSmartFolderRoutes\}`/)
  assert.match(uploaderSource, /function resolveRoutes\(parsedOptions\)/)
  assert.match(uploaderSource, /Each Smart Folder route must use a different local folder/)
  assert.match(uploaderSource, /for \(const route of routes\)/)
  assert.match(helpSource, /Topaz Photo, Topaz Gigapixel/)
  assert.match(helpSource, /different embeds on different websites/)
  assert.match(articleSource, /smart-folders-automatically-update-photo-portfolio-embeds/)
  assert.match(articleSource, /One copied watcher command contains all saved routes/)
  assert.match(articleSource, /one-photo-dashboard-multiple-websites-shopify-embeds/)
})

test("mobile companion routes remain workspace scoped and preserve explicit selections", () => {
  const dashboardSource = readWebsiteBuilderImplementation()

  assert.equal(mobilePortfolioPath("photographer-a"), "/mobile/photographer-a")
  assert.equal(
    mobilePortfolioPath("photographer-a", ["portraits", "travel"]),
    "/mobile/photographer-a?galleries=portraits%2Ctravel",
  )
  assert.equal(mobilePortfolioPath("photographer-a", []), "/mobile/photographer-a?galleries=")
  assert.notEqual(mobilePortfolioPath("photographer-a"), mobilePortfolioPath("photographer-b"))
  assert.equal(mobilePortfolioPath("", ["travel"]), "/portfolio?mobile=1")
  assert.match(dashboardSource, /mobileEligibleGalleries = galleries\.filter\(\(gallery\) => gallery\.privacy === "Public"\)/)
  assert.match(dashboardSource, /mobileExcludedGalleries = galleries\.filter\(\(gallery\) => gallery\.privacy !== "Public"\)/)
  assert.match(dashboardSource, /mobilePreviewGallery = mobileEligibleGalleries\.find/)
  assert.match(dashboardSource, /Not available for this public link/)
  assert.match(dashboardSource, /Change portfolio privacy to Public to include/)
  assert.match(dashboardSource, /backgroundImage: mobilePreviewGallery \? `url\(\$\{mobilePreviewGallery\.cover\}\)` : undefined/)
  assert.match(dashboardSource, /Publish at least one portfolio before creating a mobile companion link/)
  assert.match(dashboardSource, /disabled=\{selectedMobileGalleryIds\.length === 0\}/)
  assert.match(dashboardSource, /aria-label=\{mobileLinkCopyStatus === "copied" \? "Mobile companion link copied" : "Copy mobile companion link"\}/)
  assert.match(dashboardSource, /mobileLinkCopyStatus === "copied" \? "Copied"/)
})

test("portfolio visitor details persist immediately when a field loses focus", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const persistenceSource = readFileSync(join(process.cwd(), "src/lib/portfolio-persistence.ts"), "utf8")

  assert.match(dashboardSource, /checked=\{activeGallery\.infoPaneDefaultOpen \?\? false\}/)
  assert.match(dashboardSource, /updateActiveGallery\(\{ infoPaneDefaultOpen: event\.target\.checked \}\)/)
  assert.match(dashboardSource, /onBlur=\{\(event\) => persistActiveGalleryField\(\{ infoLocation: event\.currentTarget\.value \}\)\}/)
  assert.match(dashboardSource, /onBlur=\{\(event\) => persistActiveGalleryField\(\{ infoDate: event\.currentTarget\.value \}\)\}/)
  assert.match(dashboardSource, /onBlur=\{\(event\) => persistActiveGalleryField\(\{ infoTime: event\.currentTarget\.value \}\)\}/)
  assert.match(dashboardSource, /onBlur=\{\(event\) => persistActiveGalleryField\(\{ infoNotes: event\.currentTarget\.value \}\)\}/)
  assert.match(dashboardSource, /void syncPortfolioGalleriesNow\(nextGalleries\)/)
  assert.match(persistenceSource, /infoPaneDefaultOpen: gallery\.infoPaneDefaultOpen \?\? false/)
  assert.match(persistenceSource, /typeof settings\.infoPaneDefaultOpen === "boolean" \? settings\.infoPaneDefaultOpen : false/)
})

test("bounded concurrency preserves result order and limits active work", async () => {
  let active = 0
  let peak = 0
  const results = await mapWithConcurrency([1, 2, 3, 4, 5], 2, async (value) => {
    active += 1
    peak = Math.max(peak, active)
    await new Promise((resolve) => setTimeout(resolve, 2))
    active -= 1
    return value * 2
  })

  assert.deepEqual(results, [2, 4, 6, 8, 10])
  assert.equal(peak, 2)
})

test("external URL validation rejects private and reserved network ranges", () => {
  assert.equal(isPrivateOrReservedAddress("127.0.0.1"), true)
  assert.equal(isPrivateOrReservedAddress("100.64.0.1"), true)
  assert.equal(isPrivateOrReservedAddress("169.254.169.254"), true)
  assert.equal(isPrivateOrReservedAddress("198.18.0.1"), true)
  assert.equal(isPrivateOrReservedAddress("203.0.113.10"), true)
  assert.equal(isPrivateOrReservedAddress("::ffff:127.0.0.1"), true)
  assert.equal(isPrivateOrReservedAddress("2001:db8::1"), true)
  assert.equal(isPrivateOrReservedAddress("8.8.8.8"), false)
  assert.equal(isPrivateOrReservedAddress("2606:4700:4700::1111"), false)
})

test("external image validation rejects private hosts without fetching remote content", async () => {
  const result = await validatePublicImageUrl("https://images.example/product.jpg", {
    resolveAddresses: async () => ["127.0.0.1"],
  })

  assert.equal(result, "")
})

test("external image validation accepts a public image URL without server-side retrieval", async () => {
  const result = await validatePublicImageUrl("https://images.example/product.jpg", {
    resolveAddresses: async () => ["8.8.8.8"],
  })

  assert.equal(result, "https://images.example/product.jpg")
})

test("B&H product pages receive a validated CDN image fallback", () => {
  assert.equal(
    getRetailerProductImageFallback(
      "bh",
      "https://www.bhphotovideo.com/c/product/1765622-REG/nikon_z8_mirrorless_camera.html",
    ),
    "https://static.bhphoto.com/images/images500x500/nikon_z8_mirrorless_camera_1765622.jpg",
  )
  assert.equal(
    getRetailerProductImageFallback("amazon", "https://www.amazon.com/dp/example"),
    "",
  )
  assert.equal(
    getRetailerProductImageFallback("bh", "https://example.com/c/product/1765622-REG/nikon_z8_mirrorless_camera.html"),
    "",
  )
})

test("affiliate tracking is applied only to Amazon product links", () => {
  assert.equal(
    withRetailerAffiliateTracking("https://www.amazon.com/dp/B0C123?ref_=example", "amazon", "photo-view-20"),
    "https://www.amazon.com/dp/B0C123?ref_=example&tag=photo-view-20",
  )
  assert.equal(
    withRetailerAffiliateTracking("https://www.amazon.com/dp/B0C123?tag=old-tag", "amazon", "new-tag"),
    "https://www.amazon.com/dp/B0C123?tag=new-tag",
  )
  assert.equal(
    withRetailerAffiliateTracking("https://www.bhphotovideo.com/c/product/1765622-REG/example.html", "bh", "not-used"),
    "https://www.bhphotovideo.com/c/product/1765622-REG/example.html",
  )
  assert.equal(
    withRetailerAffiliateTracking("https://www.amazon.com/dp/B0C123", "amazon", "  "),
    "https://www.amazon.com/dp/B0C123",
  )
  assert.equal(withRetailerAffiliateTracking("not a URL", "amazon", "photo-view-20"), "not a URL")
})

test("gear search ignores trailing list punctuation and builds tracked Amazon searches", () => {
  assert.equal(normalizeGearSearchEntry("  Sony A7R V camera body,  "), "Sony A7R V camera body")
  assert.equal(normalizeGearSearchEntry("Sony 16-35mm f/4 zoom."), "Sony 16-35mm f/4 zoom")
  assert.equal(normalizeGearSearchEntry("Sony FE 24-105mm f/4 zoom"), "Sony FE 24-105mm f/4 zoom")

  const searchUrl = new URL(getAmazonGearSearchUrl("Sony A7R V camera body,", "photo-view-20"))
  assert.equal(searchUrl.origin + searchUrl.pathname, "https://www.amazon.com/s")
  assert.equal(searchUrl.searchParams.get("k"), "Sony A7R V camera body")
  assert.equal(searchUrl.searchParams.get("tag"), "photo-view-20")
})

test("Amazon short links use resolved product metadata instead of the short code", () => {
  const resolvedUrl = "https://www.amazon.com/Sony-Full-Frame-Mirrorless-Interchangeable-Camera/dp/B0BKLQFFSF?tag=mitchellrusso-20"
  assert.equal(getAmazonAsin(resolvedUrl), "B0BKLQFFSF")
  assert.equal(getAmazonAsin("https://amzn.to/4b5CMTH"), "")
  assert.equal(
    getAmazonProductNameFromMetadata(
      "4b5CMTH",
      "Amazon.com : Sony Alpha 7R V Full-Frame Mirrorless Interchangeable Lens Camera Body : Electronics",
      resolvedUrl,
    ),
    "Sony Alpha 7R V Full-Frame Mirrorless Interchangeable Lens Camera Body",
  )
  assert.equal(
    getAmazonProductNameFromMetadata("", "", resolvedUrl),
    "Sony Full Frame Mirrorless Interchangeable Camera",
  )
})

test("Amazon Creators API product data keeps official images and product pages", () => {
  assert.deepEqual(getAmazonCreatorsProductData({
    asin: "B0EXAMPLE",
    detailPageURL: "https://www.amazon.com/dp/B0EXAMPLE?tag=photo-view-20",
    images: {
      primary: {
        large: { url: "https://m.media-amazon.com/images/I/official.jpg" },
      },
    },
    itemInfo: {
      features: { displayValues: ["Full-frame mirrorless camera", "High-resolution sensor"] },
      title: { displayValue: "Sony Alpha camera" },
    },
  }), {
    asin: "B0EXAMPLE",
    description: "Full-frame mirrorless camera High-resolution sensor",
    imageUrl: "https://m.media-amazon.com/images/I/official.jpg",
    name: "Sony Alpha camera",
    url: "https://www.amazon.com/dp/B0EXAMPLE?tag=photo-view-20",
  })
})

test("Amazon Creators API falls back from invalid configured versions", () => {
  assert.equal(normalizeAmazonCreatorsCredentialVersion("3.2"), "3.2")
  assert.equal(normalizeAmazonCreatorsCredentialVersion(" 3.1 "), "3.1")
  assert.equal(normalizeAmazonCreatorsCredentialVersion("invalid"), "3.1")
  assert.equal(normalizeAmazonCreatorsCredentialVersion(undefined), "3.1")
})

test("Amazon gear images are kept only when the retailer CDN returns an image", async () => {
  const validUrl = "https://m.media-amazon.com/images/I/valid-product.jpg"
  const missingUrl = "https://m.media-amazon.com/images/I/made-up-product.jpg"
  const fetchImage = async (input: string) => new Response(input === validUrl ? "image" : "missing", {
    headers: { "Content-Type": input === validUrl ? "image/jpeg" : "text/plain" },
    status: input === validUrl ? 200 : 404,
  })
  const resolveAddresses = async () => ["54.239.28.85"]

  assert.equal(await validateGearProductImageUrl(validUrl, "amazon", fetchImage, resolveAddresses), validUrl)
  assert.equal(await validateGearProductImageUrl(missingUrl, "amazon", fetchImage, resolveAddresses), "")
  assert.equal(await validateGearProductImageUrl("https://untrusted.example/product.jpg", "amazon", fetchImage, resolveAddresses), "")
})

test("public gallery route segments accept only legacy or workspace-scoped shapes", () => {
  assert.deepEqual(resolvePublicGallerySegments(["travel"]), {
    gallerySlug: "travel",
    workspaceSlug: undefined,
  })
  assert.deepEqual(resolvePublicGallerySegments(["mitch-russo", "travel"]), {
    gallerySlug: "travel",
    workspaceSlug: "mitch-russo",
  })
  assert.equal(resolvePublicGallerySegments([]), null)
  assert.equal(resolvePublicGallerySegments(["one", "two", "three"]), null)
})

test("admin access allows one primary SuperAdmin identity and limited Support identities", () => {
  const previousAdminEmails = process.env.ADMIN_EMAILS
  const previousPrimarySuperAdminEmail = process.env.PRIMARY_SUPERADMIN_EMAIL
  process.env.ADMIN_EMAILS = "owner@example.com"
  process.env.PRIMARY_SUPERADMIN_EMAIL = "owner@example.com"

  try {
    assert.equal(isAdminIdentity({ email: "owner@example.com", role: "user", systemRole: "USER" }), false)
    assert.equal(isAdminIdentity({ email: "legacy@example.com", role: "admin", systemRole: "USER" }), false)
    assert.equal(isAdminIdentity({ email: "support@example.com", systemRole: "SUPPORT" }), true)
    assert.equal(isAdminIdentity({ email: "owner@example.com", systemRole: "SUPERADMIN" }), true)
    assert.equal(isAdminIdentity({ email: "dev@example.com", systemRole: "SUPERADMIN" }), false)
  } finally {
    if (previousAdminEmails === undefined) delete process.env.ADMIN_EMAILS
    else process.env.ADMIN_EMAILS = previousAdminEmails
    if (previousPrimarySuperAdminEmail === undefined) delete process.env.PRIMARY_SUPERADMIN_EMAIL
    else process.env.PRIMARY_SUPERADMIN_EMAIL = previousPrimarySuperAdminEmail
  }
})

test("Stripe cutover validation checks plan prices and required webhook events", () => {
  const expected = {
    amount: 399,
    cycle: "monthly",
    envNames: ["STRIPE_PRICE_STARTER_MONTHLY"],
    interval: "month",
    plan: "Starter",
  }
  const validPrice = {
    active: true,
    currency: "usd",
    livemode: true,
    product: { active: true },
    recurring: { interval: "month", interval_count: 1 },
    type: "recurring",
    unit_amount: 399,
  }

  assert.deepEqual(validatePrice(validPrice, expected, "live"), [])
  assert.match(validatePrice({ ...validPrice, unit_amount: 499 }, expected, "live").join(" "), /expected 399/)
  assert.deepEqual(missingWebhookEvents(["*"]), [])
  assert.deepEqual(missingWebhookEvents(["checkout.session.completed"]), [
    "checkout.session.async_payment_succeeded",
    "checkout.session.async_payment_failed",
    "customer.subscription.created",
    "customer.subscription.deleted",
    "customer.subscription.updated",
    "invoice.payment_failed",
    "invoice.payment_succeeded",
  ])
})

test("Stripe lifecycle events can recover a subscription after credentials or customer ids change", () => {
  const fulfillmentSource = readFileSync(join(process.cwd(), "src/lib/stripe-webhook-fulfillment.ts"), "utf8")

  assert.match(fulfillmentSource, /const email = asString\(metadata\.email\)\?\.toLowerCase\(\) \?\? null/)
  assert.match(fulfillmentSource, /findSubscriptionTarget\(\{ customerId, email, subscriptionId \}\)/)
  assert.match(fulfillmentSource, /const email = getCustomerEmail\(invoice\)/)
  assert.match(fulfillmentSource, /subscription && !subscription\.lifetimeAccess/)
  assert.match(fulfillmentSource, /select: \{ id: true, lifetimeAccess: true \}/)
})

test("Stripe webhook signatures reject tampering and replay attempts", () => {
  const now = Date.UTC(2026, 6, 13, 12, 0, 0)
  const timestamp = Math.floor(now / 1000)
  const payload = JSON.stringify({ id: "evt_test", type: "customer.subscription.updated" })
  const secret = "whsec_test_secret"
  const signature = createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`)
    .digest("hex")
  const staleTimestamp = timestamp - 301
  const staleSignature = createHmac("sha256", secret)
    .update(`${staleTimestamp}.${payload}`)
    .digest("hex")
  const validHeader = `t=${timestamp},v1=invalid-rotated-signature,v1=${signature}`

  assert.equal(verifyStripeWebhookSignature({ now, payload, secret, signatureHeader: validHeader }), true)
  assert.equal(verifyStripeWebhookSignature({ now, payload: `${payload} `, secret, signatureHeader: validHeader }), false)
  assert.equal(verifyStripeWebhookSignature({ now, payload, secret: "wrong-secret", signatureHeader: validHeader }), false)
  assert.equal(verifyStripeWebhookSignature({
    now,
    payload,
    secret,
    signatureHeader: `t=${staleTimestamp},v1=${staleSignature}`,
  }), false)
  assert.equal(verifyStripeWebhookSignature({ now, payload, secret, signatureHeader: "malformed" }), false)
})

test("Stripe cancellation scheduling recognizes period-end and explicit cancellation dates", () => {
  assert.equal(isStripeSubscriptionCancellationScheduled({ cancel_at_period_end: true }), true)
  assert.equal(isStripeSubscriptionCancellationScheduled({ cancel_at: 1_783_978_462 }), true)
  assert.equal(isStripeSubscriptionCancellationScheduled({ cancel_at: null, cancel_at_period_end: false }), false)
  assert.equal(isStripeSubscriptionCancellationScheduled({ cancel_at: 0 }), false)
})

test("subscriber lifecycle verification events never trigger customer messaging", () => {
  assert.equal(isSubscriberLifecycleVerificationObject({
    customer_email: "qa-lifecycle+owner-123@example.com",
  }), true)
  assert.equal(isSubscriberLifecycleVerificationObject({
    metadata: { source: "subscriber_lifecycle_verifier" },
  }), true)
  assert.equal(isSubscriberLifecycleVerificationObject({
    parent: { subscription_details: { metadata: { qaRunId: "123" } } },
  }), true)
  assert.equal(isSubscriberLifecycleVerificationObject({
    customer_email: "real-photographer@example.com",
    metadata: { source: "registration" },
  }), false)
})

test("subscriber onboarding progress reflects real completion signals", () => {
  const progress = calculateSubscriberOnboardingProgress({
    hasCover: true,
    hasPhotos: true,
    hasPortfolio: true,
    hasPreviewed: false,
    hasShared: false,
    hasVisibility: true,
  })

  assert.equal(progress.completedSteps, 4)
  assert.equal(progress.percent, 67)
  assert.equal(progress.totalSteps, 6)
  assert.deepEqual(
    [...previewedWorkspaceIds([
      { metadata: { workspaceId: "workspace-a" } },
      { metadata: { workspaceId: "workspace-a" } },
      { metadata: { another: "value" } },
      { metadata: null },
    ])],
    ["workspace-a"],
  )
})

test("photo storage defaults to Cloudflare R2 unless legacy Vercel Blob is explicitly selected", () => {
  withPhotoStorageProvider(undefined, () => {
    assert.equal(getPhotoStorageProvider(), "r2")
  })

  withPhotoStorageProvider("r2", () => {
    assert.equal(getPhotoStorageProvider(), "r2")
  })

  withPhotoStorageProvider(" vercel-blob ", () => {
    assert.equal(getPhotoStorageProvider(), "vercel-blob")
  })
})

test("R2 references are opaque and delivery URLs are short lived", async () => {
  const envNames = [
    "CLOUDFLARE_R2_ACCESS_KEY_ID",
    "CLOUDFLARE_R2_ACCOUNT_ID",
    "CLOUDFLARE_R2_BUCKET",
    "CLOUDFLARE_R2_ENDPOINT",
    "CLOUDFLARE_R2_PUBLIC_BASE_URL",
    "CLOUDFLARE_R2_SECRET_ACCESS_KEY",
  ] as const
  const previous = Object.fromEntries(envNames.map((name) => [name, process.env[name]]))

  process.env.CLOUDFLARE_R2_ACCESS_KEY_ID = "test-access-key"
  process.env.CLOUDFLARE_R2_ACCOUNT_ID = "test-account"
  process.env.CLOUDFLARE_R2_BUCKET = "private-media"
  process.env.CLOUDFLARE_R2_ENDPOINT = "https://test-account.r2.cloudflarestorage.com"
  process.env.CLOUDFLARE_R2_PUBLIC_BASE_URL = "https://legacy-media.example.com"
  process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY = "test-secret-key"

  try {
    const reference = createR2ObjectReference("private-media", "workspace/My Photo.jpg")
    assert.equal(reference, "r2://private-media/workspace/My%20Photo.jpg")
    assert.deepEqual(resolveR2ObjectReference(reference), {
      bucket: "private-media",
      pathname: "workspace/My Photo.jpg",
    })
    assert.deepEqual(resolveR2ObjectReference("https://legacy-media.example.com/workspace/My%20Photo.jpg"), {
      bucket: "private-media",
      pathname: "workspace/My Photo.jpg",
    })

    const deliveryUrl = new URL(await getPhotoDeliveryUrl(reference, { expiresIn: 60 }))
    assert.equal(deliveryUrl.protocol, "https:")
    assert.equal(deliveryUrl.searchParams.get("X-Amz-Expires"), "60")
    assert.equal(deliveryUrl.href.includes("test-secret-key"), false)
  } finally {
    for (const name of envNames) {
      if (previous[name] === undefined) delete process.env[name]
      else process.env[name] = previous[name]
    }
  }
})

test("storage cleanup deduplicates managed objects and ignores external source URLs", () => {
  assert.deepEqual(
    uniqueManagedPhotoReferences([
      "r2://private-media/workspace/original.jpg",
      "r2://private-media/workspace/original.jpg",
      "r2://private-media/workspace/display.jpg",
      "https://example.com/source.jpg",
      null,
      undefined,
      "",
    ]),
    [
      "r2://private-media/workspace/original.jpg",
      "r2://private-media/workspace/display.jpg",
    ],
  )
})

test("storage reconciliation counts originals and generated variants", () => {
  assert.equal(
    sumStoredPhotoBytes({
      bytes: BigInt(12_000_000),
      displayBytes: BigInt(2_000_000),
      thumbnailBytes: BigInt(200_000),
    }),
    BigInt(14_200_000),
  )
})

test("portfolio cover sync resolves stable public photo ids to database records", () => {
  const photos = [
    { id: "db-photo-1", metadata: { externalId: "public-photo-1" } },
    { id: "db-photo-2", metadata: null },
  ]

  assert.equal(findStoredCoverPhotoId(photos, "public-photo-1"), "db-photo-1")
  assert.equal(findStoredCoverPhotoId(photos, "db-photo-2"), "db-photo-2")
  assert.equal(findStoredCoverPhotoId(photos, "missing-photo"), null)
  assert.equal(findStoredCoverPhotoId(photos, null), null)
})

test("legacy portfolio cover URLs resolve back to their stored photographs", () => {
  const photos = [
    {
      displayUrl: "https://media.example.com/display/cover.webp?legacy=1",
      id: "db-cover-photo",
      metadata: { externalId: "public-cover-photo" },
      originalUrl: "https://media.example.com/original/cover.jpg",
      sourceUrl: null,
      thumbnailUrl: "https://media.example.com/thumbnail/cover.webp",
    },
  ]

  assert.equal(
    findStoredCoverPhotoIdByUrl(photos, "https://media.example.com/display/cover.webp"),
    "db-cover-photo",
  )
  assert.equal(
    findStoredCoverPhotoIdByUrl(
      photos,
      "r2://private-media/legacy/gallery/coverImageUrl-public-cover-photo-cover.webp",
    ),
    "db-cover-photo",
  )
  assert.equal(findStoredCoverPhotoIdByUrl(photos, "https://media.example.com/other.webp"), null)
})

test("portfolio cover indicators prefer the persisted cover photo id", () => {
  const photo: PortfolioPhoto = {
    blobUrl: "https://media.example.com/original.jpg",
    bytes: 1,
    displayUrl: "https://media.example.com/display.webp",
    downloadUrl: "https://media.example.com/original.jpg",
    fileName: "cover.jpg",
    height: 800,
    id: "saved-cover-photo",
    kind: "Image",
    sourceUrl: "https://media.example.com/original.jpg",
    title: "Cover photograph",
    width: 1200,
  }

  assert.equal(
    photoMatchesCover(photo, "/api/media/gallery/gallery-id/cover", "saved-cover-photo"),
    true,
  )
  assert.equal(
    photoMatchesCover(photo, "/api/media/gallery/gallery-id/cover", "different-photo"),
    false,
  )
})

test("public portfolio sequences omit hidden photos and do not duplicate the cover", () => {
  const photo = (id: string, hidden = false): PortfolioPhoto => ({
    blobUrl: `https://media.example.com/${id}.jpg`,
    bytes: 1,
    displayUrl: `https://media.example.com/${id}.webp`,
    downloadUrl: `https://media.example.com/${id}.jpg`,
    fileName: `${id}.jpg`,
    height: 800,
    hidden,
    id,
    kind: "Image",
    sourceUrl: `https://media.example.com/${id}.jpg`,
    title: id,
    width: 1200,
  })
  const cover = photo("cover")
  const visible = photo("visible")
  const hidden = photo("hidden", true)
  const video: PortfolioPhoto = {
    ...photo("clip"),
    displayUrl: "https://media.example.com/clip.mp4",
    fileName: "clip.mov",
    kind: "Video",
    thumbnailUrl: "https://media.example.com/clip-poster.jpg",
  }

  assert.deepEqual(
    uniqueGalleryPhotos([cover, visible, hidden, video], cover.displayUrl ?? cover.blobUrl).map((item) => item.id),
    ["visible", "clip"],
  )
  assert.deepEqual(
    uniqueGalleryPhotos([cover, visible], "https://media.example.com/opaque-cover-route", "cover").map((item) => item.id),
    ["visible"],
  )
  assert.equal(isVideoAsset(video), true)
  assert.equal(isRenderableAsset(video), true)
  assert.equal(isRenderableImage(video), false)
})

test("single-image editing resolves the stored cover photo without duplicating it in the public sequence", () => {
  const photo = (id: string, hidden = false): PortfolioPhoto => ({
    blobUrl: `https://media.example.com/${id}.jpg`,
    bytes: 1,
    caption: id === "cover" ? "Cover caption" : "",
    displayUrl: `https://media.example.com/${id}.webp`,
    downloadUrl: `https://media.example.com/${id}.jpg`,
    fileName: `${id}.jpg`,
    height: 800,
    hidden,
    id,
    kind: "Image",
    sourceUrl: `https://media.example.com/${id}.jpg`,
    title: id,
    width: 1200,
  })
  const cover = photo("cover")
  const visible = photo("visible")
  const hiddenCover = photo("hidden-cover", true)
  const publicSequence = uniqueGalleryPhotos([cover, visible], cover.displayUrl ?? cover.blobUrl, cover.id)

  assert.deepEqual(publicSequence.map((item) => item.id), ["visible"])
  assert.equal(activeGalleryPhoto([cover, visible], publicSequence, -1, cover.displayUrl ?? cover.blobUrl, cover.id)?.id, "cover")
  assert.equal(activeGalleryPhoto([cover, visible], publicSequence, 0, cover.displayUrl ?? cover.blobUrl, cover.id)?.id, "visible")
  assert.equal(activeGalleryPhoto([hiddenCover, visible], [visible], -1, hiddenCover.displayUrl ?? hiddenCover.blobUrl, hiddenCover.id), undefined)
  assert.equal(activeGalleryPhoto([visible], [visible], -1, "https://media.example.com/synthetic-cover.jpg"), undefined)
})

test("portfolio video upload preserves originals and uses protected direct storage", () => {
  const routeSource = readFileSync(join(process.cwd(), "src/app/api/portfolio/videos/route.ts"), "utf8")
  const storageSource = readFileSync(join(process.cwd(), "src/lib/photo-storage.ts"), "utf8")
  const uploadSource = readFileSync(join(process.cwd(), "src/lib/client-video-upload.ts"), "utf8")
  const publicViewerSource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")

  assert.match(routeSource, /kind: "VIDEO"/)
  assert.match(routeSource, /workspace\.storageUsedBytes \+ BigInt\(incomingBytes\)/)
  assert.match(routeSource, /verifyIsoMedia\(originalReference\)/)
  assert.match(routeSource, /verifyJpeg\(posterReference\)/)
  assert.match(routeSource, /downloadUrl: originalReference/)
  assert.match(routeSource, /VIDEO_UPLOAD_URL_TTL_SECONDS = 60 \* 60/)
  assert.match(routeSource, /expiresIn: VIDEO_UPLOAD_URL_TTL_SECONDS/)
  assert.match(storageSource, /input\.maxExpiresIn \?\? 60 \* 60/)
  assert.match(uploadSource, /prepareHeroVideoForUpload/)
  assert.match(uploadSource, /Uploading original video/)
  assert.match(publicViewerSource, /<video/)
  assert.match(publicViewerSource, /preload="metadata"/)
  assert.doesNotMatch(publicViewerSource, /<video[^>]+autoPlay/)
})

test("the new portfolio dialog remains readable when the dashboard uses dark mode", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const dialogSource = dashboardSource.slice(dashboardSource.indexOf("{showNewGallery && ("), dashboardSource.indexOf("{showNewGallery && (") + 7000)

  assert.match(dialogSource, /bg-white p-5 text-\[#1f2a24\]/)
  assert.match(dialogSource, /bg-white[^"\n]+text-\[#1f2a24\][^"\n]+"\s+name="name"/)
  assert.match(dialogSource, /bg-white[^"\n]+text-\[#1f2a24\][^"\n]+"[\s\S]+?name="galleryName"/)
  assert.match(dialogSource, /bg-white[^"\n]+text-\[#1f2a24\][^"\n]+" name="status"/)
})

test("Design settings use one red Save state and apply Hero dimming to photos and video", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const templatePreviewSource = readFileSync(join(process.cwd(), "src/components/portfolio/template-gallery-preview.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.match(dashboardSource, /hasUnsavedSiteSettingsChanges/)
  assert.match(dashboardSource, /isSaving \? "Saving…" : isSaved \? "Saved" : hasError \? "Try again" : "Save"/)
  assert.match(dashboardSource, /bg-\[#b42318\]/)
  assert.match(dashboardSource, /Dim Hero media/)
  assert.match(dashboardSource, /A video is currently your website Hero/)
  assert.match(dashboardSource, /websiteSettings\.heroOverlayStrength > 0/)
  assert.match(previewSource, /settings\.heroOverlayStrength > 0/)
  assert.match(helpSource, /non-destructive dark overlay to either photographs or video/)
  assert.doesNotMatch(templatePreviewSource, /index % previewImages\.length/)
  assert.doesNotMatch(templatePreviewSource, /grid-cols-3 gap-3 p-3 grayscale/)
  assert.match(templatePreviewSource, /photoPreviewImages\.length > 0 \? photoPreviewImages : \[gallery\.cover\]/)
  assert.match(templatePreviewSource, /No additional photo/)
})

test("the still-image endpoint rejects video so it must use the verified direct video endpoint", () => {
  assert.equal(isAllowedPortfolioImageContentType("image/jpeg"), true)
  assert.equal(isAllowedPortfolioImageContentType("image/avif"), true)
  assert.equal(isAllowedPortfolioImageContentType("video/mp4"), false)
  assert.equal(isAllowedPortfolioImageContentType("video/quicktime"), false)
})

test("public portfolio counts use consistent singular and position labels", () => {
  assert.equal(formatImageCount(1), "1 image")
  assert.equal(formatImageCount(2), "2 images")
  assert.equal(formatGalleryPosition(-1, 1), "Cover image · 1 image total")
  assert.equal(formatGalleryPosition(0, 2), "2 of 2 images")
})

test("website publication honors enabled navigation links even when starter copy remains", () => {
  const incompleteDraft = JSON.stringify({
    contactEmail: "",
    enabledBlocks: { textBlock: true },
    enabledPages: { about: true, articles: true, blog: true, contact: true, gear: true },
    pageCopy: {
      aboutBody: "Write a short photographer bio, artist statement, or welcome note that helps visitors understand the person behind the work.",
      articlesBody: "Create useful articles that help photographers, collectors, friends, or future clients understand the stories, techniques, and places behind the work.",
      blogBody: "Share trips, field notes, image stories, and behind-the-scenes updates from recent photography sessions.",
      contactIntro: "Use this form for print questions, licensing, assignments, or travel and photography conversations.",
      gearBody: "List the cameras, lenses, bags, software, and field tools you recommend. This can later support affiliate links.",
      introBody: "Use this short introduction to tell visitors what kind of work they are about to see and why it matters.",
    },
  })
  assert.deepEqual(getWebsitePublicationIssues(incompleteDraft), [])
  const prepared = prepareWebsiteForPublication(incompleteDraft)
  assert.deepEqual(prepared.adjustments, ["Home introduction", "Contact (add a valid email to show it)"])
  const published = JSON.parse(prepared.body)
  assert.equal(published.enabledBlocks.textBlock, false)
  assert.equal(published.enabledPages.about, true)
  assert.equal(published.enabledPages.articles, true)
  assert.equal(published.enabledPages.blog, true)
  assert.equal(published.enabledPages.gear, true)
  assert.equal(published.enabledPages.contact, false)

  const readyDraft = JSON.stringify({
    enabledBlocks: { textBlock: false },
    enabledPages: { about: false, articles: false, blog: false, contact: false, gear: false },
    pageCopy: {},
  })
  assert.deepEqual(getWebsitePublicationIssues(readyDraft), [])
  assert.deepEqual(prepareWebsiteForPublication(readyDraft).adjustments, [])
})

test("website drafts and published settings never retain Lightroom import secrets", () => {
  const settings = {
    lightroomImport: {
      apiBaseUrl: "https://photoview.io",
      apiKey: "pvp_imp.private-token",
      defaultGalleryName: "Lightroom Portfolio",
      enabled: true,
    },
    siteTitle: "A public photography site",
  }

  const stripped = stripPrivateWebsiteSettings(settings)
  assert.equal((stripped.lightroomImport as Record<string, unknown>).apiKey, "")
  assert.equal((stripped.lightroomImport as Record<string, unknown>).enabled, true)
  assert.equal(stripped.siteTitle, settings.siteTitle)

  const published = JSON.parse(prepareWebsiteForPublication(JSON.stringify(settings)).body)
  assert.equal(published.lightroomImport.apiKey, "")

  const draftRouteSource = readFileSync(join(process.cwd(), "src/app/api/website/draft/route.ts"), "utf8")
  const publicWebsiteSource = readFileSync(join(process.cwd(), "src/lib/website-publication.ts"), "utf8")
  assert.match(draftRouteSource, /stripPrivateWebsiteSettings/)
  assert.match(publicWebsiteSource, /stripPrivateWebsiteSettings/)
})

test("gallery passwords are salted and access cookies reject tampering and expiry", () => {
  const previousSecret = process.env.AUTH_SECRET
  process.env.AUTH_SECRET = "test-secret-with-enough-randomness"
  try {
    const firstHash = hashGalleryPassword("correct horse battery staple")
    const secondHash = hashGalleryPassword("correct horse battery staple")
    assert.notEqual(firstHash, secondHash)
    assert.equal(verifyGalleryPassword("correct horse battery staple", firstHash), true)
    assert.equal(verifyGalleryPassword("wrong", firstHash), false)

    const token = createGalleryAccessToken("gallery-1", 1_000_000)
    assert.equal(verifyGalleryAccessToken(token, "gallery-1", 1_000_001), true)
    assert.equal(verifyGalleryAccessToken(`${token}x`, "gallery-1", 1_000_001), false)
    assert.equal(verifyGalleryAccessToken(token, "gallery-2", 1_000_001), false)
    assert.equal(verifyGalleryAccessToken(token, "gallery-1", 50_000_000), false)

    const groupToken = createPortfolioGroupAccessToken("group-1", 1_000_000)
    assert.equal(verifyPortfolioGroupAccessToken(groupToken, "group-1", 1_000_001), true)
    assert.equal(verifyPortfolioGroupAccessToken(groupToken, "group-2", 1_000_001), false)
  } finally {
    if (previousSecret === undefined) delete process.env.AUTH_SECRET
    else process.env.AUTH_SECRET = previousSecret
  }
})

test("visitor two-factor challenges are resource-bound, signed, and expiring", () => {
  const previousSecret = process.env.AUTH_SECRET
  process.env.AUTH_SECRET = "test-secret-with-enough-randomness"
  try {
    const challenge = createVisitorTwoFactorChallenge("gallery", "group-1", "Visitor@Example.com", 1_000_000)
    assert.match(challenge.code, /^\d{6}$/)
    assert.equal(verifyVisitorTwoFactorChallenge(challenge.challenge, challenge.code, {
      resourceId: "group-1",
      resourceType: "gallery",
    }, 1_000_001), true)
    assert.equal(verifyVisitorTwoFactorChallenge(challenge.challenge, "000000", {
      resourceId: "group-1",
      resourceType: "gallery",
    }, 1_000_001), challenge.code === "000000")
    assert.equal(verifyVisitorTwoFactorChallenge(`${challenge.challenge}x`, challenge.code, {
      resourceId: "group-1",
      resourceType: "gallery",
    }, 1_000_001), false)
    assert.equal(verifyVisitorTwoFactorChallenge(challenge.challenge, challenge.code, {
      resourceId: "portfolio-1",
      resourceType: "portfolio",
    }, 1_000_001), false)
    assert.equal(verifyVisitorTwoFactorChallenge(challenge.challenge, challenge.code, {
      resourceId: "group-1",
      resourceType: "gallery",
    }, 2_000_000), false)
  } finally {
    if (previousSecret === undefined) delete process.env.AUTH_SECRET
    else process.env.AUTH_SECRET = previousSecret
  }
})

test("Gallery and Portfolio protection support independent passwords and optional email 2FA", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const publicViewSource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")
  const mediaSource = readFileSync(join(process.cwd(), "src/app/api/media/[galleryId]/[photoId]/route.ts"), "utf8")
  const accessHandlerSource = readFileSync(join(process.cwd(), "src/lib/visitor-access-handler.ts"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const tourSource = readFileSync(join(process.cwd(), "src/lib/website-walkthroughs.ts"), "utf8")
  const migrationSource = readFileSync(join(process.cwd(), "prisma/migrations/20260728000000_gallery_portfolio_two_factor/migration.sql"), "utf8")

  assert.match(dashboardSource, /Gallery protection:/)
  assert.match(dashboardSource, /Require a Gallery password/)
  assert.match(dashboardSource, /Portfolio password/)
  assert.match(dashboardSource, /Require Gallery email two-factor verification/)
  assert.match(dashboardSource, /Require Portfolio email two-factor verification/)
  assert.match(publicViewSource, /Protected \{activeAccessLevel\}/)
  assert.match(publicViewSource, /one-time verification code/)
  assert.match(accessHandlerSource, /sendVisitorAccessCodeEmail/)
  assert.match(accessHandlerSource, /verifyVisitorTwoFactorChallenge/)
  assert.match(mediaSource, /verifyPortfolioGroupAccessToken/)
  assert.match(mediaSource, /verifyGalleryAccessToken/)
  assert.match(helpSource, /Gallery gate first and the Portfolio gate second/)
  assert.match(tourSource, /Protect Galleries and Portfolios/)
  assert.match(migrationSource, /defaultGalleryPasswordHash/)
  assert.match(migrationSource, /twoFactorEnabled/)
})

test("cancellation survey links are signed and expire", () => {
  const previousSecret = process.env.AUTH_SECRET
  process.env.AUTH_SECRET = "test-secret-with-enough-randomness"
  try {
    const token = createCancellationSurveyToken({ email: "User@Example.com", subscriptionId: "sub_123" })
    assert.deepEqual(verifyCancellationSurveyToken(token)?.email, "user@example.com")
    assert.equal(verifyCancellationSurveyToken(token)?.subscriptionId, "sub_123")
    assert.equal(verifyCancellationSurveyToken(`${token}x`), null)
  } finally {
    if (previousSecret === undefined) delete process.env.AUTH_SECRET
    else process.env.AUTH_SECRET = previousSecret
  }
})

test("desktop and Lightroom import keys are signed and workspace scoped", () => {
  const previousSecret = process.env.AUTH_SECRET
  process.env.AUTH_SECRET = "test-secret-with-enough-randomness"
  try {
    const token = createImportToken("workspace-123")
    const replacement = createImportToken("workspace-123")
    const importTokenSource = readFileSync(join(process.cwd(), "src/lib/import-token.ts"), "utf8")
    assert.equal(verifyImportToken(token)?.workspaceId, "workspace-123")
    assert.notEqual(replacement, token)
    assert.equal(verifyImportToken(`${token}x`), null)
    assert.match(importTokenSource, /importCredential\.upsert/)
    assert.match(importTokenSource, /tokenHash: hashToken\(token\)/)
  } finally {
    if (previousSecret === undefined) delete process.env.AUTH_SECRET
    else process.env.AUTH_SECRET = previousSecret
  }
})

test("portfolio and photo deletes are idempotent for stale dashboard tabs", () => {
  const portfolioDeleteSource = readFileSync(
    join(process.cwd(), "src/app/api/portfolio/galleries/[galleryId]/route.ts"),
    "utf8",
  )
  const photoDeleteSource = readFileSync(
    join(process.cwd(), "src/app/api/portfolio/galleries/[galleryId]/photos/[photoId]/route.ts"),
    "utf8",
  )

  assert.match(portfolioDeleteSource, /if \(!gallery\) return NextResponse\.json\(\{ alreadyDeleted: true, ok: true \}\)/)
  assert.match(photoDeleteSource, /if \(!result\) return NextResponse\.json\(\{ alreadyDeleted: true, ok: true \}\)/)
})

test("stale portfolio sync cannot recreate a server-deleted portfolio", () => {
  const galleryRouteSource = readFileSync(
    join(process.cwd(), "src/app/api/portfolio/galleries/route.ts"),
    "utf8",
  )
  const persistenceSource = readFileSync(join(process.cwd(), "src/lib/portfolio-persistence.ts"), "utf8")
  const dashboardSource = readFileSync(
    join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"),
    "utf8",
  )

  assert.match(galleryRouteSource, /authenticatedGalleryWrite\(request, false\)/)
  assert.match(galleryRouteSource, /authenticatedGalleryWrite\(request, true\)/)
  assert.match(persistenceSource, /options\.allowCreate === false/)
  assert.match(persistenceSource, /STALE_PORTFOLIO_STATE/)
  assert.match(dashboardSource, /async function createPortfolioGalleriesNow/)
  assert.match(dashboardSource, /method: "POST"/)
})

test("subscription access permits active accounts and unexpired trials", () => {
  const now = new Date("2026-07-12T12:00:00.000Z")

  assert.equal(evaluateSubscriptionAccess({ status: "ACTIVE" }, now).mode, "write")
  assert.equal(evaluateSubscriptionAccess({
    status: "TRIALING",
    trialEndsAt: new Date("2026-07-13T12:00:00.000Z"),
  }, now).mode, "write")
  assert.deepEqual(evaluateSubscriptionAccess({ lifetimeAccess: true, status: "CANCELED" }, now), {
    code: "LIFETIME_ACCESS",
    message: "Lifetime access is active.",
    mode: "write",
  })
})

test("expired trials and billing problems preserve read access but block changes", () => {
  const now = new Date("2026-07-12T12:00:00.000Z")
  const expiredTrial = evaluateSubscriptionAccess({
    status: "TRIALING",
    trialEndsAt: new Date("2026-07-11T12:00:00.000Z"),
  }, now)

  assert.equal(expiredTrial.mode, "read-only")
  assert.equal(expiredTrial.code, "TRIAL_EXPIRED")
  assert.equal(evaluateSubscriptionAccess({ status: "TRIALING" }, now).code, "TRIAL_END_UNKNOWN")
  for (const status of ["PAST_DUE", "UNPAID", "CANCELED", "INCOMPLETE"]) {
    assert.equal(evaluateSubscriptionAccess({ status }, now).mode, "read-only")
  }
  const missingSubscription = evaluateSubscriptionAccess(null, now)
  assert.equal(missingSubscription.mode, "blocked")
  assert.equal(missingSubscription.code, "SUBSCRIPTION_MISSING")
  assert.match(missingSubscription.message, /Sign out and sign back in to refresh access/)
})

test("Stripe trial invoices do not convert subscribers until money is actually collected", () => {
  assert.equal(isPaidStripeInvoice(0), false)
  assert.equal(isPaidStripeInvoice(undefined), false)
  assert.equal(isPaidStripeInvoice(299), true)
  assert.equal(getInvoiceSubscriptionStatus("invoice.payment_succeeded", 0), null)
  assert.equal(getInvoiceSubscriptionStatus("invoice.payment_succeeded", 299), "ACTIVE")
  assert.equal(getInvoiceSubscriptionStatus("invoice.payment_failed", 299), "PAST_DUE")
})

test("production app URLs do not trust an arbitrary request host", () => {
  const previousAppUrl = process.env.NEXT_PUBLIC_APP_URL
  delete process.env.NEXT_PUBLIC_APP_URL
  try {
    assert.equal(getAppUrl(new Request("https://attacker.example/checkout"), "production"), "https://photoview.io")
  } finally {
    if (previousAppUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL
    else process.env.NEXT_PUBLIC_APP_URL = previousAppUrl
  }
})

test("private Archive preview login links remain on the approved preview host", () => {
  const previousAppUrl = process.env.NEXT_PUBLIC_APP_URL
  const previousBranchUrl = process.env.VERCEL_BRANCH_URL
  const previousVercelEnv = process.env.VERCEL_ENV
  const previousVercelUrl = process.env.VERCEL_URL
  process.env.NEXT_PUBLIC_APP_URL = "https://photoview.io"
  process.env.VERCEL_ENV = "preview"
  process.env.VERCEL_BRANCH_URL = "photo-portfolio-git-agent-arch-e412e7-mitchrusso-8229s-projects.vercel.app"
  process.env.VERCEL_URL = "photo-portfolio-preview-example.vercel.app"
  try {
    assert.equal(
      getAppUrl(new Request("https://photoview-archive-preview.vercel.app/api/auth/request-magic-link"), "production"),
      "https://photoview-archive-preview.vercel.app",
    )
    assert.equal(
      getAppUrl(new Request("https://attacker.example/api/auth/request-magic-link"), "production"),
      "https://photoview.io",
    )
  } finally {
    if (previousAppUrl === undefined) delete process.env.NEXT_PUBLIC_APP_URL
    else process.env.NEXT_PUBLIC_APP_URL = previousAppUrl
    if (previousBranchUrl === undefined) delete process.env.VERCEL_BRANCH_URL
    else process.env.VERCEL_BRANCH_URL = previousBranchUrl
    if (previousVercelEnv === undefined) delete process.env.VERCEL_ENV
    else process.env.VERCEL_ENV = previousVercelEnv
    if (previousVercelUrl === undefined) delete process.env.VERCEL_URL
    else process.env.VERCEL_URL = previousVercelUrl
  }
})

test("Stripe replacement-card sessions use the secure payment method update flow", async () => {
  const previousFetch = globalThis.fetch
  const previousSecret = process.env.STRIPE_SECRET_KEY
  let sentBody = ""

  process.env.STRIPE_SECRET_KEY = "sk_test_placeholder"
  globalThis.fetch = (async (_input, init) => {
    sentBody = String(init?.body ?? "")
    return new Response(JSON.stringify({ id: "bps_test", url: "https://billing.stripe.test/session" }), {
      headers: { "Content-Type": "application/json" },
      status: 200,
    })
  }) as typeof fetch

  try {
    await createStripePortalSession({
      customerId: "cus_test",
      flowType: "payment_method_update",
      returnUrl: "https://photoview.io/account",
    })

    const body = new URLSearchParams(sentBody)
    assert.equal(body.get("customer"), "cus_test")
    assert.equal(body.get("flow_data[type]"), "payment_method_update")
    assert.equal(body.get("flow_data[after_completion][type]"), "redirect")
    assert.equal(body.get("flow_data[after_completion][redirect][return_url]"), "https://photoview.io/account?billing=payment-method-updated")
  } finally {
    globalThis.fetch = previousFetch
    if (previousSecret === undefined) delete process.env.STRIPE_SECRET_KEY
    else process.env.STRIPE_SECRET_KEY = previousSecret
  }
})

test("Premier is canonical while old Archive slugs and env names remain migration-compatible", () => {
  assert.equal(getSubscriberPlan("premier").name, "Premier")
  assert.equal(getSubscriberPlan("archive").name, "Premier")
  assert.equal(getCanonicalPlanSlug("archive"), "premier")
  assert.equal(getCanonicalPlanSlug("premier"), "premier")
  assert.equal(subscriberPlans.some((plan) => String(plan.slug) === "archive"), false)
  assert.deepEqual(getPlanPriceEnvNames(getSubscriberPlan("premier"), "monthly"), [
    "STRIPE_PRICE_PREMIER_MONTHLY",
    "STRIPE_PRICE_ARCHIVE_MONTHLY",
  ])
})

test("website template switching does not leave Gallery Wall settings stuck on other templates", () => {
  const currentBlocks: WebsiteEnabledBlocks = {
    articles: true,
    callToAction: true,
    featuredPortfolio: true,
    filmStrip: false,
    gear: false,
    hero: true,
    portfolioGrid: true,
    textBlock: true,
  }

  const galleryWallBlocks = getWebsiteTemplateEnabledBlocks("gallery-wall", currentBlocks)

  assert.equal(galleryWallBlocks.hero, false)
  assert.equal(galleryWallBlocks.textBlock, false)
  assert.equal(galleryWallBlocks.featuredPortfolio, false)
  assert.equal(galleryWallBlocks.portfolioGrid, true)

  const cleanGridBlocks = getWebsiteTemplateEnabledBlocks("clean-grid", galleryWallBlocks)

  assert.equal(cleanGridBlocks.hero, true)
  assert.equal(cleanGridBlocks.textBlock, true)
  assert.equal(cleanGridBlocks.featuredPortfolio, true)
  assert.equal(cleanGridBlocks.portfolioGrid, true)
})

test("website template switching asks whether to carry every current setting", () => {
  const selectorSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-selector.tsx"), "utf8")
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const inspiredSource = readFileSync(join(process.cwd(), "src/components/site/inspired-portfolio-experience.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.match(selectorSource, /Do you want your current template settings to carry over\?/)
  assert.match(selectorSource, /confirmTemplateSwitch\("carry"\)/)
  assert.match(selectorSource, /confirmTemplateSwitch\("recommended"\)/)
  assert.match(selectorSource, /Cancel—keep the current template/)
  assert.match(dashboardSource, /choice === "carry"[^\n]+carryWebsiteTemplateSettings\(current, templateId\)/)
  assert.match(helpSource, /Carry over my current settings keeps the subscriber's colors, fonts, backgrounds/)
  assert.match(helpSource, /When Quiet Sequence replaces an enabled All Portfolios grid/)
  assert.match(previewSource, /const quietSequenceUsesPortfolioGrid = settings\.template === "quiet-sequence"[\s\S]*?!settings\.enabledBlocks\.featuredPortfolio[\s\S]*?settings\.enabledBlocks\.portfolioGrid/)
  assert.match(previewSource, /const storyPortfolioGalleries = quietSequenceUsesPortfolioGrid \? portfolioGridGalleries : workGalleries/)
  assert.match(previewSource, /showFeaturedPortfolio=\{settings\.enabledBlocks\.featuredPortfolio \|\| quietSequenceUsesPortfolioGrid\}/)
  assert.match(inspiredSource, /No portfolio photographs are available\./)
  assert.match(inspiredSource, /disabled=\{!activePhoto\}/)

  const current = {
    enabledBlocks: { filmStrip: false, hero: true },
    siteAccentColor: "#123456",
    siteFontStyle: "editorial",
    template: "clean-grid" as const,
  }
  const switched = carryWebsiteTemplateSettings(current, "darkroom")
  assert.deepEqual(switched, { ...current, template: "darkroom" })
  assert.notEqual(switched, current)
})

test("Blank canvas starts empty without deleting the subscriber's underlying content", () => {
  const currentBlocks: WebsiteEnabledBlocks = {
    articles: true,
    callToAction: true,
    featuredPortfolio: true,
    filmStrip: true,
    gear: true,
    hero: true,
    portfolioGrid: true,
    textBlock: true,
  }
  const dashboardSource = readWebsiteBuilderImplementation()
  const miniPreviewSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-template-mini-preview.tsx"), "utf8")
  const menuSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-home-block-menu.tsx"), "utf8")
  const rulesSource = readFileSync(join(process.cwd(), "src/lib/website-builder-rules.ts"), "utf8")

  assert.deepEqual(getWebsiteTemplateEnabledBlocks("blank-canvas", currentBlocks), {
    articles: false,
    callToAction: false,
    featuredPortfolio: false,
    filmStrip: false,
    gear: false,
    hero: false,
    portfolioGrid: false,
    textBlock: false,
  })
  assert.match(rulesSource, /SELECTABLE_WEBSITE_TEMPLATE_IDS = \[\s*"blank-canvas"/)
  assert.match(dashboardSource, /id: "blank-canvas"/)
  assert.match(dashboardSource, /label: "Blank canvas"/)
  assert.match(miniPreviewSource, /layout: "blank"/)
  assert.match(menuSource, /GripVertical/)
})

test("website template section order resets after leaving Gallery Wall", () => {
  assert.deepEqual(getWebsiteTemplateHomeSectionOrder("gallery-wall"), [
    "portfolioGrid",
    "featuredPortfolio",
    "hero",
    "textBlock",
  ])

  const cleanOrder = getWebsiteTemplateHomeSectionOrder("clean-grid")

  assert.deepEqual(cleanOrder, [...DEFAULT_WEBSITE_HOME_SECTION_ORDER])

  cleanOrder.reverse()
  assert.deepEqual(DEFAULT_WEBSITE_HOME_SECTION_ORDER, ["hero", "filmStrip", "textBlock", "featuredPortfolio", "portfolioGrid"])
})

test("story portfolio templates are selectable and provide interactive story viewing", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const experienceSource = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")
  const headlineControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-headline-controls.tsx"), "utf8")
  const heroControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-hero-controls.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const rulesSource = readFileSync(join(process.cwd(), "src/lib/website-builder-rules.ts"), "utf8")

  for (const templateId of ["editorial-story", "cinematic-chapters", "museum-index", "editorial-rail", "masonry-journal", "dark-filmstrip", "coral-panorama"]) {
    assert.match(rulesSource, new RegExp(`"${templateId}"`))
    assert.match(dashboardSource, new RegExp(`id: "${templateId}"`))
    assert.match(previewSource, new RegExp(`"${templateId}"`))
  }

  assert.match(previewSource, /StoryPortfolioExperience/)
  assert.match(experienceSource, /Open story index/)
  assert.match(experienceSource, /aria-label="Previous story"/)
  assert.match(experienceSource, /aria-label="Next story"/)
  assert.match(experienceSource, /Contact sheet/)
  assert.match(experienceSource, /setViewMode\("grid"\)/)
  assert.match(experienceSource, /setViewMode\("single"\)/)
  assert.match(headlineControlsSource, /Left heading/)
  assert.match(heroControlsSource, /Story label/)
  assert.match(heroControlsSource, /Show story label/)
  assert.match(heroControlsSource, /showHeroEyebrow: event\.target\.checked/)
  assert.match(heroControlsSource, /Show full image/)
  assert.match(dashboardSource, /heroEyebrow=\{websiteSettings\.heroEyebrow\}/)
  assert.match(dashboardSource, /heroImageFit=\{websiteSettings\.heroImageFit\}/)
  assert.match(dashboardSource, /heroHeadline=\{websiteSettings\.heroHeadline\}/)
  assert.match(dashboardSource, /heroMediaSource=\{websiteSettings\.heroImageMode === "featured"/)
  assert.match(previewSource, /heroHeadline=\{settings\.heroHeadline\}/)
  assert.match(previewSource, /heroEyebrow=\{settings\.heroEyebrow\}/)
  assert.match(previewSource, /showHeroEyebrow=\{settings\.showHeroEyebrow\}/)
  assert.match(previewSource, /heroImageFit=\{settings\.heroImageFit\}/)
  assert.match(previewSource, /heroVideoUrl=\{showHeroVideo \? settings\.heroVideoUrl : ""\}/)
  assert.match(experienceSource, /data-story-hero-layout=\{layout\}/)
  assert.match(experienceSource, /data-story-hero-copy/)
  assert.match(experienceSource, /imageFit === "contain" \? "object-contain" : "object-cover"/)
  assert.match(experienceSource, /showHeroHeadline/)
  assert.match(experienceSource, /showEyebrow && eyebrow\.trim\(\) \?/)
  assert.match(experienceSource, /heroOverlayStrength/)
  assert.match(experienceSource, /data-coral-contact-sheet/)
  assert.match(experienceSource, /data-coral-two-up-viewer/)
  assert.match(experienceSource, /Open contact sheet/)
  assert.match(experienceSource, /Open two-image viewer/)
})

test("website builder provides a movable film strip block and a crop-free masonry grid", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const portfolioControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-portfolio-content-controls.tsx"), "utf8")
  const liveCanvasSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const rulesSource = readFileSync(join(process.cwd(), "src/lib/website-builder-rules.ts"), "utf8")
  const storyExperienceSource = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")

  assert.match(rulesSource, /"hero", "filmStrip", "textBlock"/)
  assert.match(dashboardSource, /data-website-section="home:filmStrip"/)
  assert.match(previewSource, /data-website-section="home:filmStrip"/)
  assert.match(dashboardSource, /filmStripGalleryId/)
  assert.match(dashboardSource, /filmStripImageCount/)
  assert.match(portfolioControlsSource, /portfolio name becomes the Film strip heading/)
  assert.match(liveCanvasSource, /filmStripHeadline=\{websiteFilmStripGallery\?\.name \?\? "Photo film strip"\}/)
  assert.match(previewSource, /filmStripHeadline=\{filmStripGallery\?\.name \?\? "Photo film strip"\}/)
  assert.match(storyExperienceSource, /\{filmStripHeadline \|\| "Photo film strip"\}/)
  assert.match(dashboardSource, /activeWebsiteHomeBlock[\s\S]*moveWebsiteHomeBlockByOffset\(activeWebsiteHomeBlock, -1\)/)
  assert.match(dashboardSource, /activeWebsiteHomeBlock[\s\S]*moveWebsiteHomeBlockByOffset\(activeWebsiteHomeBlock, 1\)/)
  assert.match(portfolioControlsSource, /Full-frame grid/)
  assert.match(dashboardSource, /websiteSettings\.workDisplayMode === "full-frame-grid"/)
  assert.match(previewSource, /settings\.portfolioGridDisplayMode === "full-frame-grid"/)
  assert.match(previewSource, /break-inside-avoid/)
  assert.match(previewSource, /h-auto w-full object-contain/)
})

test("reference-inspired website elements are selectable, documented, and rendered responsively", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const experienceSource = readFileSync(join(process.cwd(), "src/components/site/inspired-portfolio-experience.tsx"), "utf8")
  const globalCssSource = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const headlineControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-headline-controls.tsx"), "utf8")
  const miniPreviewSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-template-mini-preview.tsx"), "utf8")
  const templateSelectorSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-selector.tsx"), "utf8")
  const publishedPreviewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const rulesSource = readFileSync(join(process.cwd(), "src/lib/website-builder-rules.ts"), "utf8")
  const templateIds = [
    "acclaim-portfolio",
    "atelier-split",
    "commercial-casebook",
    "kinetic-headline",
    "object-stage",
    "quiet-sequence",
    "specimen-wall",
    "studio-split",
    "swiss-sequence",
    "triptych-stage",
  ]

  for (const templateId of templateIds) {
    assert.match(dashboardSource, new RegExp(`id: "${templateId}"`))
    assert.match(dashboardSource, new RegExp(`"${templateId}": \\{ imageFrame:`))
    assert.match(experienceSource, new RegExp(`data-inspired-template="${templateId}"`))
    assert.match(miniPreviewSource, new RegExp(`"${templateId}": \\{`))
    assert.match(publishedPreviewSource, new RegExp(`"${templateId}"`))
    assert.match(rulesSource, new RegExp(`"${templateId}"`))
  }

  assert.match(templateSelectorSource, /title=\{`\$\{template\.label\}: \$\{template\.description\}/)
  assert.match(experienceSource, /photoview-kinetic-marquee/)
  assert.match(experienceSource, /--website-hero-headline-scale/)
  assert.match(experienceSource, /heroHeadline \|\| siteName/)
  assert.match(experienceSource, /showHeroEyebrow && heroEyebrow/)
  assert.match(experienceSource, /requestedHeadlineScale \/ 1\.4/)
  assert.match(experienceSource, /Math\.max\(0\.143, requestedHeadlineScale \/ 1\.4\)/)
  assert.match(experienceSource, /atelierAlignmentClass/)
  assert.match(experienceSource, /atelierVerticalClass/)
  assert.match(experienceSource, /atelierOpticalVerticalClass/)
  assert.match(experienceSource, /compact \? "translate-y-\[0\.6vh\]" : "translate-y-\[1\.1vh\]"/)
  assert.doesNotMatch(experienceSource, /showAtelierEyebrow \? .* : <span \/>/)
  assert.match(experienceSource, /studioVerticalClass/)
  assert.match(experienceSource, /className=\{`object-contain \$\{className\}`\}/)
  assert.match(experienceSource, /wordSpacing: "0\.12em"/)
  assert.match(experienceSource, /leading-\[0\.98\] tracking-\[-0\.025em\]/)
  assert.match(experienceSource, /className="object-contain" source=\{heroSource\}/)
  assert.doesNotMatch(experienceSource, />Featured projects</)
  assert.match(experienceSource, /function FullFrameStoryCover/)
  assert.match(experienceSource, /className="h-auto w-full"/)
  assert.match(experienceSource, /aspect-\[4\/5\] w-full max-w-md bg-transparent/)
  assert.doesNotMatch(experienceSource, /max-w-md bg-\[#ded8cb\]/)
  assert.match(experienceSource, /<div className="min-h-screen" data-inspired-template="commercial-casebook">/)
  assert.match(experienceSource, /compact \? "" : "md:grid-cols-3"/)
  assert.match(experienceSource, /flex flex-col items-start gap-3 border-b px-5 py-4 \$\{compact \? "" : "sm:flex-row sm:items-center sm:justify-between sm:gap-5"\}/)
  assert.match(experienceSource, /min-w-0 flex-1 whitespace-normal break-words text-xs font-semibold uppercase leading-5/)
  assert.match(experienceSource, /compact \? "whitespace-normal break-words leading-4" : "truncate"/)
  assert.doesNotMatch(experienceSource, /relative bg-\[#ddd\]/)
  assert.match(experienceSource, /compact \? "h-\[64vh\] min-h-\[440px\] max-h-\[620px\] grid-cols-1"/)
  assert.match(experienceSource, /className="object-center"/)
  assert.doesNotMatch(experienceSource, /group-hover:grayscale-0/)
  assert.doesNotMatch(experienceSource, /group-hover:opacity-100">\{entry\.story\?\.name\}/)
  assert.match(experienceSource, /grid-cols-\[minmax\(280px,25%\)_1fr\]/)
  assert.match(experienceSource, /\[overflow-wrap:anywhere\]/)
  assert.match(experienceSource, /grid-cols-\[minmax\(290px,26%\)_1fr\]/)
  assert.match(experienceSource, /style=\{\{ textAlign \}\}/)
  assert.match(experienceSource, /w-full min-w-0 max-w-full font-serif[\s\S]*?\[overflow-wrap:anywhere\]/)
  assert.match(experienceSource, /w-full min-w-0 max-w-full font-light[\s\S]*?\[overflow-wrap:anywhere\]/)
  assert.match(headlineControlsSource, />Vertical position</)
  assert.match(headlineControlsSource, /\(\["top", "middle", "bottom"\] as const\)/)
  assert.match(experienceSource, /atelierEyebrow\.toLowerCase\(\) !== "selected story"/)
  assert.doesNotMatch(experienceSource, />The studio of</)
  assert.match(headlineControlsSource, /template === "kinetic-headline" \|\| template === "studio-split"/)
  assert.match(headlineControlsSource, /aria-label="Hero headline color"/)
  assert.match(headlineControlsSource, /aria-label="Kinetic headline scroll speed"/)
  assert.match(headlineControlsSource, /aria-label="Kinetic headline scroll speed"[\s\S]*?onInput=\{\(event\) => \{[\s\S]*?onSetHeroScrollSpeed/)
  assert.match(headlineControlsSource, /aria-label="Kinetic headline center slowdown"/)
  assert.match(headlineControlsSource, /aria-label="Kinetic headline center slowdown"[\s\S]*?onInput=\{\(event\) => \{[\s\S]*?onSetHeroScrollSlowdown/)
  assert.match(headlineControlsSource, />Headline font</)
  assert.match(experienceSource, /animationDuration/)
  assert.match(experienceSource, /kineticVerticalStyle/)
  assert.match(experienceSource, /\{ top: "58%", transform: "translateY\(-50%\)" \}/)
  assert.match(experienceSource, /const centerTravel = 0\.3 - \(0\.28 \* slowdownStrength\)/)
  assert.match(experienceSource, /new ResizeObserver\(updateMetrics\)/)
  assert.match(experienceSource, /Math\.max\(containerWidth, headlineWidth \+ minimumGap\)/)
  assert.match(experienceSource, /<span aria-hidden="true">\{marquee\}<\/span>/)
  assert.doesNotMatch(experienceSource, />Selected work</)
  assert.doesNotMatch(experienceSource, />Selected story</)
  assert.doesNotMatch(experienceSource, /eyebrow \|\| "Selected story"/)
  assert.match(dashboardSource, /heroEyebrow: ""/)
  assert.match(dashboardSource, /showHeroEyebrow: false/)
  assert.match(helpSource, /full-size website stages preserve the complete photograph without cropping/)
  assert.match(globalCssSource, /translateX\(calc\(-1 \* var\(--kinetic-marquee-distance, 100vw\)\)\)/)
  assert.match(globalCssSource, /--kinetic-slow-start-distance/)
  assert.match(globalCssSource, /--kinetic-slow-end-distance/)
  assert.match(experienceSource, /wordSpacing: "0\.22em"/)
  assert.match(experienceSource, /tracking-\[-0\.025em\]/)
  assert.match(experienceSource, /Thumbnails/)
  assert.match(experienceSource, /max-w-\[70vw\] gap-5 overflow-x-auto \$\{compact \? "max-w-\[48vw\] gap-3" : ""\}/)
  assert.match(experienceSource, /const portfolioDisplayEntries = useMemo/)
  assert.match(experienceSource, /portfolioDisplayEntries\.map/)
  assert.doesNotMatch(experienceSource, /visibleStories\.slice\(/)
  assert.match(helpSource, /Kinetic headline/)
  assert.match(helpSource, /Home Hero Left heading controls the large words/)
  assert.match(helpSource, /In Atelier split, Home Hero Left heading controls the large words/)
  assert.match(helpSource, /Headline color also updates the template accent/)
  assert.match(helpSource, /Headline font offers Clean, Editorial, Classic, and Mono choices/)
  assert.match(helpSource, /Scroll speed runs from a slower 50% crawl/)
  assert.match(helpSource, /Center slowdown runs from 0% constant motion/)
  assert.match(helpSource, /seamless adaptive loop/)
  assert.match(helpSource, /Image-led templates without a positioned Hero-copy block/)
  assert.match(helpSource, /Acclaim portfolio/)
})

test("Atelier split keeps bottom-aligned headlines inside the embedded builder canvas", () => {
  const experienceSource = readFileSync(
    join(process.cwd(), "src/components/site/inspired-portfolio-experience.tsx"),
    "utf8",
  )
  const storyExperienceSource = readFileSync(
    join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"),
    "utf8",
  )

  assert.match(experienceSource, /editing && !compact/)
  assert.match(experienceSource, /min-h-\[calc\(100vh-17rem\)\]/)
  assert.match(experienceSource, /min-h-\[calc\(100vh-62px\)\]/)
  assert.match(experienceSource, /atelierBuilderBottomInsetClass/)
  assert.match(experienceSource, /\? "-translate-y-8"/)
  assert.match(storyExperienceSource, /editing=\{editing\}/)
})

test("large website image presentations remain full-frame while thumbnails may crop", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  for (const source of [dashboardSource, previewSource]) {
    assert.match(source, /workDisplayMode === "slideshow"[\s\S]*?bg-transparent[\s\S]*?object-contain/)
    assert.match(source, /workDisplayMode === "film-strip"[\s\S]*?bg-transparent[\s\S]*?object-contain/)
    assert.match(source, /workDisplayMode === "cover-cards"[\s\S]*?bg-transparent[\s\S]*?object-contain/)
    assert.match(source, /portfolioGridDisplayMode === "slideshow"[\s\S]*?bg-transparent[\s\S]*?object-contain/)
    assert.match(source, /portfolioGridDisplayMode === "film-strip"[\s\S]*?bg-transparent[\s\S]*?object-contain/)
    assert.match(source, /portfolioGridDisplayMode === "cover-cards"[\s\S]*?bg-transparent[\s\S]*?object-contain/)
    assert.match(source, /workDisplayMode === "thumbnail-grid"[\s\S]*?object-cover/)
    assert.match(source, /portfolioGridDisplayMode === "thumbnail-grid"[\s\S]*?object-cover/)
  }
})

test("Stacked Hero keeps its selected image visible above the text", () => {
  const canvasSource = readFileSync(
    join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"),
    "utf8",
  )
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const storyExperienceSource = readFileSync(
    join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"),
    "utf8",
  )

  assert.match(canvasSource, /isStackedHero[\s\S]*?\? "order-2"/)
  assert.match(canvasSource, /order-1 aspect-\[16\/9\] min-h-\[420px\] w-full/)
  assert.match(previewSource, /isStackedHero[\s\S]*?\? "order-2"/)
  assert.match(previewSource, /order-1 min-h-\[240px\] w-full md:aspect-\[16\/9\] md:min-h-\[420px\]/)
  assert.match(storyExperienceSource, /isStacked \? "order-2"/)
  assert.match(storyExperienceSource, /order-1 aspect-\[16\/8\] w-full/)
})

test("dashboard release notifications announce recent features and persist read state", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const toolbarSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-builder-toolbar.tsx"), "utf8")
  const globalsSource = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const notificationSource = readFileSync(join(process.cwd(), "src/components/portfolio/release-notifications.tsx"), "utf8")

  assert.equal((`${dashboardSource}\n${toolbarSource}`.match(/<ReleaseNotifications isDark=\{isDark\} \/>/g) ?? []).length, 2)
  assert.match(notificationSource, /Introduce yourself with video/)
  assert.match(notificationSource, /Complete illustrated tutorial series/)
  assert.match(notificationSource, /View all tutorials/)
  assert.match(notificationSource, /href=\{notification\.actionHref\}/)
  assert.match(notificationSource, /2026-11-30-ordered-useful-articles/)
  assert.match(notificationSource, /Publish multiple ordered Useful Articles/)
  assert.match(notificationSource, /Lightroom sync and better website storytelling/)
  assert.match(notificationSource, /Publish directly from Adobe Bridge/)
  assert.match(notificationSource, /A roomier workspace for photo details/)
  assert.match(notificationSource, /Choose when website editing highlights appear/)
  assert.match(notificationSource, /Add your existing email signup form/)
  assert.match(notificationSource, /Paste one form code or hosted signup link/)
  assert.match(notificationSource, /Subscriber-inspired improvements/)
  assert.match(notificationSource, /More control over your PhotoView website/)
  assert.match(notificationSource, /Set one portfolio sequence for every template, including fully custom layouts/)
  assert.match(notificationSource, /Use the Left and Right Arrow keys to browse photographs on a computer/)
  assert.match(notificationSource, /Hide onscreen photo arrows while keeping keyboard and mobile swipe navigation/)
  assert.match(notificationSource, /Adjust About bio text size independently/)
  assert.match(notificationSource, /Import JPEG XL, PSD, and PSB originals with web-ready display copies/)
  assert.match(notificationSource, /Choose which portfolios appear on your website/)
  assert.match(notificationSource, /Fine-tune section headline sizes and website footer spacing/)
  assert.match(notificationSource, /Explore the new website controls/)
  assert.match(notificationSource, /November 2026 release/)
  assert.doesNotMatch(notificationSource, /Register for the free training/)
  assert.match(notificationSource, /target=\{notification\.actionHref\.startsWith\("http"\) \? "_blank" : undefined\}/)
  assert.match(notificationSource, /October 18 fixes and improvements/)
  assert.match(notificationSource, /Reliable saving for multiple products in one category/)
  assert.match(notificationSource, /No page jump after adding a third product/)
  assert.match(notificationSource, /Clean website Preview with current PhotoView content/)
  assert.match(notificationSource, /Archive cards use portfolio covers and open the right portfolio/)
  assert.match(notificationSource, /Scroll Stack controls update Canvas, Preview, and published sites/)
  assert.match(notificationSource, /All 32 templates now show only controls that work/)
  assert.match(notificationSource, /eyebrow: "New feature"/)
  assert.match(notificationSource, /Hide photo file names across your website/)
  assert.match(notificationSource, /One switch for every website portfolio/)
  assert.match(notificationSource, /Works on desktop and mobile/)
  assert.match(notificationSource, /Open website controls/)
  assert.match(notificationSource, /Self-service custom domains/)
  assert.match(notificationSource, /One-click setup with supported DNS providers/)
  assert.match(notificationSource, /Automatic ownership and connection checks/)
  assert.match(notificationSource, /Automatic root and www redirect/)
  assert.match(notificationSource, /Lightroom Plugin now transfers images up to 50MB/)
  assert.match(notificationSource, /Up to 50 MB per rendered image/)
  assert.match(notificationSource, /Open Lightroom setup/)
  assert.match(notificationSource, /Multiple saved website backgrounds/)
  assert.match(notificationSource, /Save up to 12 background images/)
  assert.match(notificationSource, /New Scroll Stack portfolio template/)
  assert.match(notificationSource, /Scroll-stacked portfolio panels/)
  assert.match(notificationSource, /Multiple Smart Folders/)
  for (const templateName of [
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
  ]) {
    assert.match(notificationSource, new RegExp(templateName))
  }
  assert.match(notificationSource, /RELEASE_READ_STORAGE_KEY/)
  assert.match(notificationSource, /RELEASE_DISMISSED_STORAGE_KEY/)
  assert.match(notificationSource, /data-testid="dismiss-release-notifications"/)
  assert.match(notificationSource, /aria-haspopup="dialog"/)
  assert.match(globalsSource, /photoview-notification-bell-pulse/)
  assert.match(globalsSource, /prefers-reduced-motion: reduce/)
  assert.match(helpSource, /What's new notifications/)
  assert.match(helpSource, /About-page video/)
  assert.match(helpSource, /ten illustrated tutorials/)
})

test("subscriber and admin logout controls use the active browser origin", () => {
  const logoutButtonSource = readFileSync(
    join(process.cwd(), "src/components/auth/logout-button.tsx"),
    "utf8",
  )
  const dashboardSource = readWebsiteBuilderImplementation()

  assert.match(logoutButtonSource, /signOut\(\{ redirect: false \}\)/)
  assert.match(logoutButtonSource, /window\.location\.assign\(`\$\{window\.location\.origin\}\$\{resolveSignOutRedirect\(redirectTo\)\}`\)/)
  assert.match(logoutButtonSource, /type="button"/)
  assert.match(dashboardSource, /<LogoutButton/)
  assert.doesNotMatch(dashboardSource, /href="\/api\/auth\/signout"/)
})

test("website page order keeps subscriber order while adding any missing pages", () => {
  const customOrder = normalizeWebsitePageOrder(["contact", "home", "about"])

  assert.deepEqual(customOrder.slice(0, 3), ["contact", "home", "about"])
  assert.deepEqual(customOrder, [
    "contact",
    "home",
    "about",
    "gear",
    "blog",
    "articles",
    "custom",
  ])

  assert.deepEqual(normalizeWebsitePageOrder(), [...DEFAULT_WEBSITE_PAGE_ORDER])
})

test("website gear drafts migrate safely and publish only named products", () => {
  const categories = normalizeWebsiteGearCategories([
    {
      id: "camera-bodies",
      title: "My cameras",
      items: [
        { id: "camera-1", name: "Mirrorless body", description: "Compact travel body", imageUrl: "https://example.com/camera.jpg", retailer: "Camera Shop", url: "https://example.com/camera" },
        { id: "camera-2", name: "", description: "Unfinished draft", url: "" },
      ],
    },
  ])

  assert.equal(categories.length, 3)
  assert.equal(categories[0].title, "My cameras")
  assert.equal(categories[1].title, "Favorite lenses")
  assert.deepEqual(getCompletedWebsiteGearCategories(categories).map((category) => category.id), ["camera-bodies"])
  assert.equal(getCompletedWebsiteGearCategories(categories)[0].items.length, 1)
  assert.equal(categories[0].items[0].imageUrl, "https://example.com/camera.jpg")
  assert.equal(categories[0].items[0].retailer, "Camera Shop")
  assert.equal(categories[0].items[1].imageUrl, "")
  assert.equal(getSafeWebsiteGearImageUrl("javascript:alert(1)"), "")
  assert.equal(getSafeWebsiteGearImageUrl("http://example.com/product.jpg"), "")
  assert.equal(getSafeWebsiteGearImageUrl("https://user:secret@example.com/product.jpg"), "")
  assert.equal(getSafeWebsiteGearImageUrl("https://example.com/product.jpg"), "https://example.com/product.jpg")
  assert.equal(getSafeWebsiteGearImageUrl("/api/website/media/photo_123"), "/api/website/media/photo_123")
  assert.equal(getSafeWebsiteGearImageUrl("/api/website/media/../private"), "")
  assert.equal(getSafeWebsiteGearLink("javascript:alert(1)"), "")
  assert.equal(getSafeWebsiteGearLink("https://user:secret@example.com/product"), "")
  assert.equal(getSafeWebsiteGearLink("https://example.com/product"), "https://example.com/product")

  const invalidItem = {
    description: "Favorite body",
    id: "invalid-camera",
    imageUrl: "http://example.com/camera.jpg",
    name: " ",
    retailer: "Amazon",
    url: "javascript:alert(1)",
  }
  assert.deepEqual(
    getWebsiteGearItemValidationIssues(invalidItem, [{ id: "camera-bodies", items: [invalidItem], title: "Cameras" }]).map((issue) => issue.field),
    ["name", "imageUrl", "url"],
  )

  const duplicateItem = { ...categories[0].items[0], id: "duplicate-camera" }
  assert.deepEqual(
    getWebsiteGearItemValidationIssues(duplicateItem, categories).map((issue) => issue.field),
    ["name", "url"],
  )
})

test("published website actions reject scriptable and credential-bearing URLs", () => {
  assert.equal(getSafeWebsiteActionUrl("#portfolios"), "#portfolios")
  assert.equal(getSafeWebsiteActionUrl("/g/example"), "/g/example")
  assert.equal(getSafeWebsiteActionUrl("https://example.com/path"), "https://example.com/path")
  assert.equal(getSafeWebsiteActionUrl("javascript:alert(1)", "#safe"), "#safe")
  assert.equal(getSafeWebsiteActionUrl("data:text/html,unsafe", "#safe"), "#safe")
  assert.equal(getSafeWebsiteActionUrl("//evil.example/path", "#safe"), "#safe")
  assert.equal(getSafeWebsiteActionUrl("https://user:secret@example.com", "#safe"), "#safe")
})

test("published Trips keep PhotoView secure shares on the website host", () => {
  assert.equal(
    getSafeWebsiteTripLinkUrl("https://photoview.io/s/private-token?source=trip#photo"),
    "/s/private-token?source=trip#photo",
  )
  assert.equal(
    getSafeWebsiteTripLinkUrl("https://www.photoview.io/s/private-token"),
    "/s/private-token",
  )
  assert.equal(
    getSafeWebsiteTripLinkUrl("https://portfolio.example/s/private-token"),
    "https://portfolio.example/s/private-token",
  )
  assert.equal(getSafeWebsiteTripLinkUrl("javascript:alert(1)", "#safe"), "#safe")
})

test("feedback attachments require matching safe formats and file signatures", () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0]).toString("base64")
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).toString("base64")
  const textAttachment = Buffer.from("Browser console notes\n", "utf8").toString("base64")

  assert.equal(validateFeedbackAttachment({ base64: jpeg, contentType: "image/jpeg", filename: "screen.jpg" }), true)
  assert.equal(validateFeedbackAttachment({ base64: png, contentType: "image/png", filename: "screen.png" }), true)
  assert.equal(validateFeedbackAttachment({ base64: textAttachment, contentType: "text/plain", filename: "notes.txt" }), true)
  assert.equal(validateFeedbackAttachment({ base64: jpeg, contentType: "image/png", filename: "screen.png" }), false)
  assert.equal(validateFeedbackAttachment({ base64: textAttachment, contentType: "text/html", filename: "report.html" }), false)
  assert.equal(validateFeedbackAttachment({ base64: "not-base64!", contentType: "image/jpeg", filename: "screen.jpg" }), false)
})

test("remote response limits stop chunked bodies even without content-length", async () => {
  const safeResponse = new Response(new Uint8Array([1, 2, 3]))
  assert.deepEqual(Array.from(await readResponseBytesLimited(safeResponse, 3)), [1, 2, 3])

  const oversizedResponse = new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array([1, 2, 3]))
      controller.enqueue(new Uint8Array([4]))
      controller.close()
    },
  }))
  await assert.rejects(() => readResponseBytesLimited(oversizedResponse, 3), /too large/)
})

test("public media serialization cannot expose underlying storage references", () => {
  const persistenceSource = readFileSync(join(process.cwd(), "src/lib/portfolio-persistence.ts"), "utf8")
  const websiteMediaSource = readFileSync(join(process.cwd(), "src/app/api/website/media/[photoId]/route.ts"), "utf8")

  assert.match(persistenceSource, /Never serialize provider URLs or private object references/)
  assert.match(persistenceSource, /blobUrl: deliveryUrl/)
  assert.match(persistenceSource, /downloadUrl: `\$\{deliveryUrl\}\$\{deliveryUrl\.includes\("\?"\) \? "&" : "\?"\}variant=download`/)
  assert.match(persistenceSource, /thumbnailUrl: photo\.thumbnailUrl/)
  assert.match(persistenceSource, /variant=thumbnail`/)
  assert.match(websiteMediaSource, /const isOwner = session\?\.user\?\.workspaceId === photo\.workspaceId/)
  assert.match(websiteMediaSource, /WEBSITE_PUBLISHED_SLUG/)
  assert.match(websiteMediaSource, /prisma\.website\.findFirst/)
  assert.match(websiteMediaSource, /publishedBody: \{ not: null \}/)
  assert.match(websiteMediaSource, /status: "ACTIVE"/)
  assert.match(websiteMediaSource, /isPublishedWebsiteAsset/)
  assert.match(websiteMediaSource, /legacyPublication\?\.status === "PUBLISHED"/)
})

test("website PNG uploads include their portfolio and public asset purpose", async () => {
  const originalFetch = globalThis.fetch
  const requests: Array<{ input: string; init?: RequestInit }> = []
  globalThis.fetch = async (input, init) => {
    requests.push({ input: String(input), init })
    if (String(input) === "/api/storage/upload" && init?.method === "POST") {
      return Response.json({
        contentType: "image/png",
        reference: "r2://photos/portfolio-photo/workspace/gallery/original/portrait.png-random",
        uploadUrl: "https://uploads.example.test/portrait.png",
      })
    }
    if (String(input) === "https://uploads.example.test/portrait.png") return new Response(null, { status: 200 })
    return Response.json({
      downloadUrl: "/api/website/media/photo-1?variant=download",
      ok: true,
      pathname: "website/about/portrait.png",
      provider: "r2",
      size: 4,
      url: "/api/website/media/photo-1",
    })
  }

  try {
    const file = new File([new Uint8Array([137, 80, 78, 71])], "portrait.png", { type: "image/png" })
    const result = await uploadPhotoFromClient("website/about/portrait.png", file, {
      assetPurpose: "website",
      galleryId: "travel-portfolio",
      title: "Website About photo",
    })

    assert.equal(requests.length, 3)
    const initiated = JSON.parse(String(requests[0]?.init?.body)) as Record<string, unknown>
    const completed = JSON.parse(String(requests[2]?.init?.body)) as Record<string, unknown>
    assert.equal(initiated.assetPurpose, "website")
    assert.equal(initiated.galleryId, "travel-portfolio")
    assert.equal(initiated.fileType, "image/png")
    assert.equal(requests[1]?.init?.body, file)
    assert.equal(requests[1]?.init?.method, "PUT")
    assert.equal(completed.reference, "r2://photos/portfolio-photo/workspace/gallery/original/portrait.png-random")
    assert.equal(result.url, "/api/website/media/photo-1")
  } finally {
    globalThis.fetch = originalFetch
  }
})

test("website About image previews bypass the unauthenticated image optimizer", () => {
  const controlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-about-controls.tsx"), "utf8")
  const canvasSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")

  assert.match(controlsSource, /alt="Current About page photo"[\s\S]*?src=\{settings\.aboutImageUrl\}[\s\S]*?unoptimized/)
  assert.match(canvasSource, /alt="About page portrait"[\s\S]*?src=\{websiteSettings\.aboutImageUrl\}[\s\S]*?unoptimized/)
})

test("About photo picker uses a direct native file-input click target", () => {
  const controlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-about-controls.tsx"), "utf8")

  assert.match(controlsSource, /aria-label=\{settings\.aboutImageUrl \? "Replace About page photo" : "Upload About page photo"\}/)
  assert.match(controlsSource, /className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"/)
  assert.doesNotMatch(controlsSource, /<Upload className="size-4" \/>/)
})

test("Home and custom Home blocks expose direct-to-editor canvas help", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const canvasSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")
  const customBlockControlSource = readFileSync(join(process.cwd(), "src/lib/website-custom-block-control.ts"), "utf8")
  const hintSource = readFileSync(join(process.cwd(), "src/components/website/website-canvas-hint.tsx"), "utf8")

  assert.match(canvasSource, /data-website-custom-section=\{item\.pageKey === "home" \? homeNavCustomBlockId : undefined\}/)
  assert.match(canvasSource, /data-website-section=\{item\.pageKey === "home" \? homeNavSection : undefined\}/)
  assert.match(canvasSource, /data-website-custom-section=\{block\.id\}/)
  assert.match(canvasSource, /data-website-edit-control="headline"/)
  assert.match(canvasSource, /data-website-edit-control="body"/)
  assert.match(dashboardSource, /setPendingWebsiteCustomBlockControl\(\{ control, customBlockId \}\)/)
  assert.match(customBlockControlSource, /querySelectorAll<HTMLDetailsElement>\("\[data-website-custom-block\]"\)/)
  assert.match(customBlockControlSource, /candidate\.dataset\.websiteCustomBlock === pendingControl\.customBlockId/)
  assert.match(hintSource, /onShowMe\(hint\.sectionKey, hint\.control, hint\.customBlockId\)/)
})

test("custom watermark uploads are discoverable, private, and stored as managed gallery assets", async () => {
  const originalFetch = globalThis.fetch
  const requests: Array<{ input: string; init?: RequestInit }> = []
  globalThis.fetch = async (input, init) => {
    requests.push({ input: String(input), init })
    if (String(input) === "/api/storage/upload" && init?.method === "POST") {
      return Response.json({
        contentType: "image/png",
        reference: "r2://photos/portfolio-photo/workspace/gallery/original/signature.png-random",
        uploadUrl: "https://uploads.example.test/signature.png",
      })
    }
    if (String(input) === "https://uploads.example.test/signature.png") return new Response(null, { status: 200 })
    return Response.json({
      downloadUrl: "/api/media/travel-portfolio/asset/watermark?variant=download",
      ok: true,
      pathname: "watermarks/travel-portfolio/signature.png",
      provider: "r2",
      size: 4,
      url: "/api/media/travel-portfolio/asset/watermark",
    })
  }

  try {
    const file = new File([new Uint8Array([137, 80, 78, 71])], "signature.png", { type: "image/png" })
    const result = await uploadPhotoFromClient("watermarks/travel-portfolio/signature.png", file, {
      assetPurpose: "watermark",
      galleryId: "travel-portfolio",
      title: "Custom watermark",
    })

    const initiated = JSON.parse(String(requests[0]?.init?.body)) as Record<string, unknown>
    assert.equal(initiated.assetPurpose, "watermark")
    assert.equal(initiated.galleryId, "travel-portfolio")
    assert.equal(result.url, "/api/media/travel-portfolio/asset/watermark")
  } finally {
    globalThis.fetch = originalFetch
  }

  const dashboardSource = readWebsiteBuilderImplementation()
  const persistenceSource = readFileSync(join(process.cwd(), "src/lib/portfolio-persistence.ts"), "utf8")
  const uploadRouteSource = readFileSync(join(process.cwd(), "src/app/api/storage/upload/route.ts"), "utf8")

  assert.match(dashboardSource, /Upload custom watermark/)
  assert.match(dashboardSource, /assetPurpose: "watermark"/)
  assert.match(uploadRouteSource, /isHidden: Boolean\(input\.assetPurpose\)/)
  assert.match(uploadRouteSource, /WATERMARK_UPLOADED/)
  assert.match(uploadRouteSource, /watermarkImageUrl: input\.storedUrl/)
  assert.match(persistenceSource, /persistedWatermarkReference/)
  assert.match(persistenceSource, /cleaned\.startsWith\("\/api\/media\/"\)/)
  assert.equal(findRelevantAiHelpTopics("How do I upload my own custom watermark?", 1)[0]?.title, "Watermarks")
})

test("Firefox photo uploads infer a safe content type when the browser omits it", async () => {
  const originalFetch = globalThis.fetch
  const requests: Array<{ input: string; init?: RequestInit }> = []
  globalThis.fetch = async (input, init) => {
    requests.push({ input: String(input), init })
    if (String(input) === "/api/storage/upload" && init?.method === "POST") {
      return Response.json({
        contentType: "image/jpeg",
        reference: "r2://photos/portfolio-photo/workspace/gallery/original/firefox.jpg-random",
        uploadUrl: "https://uploads.example.test/firefox.jpg",
      })
    }
    if (String(input) === "https://uploads.example.test/firefox.jpg") return new Response(null, { status: 200 })
    return Response.json({
      downloadUrl: "/api/media/travel-portfolio/photo-1?variant=download",
      ok: true,
      pathname: "portfolio/firefox.jpg",
      provider: "r2",
      size: 4,
      url: "/api/media/travel-portfolio/photo-1",
    })
  }

  try {
    const file = new File([new Uint8Array([255, 216, 255, 224])], "firefox.jpg")
    await uploadPhotoFromClient("portfolio/firefox.jpg", file, { galleryId: "travel-portfolio" })
    const initiated = JSON.parse(String(requests[0]?.init?.body)) as Record<string, unknown>
    assert.equal(initiated.fileType, "image/jpeg")
    assert.equal(new Headers(requests[1]?.init?.headers).get("Content-Type"), "image/jpeg")
  } finally {
    globalThis.fetch = originalFetch
  }
})

test("expired photo upload sessions tell subscribers to sign in again", async () => {
  const originalFetch = globalThis.fetch
  globalThis.fetch = async () => new Response(JSON.stringify({ error: "Unauthorized" }), {
    headers: { "Content-Type": "application/json" },
    status: 401,
  })

  try {
    const file = new File(["photo"], "corrected.jpg", { type: "image/jpeg" })
    await assert.rejects(
      uploadPhotoFromClient("galleries/portfolio/corrected.jpg", file, { galleryId: "portfolio" }),
      /Your PhotoView\.io session has expired\. This upload was not saved\./,
    )
  } finally {
    globalThis.fetch = originalFetch
  }

  const uploadSource = readFileSync(join(process.cwd(), "src/components/uploads/blob-upload.tsx"), "utf8")
  assert.match(uploadSource, /href="\/login\?next=%2Fdashboard"/)
  assert.match(uploadSource, />Sign in again<\/a>/)
})

test("Quick Add Gear approves only selected, named, non-duplicate products", () => {
  const categories = normalizeWebsiteGearCategories([
    {
      id: "camera-bodies",
      title: "Camera bodies",
      items: [{ id: "existing-camera", name: "Nikon Z8", description: "", imageUrl: "", retailer: "B&H Photo", url: "https://example.com/nikon-z8" }],
    },
  ])
  const result = addApprovedWebsiteGearItems(categories, [
    { approved: true, categoryId: "favorite-lenses", description: "Fast standard zoom", id: "review-1", imageUrl: "https://example.com/lens.jpg", name: "NIKKOR Z 24-70mm f/2.8 S", retailer: "B&H Photo", url: "https://example.com/lens" },
    { approved: false, categoryId: "travel-accessories", description: "Not selected", id: "review-2", imageUrl: "", name: "Travel tripod", retailer: "B&H Photo", url: "https://example.com/tripod" },
    { approved: true, categoryId: "camera-bodies", description: "Duplicate name", id: "review-3", imageUrl: "", name: "nikon z8", retailer: "B&H Photo", url: "https://example.com/another-z8" },
    { approved: true, categoryId: "camera-bodies", description: "Missing name", id: "review-4", imageUrl: "", name: "  ", retailer: "B&H Photo", url: "https://example.com/unnamed" },
  ], (categoryId, itemIndex) => `${categoryId}-test-${itemIndex}`)

  assert.equal(result.importedCount, 1)
  assert.deepEqual(result.categories[1].items[0], {
    description: "Fast standard zoom",
    id: "favorite-lenses-test-0",
    imageUrl: "https://example.com/lens.jpg",
    name: "NIKKOR Z 24-70mm f/2.8 S",
    retailer: "B&H Photo",
    url: "https://example.com/lens",
  })
  assert.equal(result.categories.flatMap((category) => category.items).some((item) => item.name === "Travel tripod"), false)
})

test("approved gear survives the website draft save and reload round trip", () => {
  const initialCategories = normalizeWebsiteGearCategories([])
  const approved = addApprovedWebsiteGearItems(initialCategories, [
    { approved: true, categoryId: "camera-bodies", description: "My primary body", id: "review-1", imageUrl: "https://example.com/z8.jpg", name: "Nikon Z8", retailer: "B&H Photo", url: "https://example.com/z8?affiliate=photographer" },
  ], () => "saved-camera")
  const savedDraft = JSON.parse(JSON.stringify({ gearCategories: approved.categories })) as { gearCategories: unknown }
  const reloadedCategories = normalizeWebsiteGearCategories(savedDraft.gearCategories)

  assert.equal(approved.importedCount, 1)
  assert.deepEqual(reloadedCategories[0].items[0], {
    description: "My primary body",
    id: "saved-camera",
    imageUrl: "https://example.com/z8.jpg",
    name: "Nikon Z8",
    retailer: "B&H Photo",
    url: "https://example.com/z8?affiliate=photographer",
  })
})

test("Quick Add Gear is surfaced once at the top of the What's in My Bag sidebar editor", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const gearEditorSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-gear-editor.tsx"), "utf8")
  const quickAddIndex = dashboardSource.indexOf('<WebsiteQuickAddGear')
  const sectionControlsIndex = dashboardSource.indexOf('data-website-editor-field="section"', quickAddIndex)
  const equipmentIndex = dashboardSource.indexOf(">Equipment</p>", quickAddIndex)

  assert.ok(quickAddIndex >= 0)
  assert.ok(sectionControlsIndex > quickAddIndex)
  assert.ok(equipmentIndex > sectionControlsIndex)
  assert.equal((dashboardSource.match(/<WebsiteQuickAddGear/g) ?? []).length, 1)
  assert.doesNotMatch(gearEditorSource, /variant === "panel" && \(\s*<WebsiteQuickAddGear/)
})

test("manual affiliate gear cards expose explicit upload and save confirmation", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const gearEditorSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-gear-editor.tsx"), "utf8")
  const canvasSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")
  const sectionEditorSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-section-editor.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.match(gearEditorSource, /onSave: \(categories: WebsiteGearCategory\[\]\) => Promise<void>/)
  assert.match(gearEditorSource, /Image uploaded\. Save this product to keep it\./)
  assert.match(gearEditorSource, /Uploading image…/)
  assert.match(gearEditorSource, /Saving product…/)
  assert.match(gearEditorSource, /Product saved/)
  assert.doesNotMatch(gearEditorSource, /placeholder="Product image URL"/)
  assert.doesNotMatch(gearEditorSource, /image link`\}/)
  assert.match(gearEditorSource, /await onSave\(categories\)/)
  assert.match(gearEditorSource, /Product not saved\. Fix/)
  assert.match(gearEditorSource, /PhotoView could not save it to your account/)
  assert.match(canvasSource, /onSave=\{\(gearCategories\) => saveWebsiteDraft\(\{ \.\.\.websiteSettings, gearCategories \}, \{ requireRemote: true \}\)\}/)
  assert.match(sectionEditorSource, /onSave=\{\(gearCategories\) => saveWebsiteDraft\(\{ \.\.\.websiteSettings, gearCategories \}, \{ requireRemote: true \}\)\}/)
  assert.match(dashboardSource, /saveWebsiteDraft=\{saveWebsiteDraft\}/)
  assert.match(helpSource, /click Save product on that card/)
})

test("published gear cards keep differently shaped product images inside a uniform thumbnail frame", () => {
  const gearGridSource = readFileSync(join(process.cwd(), "src/components/website/website-gear-grid.tsx"), "utf8")

  assert.match(gearGridSource, /relative overflow-hidden border-b border-black\/10 bg-white/)
  assert.match(gearGridSource, /itemSize === "small" \? "aspect-square" : "aspect-\[4\/3\]"/)
  assert.match(gearGridSource, /className="absolute inset-0 h-full w-full object-contain p-4"/)
})

test("What's in My Bag supports persisted small, medium, and large product cards", () => {
  const canvasSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")
  const gearGridSource = readFileSync(join(process.cwd(), "src/components/website/website-gear-grid.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.equal(normalizeWebsiteGearItemSize("small"), "small")
  assert.equal(normalizeWebsiteGearItemSize("large"), "large")
  assert.equal(normalizeWebsiteGearItemSize("unexpected"), "medium")
  assert.match(canvasSource, /aria-label="Gear item size"/)
  assert.match(gearGridSource, /itemSize === "small" \? "grid-cols-2 lg:grid-cols-4"/)
  assert.match(gearGridSource, /itemSize === "large" \? "grid-cols-1 lg:grid-cols-2"/)
  assert.match(previewSource, /itemSize=\{settings\.gearItemSize\}/)
})

test("new gear cards remain visible and Preview never falls through to stale sample content", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const gearEditorSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-gear-editor.tsx"), "utf8")
  const canvasSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.match(gearEditorSource, /data-website-gear-item=\{item\.id\}/)
  assert.match(gearEditorSource, /newItem\.scrollIntoView\(\{ behavior: "smooth", block: "nearest" \}\)/)
  assert.match(gearEditorSource, /focus\(\{ preventScroll: true \}\)/)
  assert.match(canvasSource, /saveWebsiteDraft\(websiteSettings, \{ requireRemote: true \}\)/)
  assert.match(dashboardSource, /saveWebsiteDraft\(websiteSettings, \{ requireRemote: true \}\)/)
  assert.doesNotMatch(canvasSource, /saveWebsiteDraft\(\)\.finally\(\(\) => window\.location\.assign\("\/website-preview"\)\)/)
  assert.match(previewSource, /Loading your saved website preview/)
  assert.match(previewSource, /cache: "no-store"/)
  assert.match(previewSource, /Preview could not be loaded/)
  assert.doesNotMatch(previewSource, /\.catch\(\(\) => \{[\s\S]{0,180}setGalleries\(seedGalleries\)/)
})

test("Template controls support a saved custom website background image", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const templateControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-controls.tsx"), "utf8")
  const builderSource = `${dashboardSource}\n${templateControlsSource}`
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.match(builderSource, /siteBackgroundImageUrl: string/)
  assert.match(builderSource, /siteBackgroundImageLibrary: string\[\]/)
  assert.match(builderSource, /Upload background/)
  assert.match(builderSource, /Saved backgrounds/)
  assert.match(builderSource, /Use solid color/)
  assert.match(builderSource, /Use saved background/)
  assert.match(builderSource, /website\/background\//)
  assert.match(builderSource, /Screen back image/)
  assert.match(builderSource, /Website background image brightness/)
  assert.match(builderSource, /siteBackgroundImageBrightness/)
  assert.match(builderSource, /siteBackgroundImageScreenBack/)
  assert.match(previewSource, /siteBackgroundImageScreenBack/)
  assert.match(helpSource, /Multiple website backgrounds/)
  assert.match(helpSource, /upload your own background image/)
  assert.match(helpSource, /saves up to 12 recent backgrounds/)
})

test("website background screening fades the image toward its fallback color", () => {
  assert.equal(normalizeWebsiteBackgroundScreenBack(-5), 0)
  assert.equal(normalizeWebsiteBackgroundScreenBack("45"), 45)
  assert.equal(normalizeWebsiteBackgroundScreenBack(150), 100)
  assert.equal(normalizeWebsiteBackgroundBrightness(0), 25)
  assert.equal(normalizeWebsiteBackgroundBrightness("135"), 135)
  assert.equal(normalizeWebsiteBackgroundBrightness(200), 175)

  const style = getWebsiteBackgroundStyle({
    backgroundColor: "#f4efe6",
    brightnessPercent: 75,
    imageUrl: "https://images.example/background.jpg",
    screenBackPercent: 40,
  })

  assert.equal(style.backgroundColor, "#f4efe6")
  assert.match(String(style.backgroundImage), /rgba\(244, 239, 230, 0\.4\)/)
  assert.match(String(style.backgroundImage), /rgba\(0, 0, 0, 0\.25\)/)
  assert.match(String(style.backgroundImage), /url\("https:\/\/images\.example\/background\.jpg"\)/)
})

test("website background library keeps active and recent images reusable", () => {
  assert.deepEqual(
    normalizeWebsiteBackgroundImageLibrary(
      ["https://images.example/one.jpg", "https://images.example/two.jpg", "https://images.example/one.jpg"],
      "https://images.example/active.jpg",
    ),
    [
      "https://images.example/active.jpg",
      "https://images.example/one.jpg",
      "https://images.example/two.jpg",
    ],
  )

  assert.equal(
    normalizeWebsiteBackgroundImageLibrary(
      Array.from({ length: 20 }, (_, index) => `https://images.example/${index}.jpg`),
    ).length,
    12,
  )
  assert.deepEqual(normalizeWebsiteBackgroundImageLibrary("not-an-array"), [])
})

test("deleting saved gear removes only the selected product and persists after reload", () => {
  const categories = normalizeWebsiteGearCategories([
    {
      id: "camera-bodies",
      title: "Camera bodies",
      items: [
        { id: "keep-camera", name: "Nikon Z8", description: "Keep", imageUrl: "", retailer: "B&H Photo", url: "https://example.com/z8" },
        { id: "delete-camera", name: "Nikon Z6 III", description: "Remove", imageUrl: "", retailer: "B&H Photo", url: "https://example.com/z6" },
      ],
    },
  ])
  const afterDeletion = removeWebsiteGearItem(categories, "camera-bodies", "delete-camera")
  const reloadedCategories = normalizeWebsiteGearCategories(JSON.parse(JSON.stringify(afterDeletion)))

  assert.deepEqual(reloadedCategories[0].items.map((item) => item.id), ["keep-camera"])
  assert.equal(reloadedCategories[1].items.length, 1)
  assert.equal(categories[0].items.length, 2)
})

test("website image frames clamp thickness and stay visible on full-width heroes", () => {
  const gold = getWebsiteImageFramePresentation("gold", 7)
  const thin = getWebsiteImageFramePresentation("thin", 99)
  const none = getWebsiteImageFramePresentation("none", 12)

  assert.equal(gold.thickness, 7)
  assert.equal(gold.style["--website-image-frame-thickness"], "7px")
  assert.equal(gold.style["--website-image-frame-color"], "#d8a84f")
  assert.match(gold.className, /website-image-frame/)
  assert.match(gold.style.boxShadow, /96, 66, 23/)
  assert.equal(thin.thickness, 16)
  assert.equal(none.thickness, 0)
  assert.equal(none.style["--website-image-frame-thickness"], "0px")
  assert.equal(none.style["--website-image-frame-color"], "transparent")
  assert.equal(none.style.boxShadow, "none")
})

test("website image frame sliders update continuously while they are dragged", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const templateControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-controls.tsx"), "utf8")
  const frameSliderInputHandlers = `${dashboardSource}\n${templateControlsSource}`.match(/const nextImageFrameThickness = Number\(event\.currentTarget\.value\)/g) ?? []

  assert.equal(frameSliderInputHandlers.length, 1)
  assert.doesNotMatch(dashboardSource, /const nextImageFrameThickness = Number\(event\.currentTarget\.value\)/)
  assert.match(templateControlsSource, /aria-label="Image frame line thickness"[\s\S]*?onInput=/)
})

test("website preview keeps overlay Hero media visible and falls back across saved image sources", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.match(previewSource, /window\.history\.scrollRestoration = "manual"/)
  assert.match(previewSource, /window\.scrollTo\(0, 0\)/)
  assert.match(previewSource, /md:!absolute md:inset-0/)
  assert.match(previewSource, /data-testid="website-preview-toolbar"/)
  assert.match(previewSource, /bg-\[#1f2a24\]/)
  assert.match(previewSource, /WebsiteHeroPreviewImage/)
  assert.match(previewSource, /onError=\{\(\) => setSourceIndex/)
  assert.match(dashboardSource, /const websiteBuilderStorageKey = `\$\{WEBSITE_BUILDER_STORAGE_KEY\}:\$\{workspaceSlug\}:\$\{activeWebsiteId \?\? "primary"\}`/)
  assert.match(dashboardSource, /const siteStorageKey = `\$\{SITE_STORAGE_KEY\}:\$\{workspaceSlug\}`/)
  assert.doesNotMatch(dashboardSource, /localStorage\.getItem\(WEBSITE_BUILDER_STORAGE_KEY\)/)
  assert.doesNotMatch(previewSource, /photoviewpro-website-builder-v1/)
})

test("all website Hero media reveals the selected site background instead of black letterboxing", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.match(dashboardSource, /data-website-edit-control="media"[\s\S]*overflow-hidden bg-transparent/)
  assert.match(dashboardSource, /Website Hero video paused while editing" className="absolute inset-0 bg-transparent"/)
  assert.doesNotMatch(dashboardSource, /scale-110 object-cover opacity-45 blur-2xl/)
  assert.match(previewSource, /overflow-hidden bg-transparent \$\{shapeClass\}/)
  assert.match(previewSource, /size-full bg-transparent object-contain/)
  assert.doesNotMatch(previewSource, /scale-110 object-cover opacity-45 blur-2xl/)
  assert.match(helpSource, /uncovered space uses the current website background color or background image instead of black/)
})

test("website builder page cards expose saved drag ordering and explicit save feedback", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const additionalPagesSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-additional-pages-menu.tsx"), "utf8")
  const editorCommonSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-section-editor-common.tsx"), "utf8")
  const builderSource = `${dashboardSource}\n${additionalPagesSource}\n${editorCommonSource}`
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const rulesSource = readFileSync(join(process.cwd(), "src/lib/website-builder-rules.ts"), "utf8")

  assert.match(builderSource, /data-website-page=\{page\.key\}/)
  assert.match(builderSource, /onSetDraggedPage\(page\.key\)/)
  assert.match(dashboardSource, /pageOrder: nextPageOrder/)
  assert.match(dashboardSource, /Unsaved changes/)
  assert.match(dashboardSource, /data-testid="website-builder-save-footer"/)
  assert.doesNotMatch(dashboardSource, /sticky bottom-0 z-10 flex shrink-0 items-center justify-between/)
  assert.match(dashboardSource, /Save changes/)
  assert.match(builderSource, /Show navigation link/)
  assert.match(builderSource, /Show at top/)
  assert.match(builderSource, /Show at bottom/)
  assert.match(builderSource, /Show at top and bottom/)
  assert.equal(normalizeWebsiteNavigationPlacement({ about: "both" }).about, "both")
  assert.equal(websiteNavigationPlacementIncludesTop("both"), true)
  assert.equal(websiteNavigationPlacementIncludesBottom("both"), true)
  assert.equal(websiteNavigationPlacementIncludesTop("bottom"), false)
  assert.equal(websiteNavigationPlacementIncludesBottom("top"), false)
  assert.match(previewSource, /websiteNavigationPlacementIncludesTop/)
  assert.match(previewSource, /websiteNavigationPlacementIncludesBottom/)
  assert.match(previewSource, /footerNavItems/)
  assert.match(previewSource, /https:\/\/photoview\.io\/terms/)
  assert.match(previewSource, /https:\/\/photoview\.io\/privacy/)
  assert.match(previewSource, /SUBSCRIBER_WEBSITE_CONTENT_NOTICE/)
  assert.match(previewSource, /aria-label="PhotoView\.io policies"/)
  assert.match(previewSource, />Terms<\/a>/)
  assert.match(previewSource, />Privacy<\/a>/)
  assert.match(previewSource, /Created with PhotoView\.io/)
  assert.match(rulesSource, /DEFAULT_WEBSITE_NAVIGATION_PLACEMENT/)
  assert.match(rulesSource, /sole responsibility of the subscriber/)
})

test("website builder normalizes loaded settings before recording the saved snapshot", () => {
  const dashboardSource = readWebsiteBuilderImplementation()

  assert.match(
    dashboardSource,
    /localWebsiteSettings = normalizeWebsiteSettingsForGalleries\([\s\S]*?setWebsiteSettings\(localWebsiteSettings\)[\s\S]*?setSavedWebsiteSettingsSnapshot\(JSON\.stringify\(localWebsiteSettings\)\)/,
  )
  assert.match(
    dashboardSource,
    /const nextSettings = normalizeWebsiteSettingsForGalleries\([\s\S]*?setWebsiteSettings\(nextSettings\)[\s\S]*?setSavedWebsiteSettingsSnapshot\(JSON\.stringify\(nextSettings\)\)/,
  )
  assert.match(
    dashboardSource,
    /setWebsiteSettings\(\(current\) => normalizeWebsiteSettingsForGalleries\(current, galleries\)\)/,
  )
})

test("Copyright and DMCA policy exposes the designated agent and complete notice process", () => {
  const copyrightSource = readFileSync(join(process.cwd(), "src/app/copyright/page.tsx"), "utf8")
  const termsSource = readFileSync(join(process.cwd(), "src/app/terms/page.tsx"), "utf8")
  const footerSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const operationsSource = readFileSync(join(process.cwd(), "docs/DMCA-NOTICE-OPERATIONS.md"), "utf8")
  const responseTemplatesSource = readFileSync(join(process.cwd(), "docs/DMCA-RESPONSE-TEMPLATES.md"), "utf8")
  const aiHelpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.match(copyrightSource, /Mindful Guidance, LLC d\/b\/a PhotoView\.io/)
  assert.match(copyrightSource, /750 North Ocean Blvd, Suite 1410/)
  assert.match(copyrightSource, /508-343-0003/)
  assert.match(copyrightSource, /support@photoview\.io/)
  assert.match(copyrightSource, /DMCA-1075905/)
  assert.match(copyrightSource, /Submitting a copyright takedown notice/)
  assert.match(copyrightSource, /Submitting a counter-notice/)
  assert.match(copyrightSource, /not less than 10 and not more than 14 business days/)
  assert.match(copyrightSource, /Repeat infringement/)
  assert.match(copyrightSource, /Standard technical measures/)
  assert.match(copyrightSource, /https:\/\/www\.copyright\.gov\/dmca-directory\//)
  assert.match(termsSource, /Read the Copyright &amp; DMCA Policy/)
  assert.match(termsSource, /standard technical measures/)
  assert.match(footerSource, /aria-label="PhotoView\.io policies"/)
  assert.match(footerSource, />Copyright &amp; DMCA<\/a>/)
  assert.match(operationsSource, /Registration status: Active as of July 20, 2026/)
  assert.match(operationsSource, /U\.S\. Copyright Office registration number: DMCA-1075905/)
  assert.match(responseTemplatesSource, /Acknowledge receipt/)
  assert.match(responseTemplatesSource, /Forward a counter-notice to the claimant/)
  assert.match(aiHelpSource, /Copyright complaints and DMCA notices/)
  assert.match(aiHelpSource, /Do not use the Bug\/Feature Request form for a legal notice/)
})

test("website Hero video changes restore an off-screen dashboard viewport", () => {
  const dashboardSource = readWebsiteBuilderImplementation()

  assert.match(dashboardSource, /function restoreDashboardViewportAfterLayoutChange\(\)/)
  assert.match(dashboardSource, /main\.getBoundingClientRect\(\)\.bottom <= 0/)
  assert.match(dashboardSource, /window\.scrollTo\(\{ behavior: "auto", left: 0, top: 0 \}\)/)
  assert.equal((dashboardSource.match(/restoreDashboardViewportAfterLayoutChange\(\)/g) ?? []).length, 5)
})

test("Tours choose safe website walkthroughs and keep destinations deterministic", () => {
  assert.equal(classifyWebsiteWalkthroughGoal("Help me add my cameras and favorite lenses"), "gear")
  assert.equal(classifyWebsiteWalkthroughGoal("I need to connect my custom domain"), "custom-domain")
  assert.equal(classifyWebsiteWalkthroughGoal("I need to get my website ready to go live"), "publish")
  assert.equal(classifyWebsiteWalkthroughGoal("Make my opening headline and hero image better"), "homepage")
  assert.equal(classifyWebsiteWalkthroughGoal("Help me run an automatic Instagram campaign"), "social-campaign")
  assert.equal(classifyWebsiteWalkthroughGoal("Show me how to embed a gallery on my existing website"), "embed")
  assert.equal(classifyWebsiteWalkthroughGoal("How do I add a lead capture form to my website?"), "lead-capture")
  assert.equal(classifyWebsiteWalkthroughGoal("Show me the latest feature roundup"), "whats-new")

  const leadCaptureTour = getWebsiteWalkthrough("lead-capture")
  assert.equal(leadCaptureTour.title, "How to add a lead capture form to your website")
  assert.equal(leadCaptureTour.steps.length, 6)
  assert.deepEqual(leadCaptureTour.steps[0].destination, { kind: "email-signup" })
  assert.deepEqual(leadCaptureTour.steps[4].destination, { kind: "preview" })
  assert.match(leadCaptureTour.steps.map((step) => step.description).join(" "), /Mailchimp/)
  assert.match(leadCaptureTour.steps.map((step) => step.description).join(" "), /provider—not PhotoView/)

  const walkthrough = getWebsiteWalkthrough("gear")
  assert.equal(walkthrough.steps[1].destination.kind, "section")
  assert.deepEqual(walkthrough.steps[1].destination, {
    control: "content",
    kind: "section",
    sectionKey: "page:gear",
  })
  assert.match(getWebsiteEditHint("Featured work", "headline").description, /Featured work → Headline/)

  const socialCampaignTour = getWebsiteWalkthrough("social-campaign")
  assert.equal(socialCampaignTour.steps.length, 8)
  assert.deepEqual(socialCampaignTour.steps[0].destination, { kind: "scheduler" })
  assert.match(socialCampaignTour.steps.map((step) => step.description).join(" "), /Save plan.*never sends|Save plan.*draft/)

  const embedTour = getWebsiteWalkthrough("embed")
  assert.equal(embedTour.steps.length, 8)
  assert.deepEqual(embedTour.steps[0].destination, { kind: "settings", tab: "imports" })
  assert.ok(embedTour.steps.slice(1).every((step) => step.destination.kind === "settings" && step.destination.tab === "sharing"))
  assert.match(embedTour.steps.map((step) => step.description).join(" "), /up to 12 routes/)
  assert.match(embedTour.steps.map((step) => step.description).join(" "), /New embed/)
  assert.match(embedTour.steps.map((step) => step.description).join(" "), /Copy embed code/)
  assert.match(embedTour.steps.map((step) => step.description).join(" "), /Custom Liquid/)
  assert.match(embedTour.steps.map((step) => step.description).join(" "), /without repasting code/)

  const customDomainTour = getWebsiteWalkthrough("custom-domain")
  assert.equal(customDomainTour.steps.length, 8)
  assert.ok(customDomainTour.steps.every((step) => step.destination.kind === "address"))
  assert.match(customDomainTour.steps.map((step) => step.description).join(" "), /Set up automatically/)
  assert.match(customDomainTour.steps.map((step) => step.description).join(" "), /MX, SPF, DKIM/)
  assert.match(customDomainTour.steps.map((step) => step.description).join(" "), /up to 48 hours/)

  const whatsNewTour = getWebsiteWalkthrough("whats-new")
  assert.equal(whatsNewTour.steps.length, 17)
  assert.deepEqual(whatsNewTour.steps[0].destination, { kind: "panel", panel: "library" })
  assert.deepEqual(whatsNewTour.steps[1].destination, { kind: "panel", panel: "website" })
  assert.deepEqual(whatsNewTour.steps[2].destination, { kind: "email-signup" })
  assert.deepEqual(whatsNewTour.steps[3].destination, { kind: "address" })
  assert.deepEqual(whatsNewTour.steps[4].destination, { kind: "settings", tab: "imports" })
  assert.deepEqual(whatsNewTour.steps[5].destination, { kind: "settings", tab: "imports" })
  assert.deepEqual(whatsNewTour.steps[6].destination, { control: "media", kind: "section", sectionKey: "page:about" })
  assert.deepEqual(whatsNewTour.steps[7].destination, { kind: "settings", tab: "imports" })
  assert.match(whatsNewTour.steps[3].description, /detects many DNS providers/)
  assert.match(whatsNewTour.steps[4].description, /up to 50 MB/)
  assert.match(whatsNewTour.steps.map((step) => step.description).join(" "), /About media.*MP4 or MOV/)
  assert.match(whatsNewTour.steps.map((step) => step.description).join(" "), /up to 12 named routes/)
  assert.match(whatsNewTour.steps.map((step) => step.description).join(" "), /save up to 12 website background images/i)
  assert.match(whatsNewTour.steps.map((step) => step.description).join(" "), /choose None to remove the gold box/)
  assert.match(whatsNewTour.steps.map((step) => step.description).join(" "), /six-digit email verification codes/)
})

test("Settings help, tooltips, and the guided tour cover every Settings page", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const settingsTour = getWebsiteWalkthrough("settings-overview")
  const startHereTour = getWebsiteWalkthrough("start-here")
  const tourTabs = settingsTour.steps.flatMap((step) => step.destination.kind === "settings" ? [step.destination.tab] : [])

  assert.equal(settingsTabs.length, 11)
  assert.deepEqual(tourTabs, settingsTabs.map((tab) => tab.id))
  assert.ok(settingsTabs.every((tab) => tab.help.length >= 80))
  assert.ok(settingsTabs.every((tab) => tab.helpQuestion.endsWith("?")))
  assert.match(dashboardSource, /title=\{`\$\{tab\.label\}: \$\{tab\.description\}`\}/)
  assert.match(dashboardSource, /\{activeSettingsTab\.help\}/)
  assert.match(dashboardSource, /activeSettingsTab\.helpQuestion/)
  assert.match(dashboardSource, /Take a guided tour, including Start Here for new subscribers/)
  assert.match(settingsTour.steps.find((step) => step.id === "settings-imports")?.description ?? "", /Adobe Bridge/)
  assert.match(startHereTour.steps.find((step) => step.id === "start-imports")?.description ?? "", /Lightroom, Adobe Bridge, Phone, Smart Folders, SmugMug Import, or Photo Upload/)
})

test("AI Help recognizes every subscriber feature family and preserves verified answers", () => {
  const helpRouteSource = readFileSync(join(process.cwd(), "src/app/api/ai/help/route.ts"), "utf8")
  const helpDialogSource = readFileSync(join(process.cwd(), "src/components/ai/ask-ai-help.tsx"), "utf8")
  const dashboardSource = readWebsiteBuilderImplementation()
  const templateControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-controls.tsx"), "utf8")
  const featureQuestions: Array<[question: string, expectedTitle: string]> = [
    ["Where should a new subscriber start?", "Getting started"],
    ["How do I organize all photos in Library?", "Library organization"],
    ["How do I search and filter hidden photos?", "Searching and filtering photos"],
    ["How do I add tags trips location and camera metadata?", "Tags, categories, trips, and metadata"],
    ["How do I bulk edit selected photos?", "Bulk library actions"],
    ["How do I permanently delete a portfolio?", "Deleting photos and portfolios"],
    ["How do I rename a portfolio?", "Renaming portfolios and galleries"],
    ["How do I create a gallery and move portfolios into it?", "Creating portfolios"],
    ["Can I upload MP4 or MOV video?", "Uploading photos and video"],
    ["How do I set a portfolio cover image?", "Portfolio cover images"],
    ["How do I drag photos into a new order?", "Photo order"],
    ["How do I hide a photo without deleting it?", "Hiding and showing photos"],
    ["How do I show captions instead of file names?", "Captions and file names"],
    ["How do I remove the file name from the displayed images?", "Captions and file names"],
    ["How do I disable file names on every website image on desktop and mobile?", "Website-wide photo file names"],
    ["How do I show location and notes in the info pane?", "Info pane"],
    ["How do visitors swipe photos on a phone?", "Mobile viewing"],
    ["How do I import photos from my phone?", "Mobile importing"],
    ["How do I create, send, and install a mobile companion link?", "Mobile companion links"],
    ["How do I control portfolio access, downloads, covers, and watermarks?", "Portfolio access and visitor controls"],
    ["How do I share a secure portfolio link or QR code?", "Sharing portfolios and photos"],
    ["How do I schedule an automated social campaign?", "Running an automated social media campaign"],
    ["Can I embed galleries or portfolios on an external web page?", "Embedding portfolios"],
    ["Can I make the Scroll Stack portfolio block shorter so it wastes less space?", "Scroll Stack portfolio cards"],
    ["How do I remove the gold box around my hero image?", "Website image frames"],
    ["How do I build and publish my photographer website?", "Building a photographer website"],
    ["How do I create an Accordion story and what does Origin mean?", "Accordion story"],
    ["How do I save and switch among multiple website backgrounds?", "Multiple website backgrounds"],
    ["What features were added in the August 2026 release?", "August 2026 feature roundup"],
    ["Where do I add my social profile handles?", "Social Settings"],
    ["How do I upload my own custom watermark?", "Watermarks"],
    ["How do I dim my homepage hero video?", "Homepage design"],
    ["How do I choose a gallery template and layout?", "Templates and layout"],
    ["How do I import from Lightroom Smart Folders or SmugMug?", "Imports"],
    ["How does AI help curate my portfolio?", "AI curation help"],
    ["How do I write social sharing copy?", "Social Sharing Assistant"],
    ["How do I report a bug with a screenshot?", "Sending feedback or reporting a bug"],
    ["Where do I send a DMCA takedown notice?", "Copyright complaints and DMCA notices"],
    ["How do I change my plan payment card or billing?", "Account and billing"],
    ["How do referral storage bonuses work?", "Referral storage bonuses"],
    ["What files count toward my storage usage?", "Storage usage"],
  ]

  for (const [question, expectedTitle] of featureQuestions) {
    assert.equal(findRelevantAiHelpTopics(question, 1)[0]?.title, expectedTitle, question)
    const canonicalTopic = findCanonicalAiHelpTopic(question)
    assert.equal(canonicalTopic?.title, expectedTitle, `Verified route: ${question}`)
    assert.match(formatAiHelpTopicAnswer(canonicalTopic!), new RegExp(`^${expectedTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:`))
  }

  assert.match(helpRouteSource, /mode: "verified"/)
  assert.match(helpRouteSource, /findCanonicalAiHelpTopic/)
  assert.match(helpRouteSource, /Always return 2 to 4 short numbered steps/)
  assert.match(helpRouteSource, /normalizeAiHelpStepAnswer/)
  assert.match(helpDialogSource, /How do I embed portfolios on another website\?/)
  assert.match(helpDialogSource, /Simple steps/)
  assert.match(helpDialogSource, /external website embeds/)
  assert.match(dashboardSource, /Create another independent embed setup for a consumer page, Shopify page/)
  assert.match(dashboardSource, /Copy the live iframe for an external site, Shopify Custom Liquid section/)
  assert.match(dashboardSource, /Copy one watcher command for all saved Smart Folder routes/)
  assert.match(templateControlsSource, /Remove the gold box, border, mat, or shadow from the Hero and other website images/)
  assert.match(getWebsiteEditHint("Hero", "media").description, /Template controls → Image frame/)
  assert.match(formatAiHelpTopicAnswer(findCanonicalAiHelpTopic("How can I update image embeds on several Shopify sites from one dashboard?")!), /central image dashboard/)
  assert.match(formatAiHelpTopicAnswer(findCanonicalAiHelpTopic("Which photo is my portfolio cover?")!), /red border and a red Cover badge/)
  assert.match(formatAiHelpTopicAnswer(findCanonicalAiHelpTopic("How do I remove the gold box around my hero image?")!), /Image frame, choose None/)

  const [galleryTemplateMatch] = rankAiHelpRecipes("In Settings > Design, I select a Gallery Template (Sidecar Browse, for example). But I don't see that template presented anywhere. What am I missing?")
  assert.equal(galleryTemplateMatch?.recipe.id, "gallery-presentation-template")
  assert.match(formatAiHelpRecipeAnswer(galleryTemplateMatch!.recipe), /Live gallery preview/)
  assert.match(formatAiHelpRecipeAnswer(galleryTemplateMatch!.recipe), /public portfolio grid/)

  const [websiteTemplateMatch] = rankAiHelpRecipes("How do I change my website template and layout?")
  assert.equal(websiteTemplateMatch?.recipe.id, "choose-template")
  assert.match(formatAiHelpRecipeAnswer(websiteTemplateMatch!.recipe), /Open My Website/)
  assert.match(formatAiHelpTopicAnswer(findCanonicalAiHelpTopic("How do I remove the file name from the displayed images?")!), /Settings, choose Portfolio/)
  assert.match(formatAiHelpTopicAnswer(findCanonicalAiHelpTopic("How do I remove the file name from the displayed images?")!), /Photo display text.*Clear all three choices/)
  assert.match(formatAiHelpTopicAnswer(findCanonicalAiHelpTopic("How do I disable file names on every website image on desktop and mobile?")!), /Template controls/)
  assert.match(formatAiHelpTopicAnswer(findCanonicalAiHelpTopic("How do I disable file names on every website image on desktop and mobile?")!), /save and publish/)
})

test("AI Help has short task recipes for every subscriber feature family", () => {
  const helpRouteSource = readFileSync(join(process.cwd(), "src/app/api/ai/help/route.ts"), "utf8")
  const coveredTopics = new Set(subscriberFeatureHelpCoverage.map(({ topic }) => topic))

  assert.ok(aiHelpRecipes.length >= aiHelpTopics.length)
  assert.deepEqual(
    aiHelpTopics.filter((topic) => !coveredTopics.has(topic.title)).map((topic) => topic.title),
    [],
  )

  for (const recipe of aiHelpRecipes) {
    assert.match(recipe.id, /^[a-z0-9-]+$/)
    assert.ok(recipe.questions.length > 0, `${recipe.id} needs a subscriber question`)
    assert.ok(recipe.steps.length >= 2 && recipe.steps.length <= 4, `${recipe.id} must use 2–4 steps`)
    assert.ok(recipe.steps.every((step) => step.split(/\s+/).length <= 18), `${recipe.id} has a long step`)
    assert.equal(findAiHelpRecipe(`How do I ${recipe.questions[0]}?`)?.id, recipe.id, recipe.id)
    assert.match(formatAiHelpRecipeAnswer(recipe), /^1\. /)
    assert.doesNotMatch(formatAiHelpRecipeAnswer(recipe), /\*\*|^#|^Answer:/m)
  }

  assert.match(helpRouteSource, /findAiHelpRecipe/)
  assert.match(helpRouteSource, /formatAiHelpRecipeAnswer/)
  assert.ok(helpRouteSource.indexOf("findAiHelpRecipe") < helpRouteSource.indexOf("findCanonicalAiHelpTopic"))
})

test("visitor-facing photo labels honor Title, Caption, File name, and Nothing everywhere", () => {
  const photo = {
    caption: "Industrial color study",
    fileName: "Sloss-4.jpg",
    title: "Sloss Furnaces at dusk",
  } as PortfolioPhoto
  const storySource = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.equal(getPortfolioPhotoDisplayLabel({ photoLabelMode: "caption" }, photo), "Industrial color study")
  assert.equal(getPortfolioPhotoDisplayLabel({ photoLabelMode: "title" }, photo), "Sloss Furnaces at dusk")
  assert.equal(getPortfolioPhotoDisplayLabel({ photoLabelMode: "file-name" }, photo), "Sloss-4.jpg")
  assert.equal(getPortfolioPhotoDisplayLabel({ photoLabelMode: "none" }, photo), "")
  assert.equal(
    getPortfolioPhotoDisplayLabel({ photoLabelFields: ["title", "caption", "file-name"] }, photo),
    "Sloss Furnaces at dusk · Industrial color study · Sloss-4.jpg",
  )
  assert.equal(getPortfolioPhotoDisplayLabel({ photoLabelFields: [] }, photo), "")
  assert.equal(getWebsitePhotoDisplayLabel({ photoLabelMode: "file-name" }, photo, false), "Sloss-4.jpg")
  assert.equal(getWebsitePhotoDisplayLabel({ photoLabelMode: "file-name" }, photo, true), "")
  assert.equal(getWebsitePhotoDisplayLabel({ photoLabelMode: "caption" }, photo, true), "Industrial color study")
  assert.equal(
    getWebsitePhotoDisplayLabel({ photoLabelFields: ["title", "file-name"] }, photo, true),
    "Sloss Furnaces at dusk",
  )
  assert.match(storySource, /story\.summary \? <p/)
  assert.doesNotMatch(storySource, /story\.photos\[0\]\?\.title && story\.photos\[0\]\.title !== story\.name/)
  assert.match(dashboardSource, /summary: getWebsitePhotoDisplayLabel\(gallery, coverPhoto, websiteSettings\.hideWebsitePhotoFileNames\)/)
  assert.match(previewSource, /summary: getWebsitePhotoDisplayLabel\(gallery, coverPhoto, settings\.hideWebsitePhotoFileNames\)/)
  assert.match(dashboardSource, /getWebsiteGalleryPhotoItems=\{\(gallery\) => getWebsiteGalleryPhotoItems\(gallery, websiteSettings\.hideWebsitePhotoFileNames\)\}/)
  assert.match(previewSource, /photo\.displayLabel/)
})

test("website-wide right-click protection covers every portfolio image", () => {
  const controlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-controls.tsx"), "utf8")
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const galleryPageSource = readFileSync(join(process.cwd(), "src/app/g/[...galleryPath]/page.tsx"), "utf8")
  const publicGallerySource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const tutorialSource = readFileSync(join(process.cwd(), "src/data/product-tutorials.ts"), "utf8")

  assert.match(controlsSource, /Prevent right click to copy image/)
  assert.match(controlsSource, /onUpdate\(\{ preventImageRightClick: event\.target\.checked \}\)/)
  assert.match(controlsSource, /cannot prevent screenshots or determined downloads/)
  assert.match(dashboardSource, /preventImageRightClick: false/)
  assert.match(dashboardSource, /typeof parsedSettings\.preventImageRightClick === "boolean"/)
  assert.match(previewSource, /data-prevent-image-right-click=\{settings\.preventImageRightClick \? "true" : undefined\}/)
  assert.match(previewSource, /event\.target instanceof HTMLImageElement/)
  assert.match(previewSource, /event\.preventDefault\(\)/)
  assert.match(galleryPageSource, /getPublishedWebsiteImageProtection\(gallery\.workspaceSlug\)/)
  assert.match(galleryPageSource, /preventImageRightClick=\{preventImageRightClick\}/)
  assert.match(publicGallerySource, /data-prevent-image-right-click=\{preventImageRightClick \? "true" : undefined\}/)
  assert.match(publicGallerySource, /preventImageRightClick && event\.target instanceof HTMLImageElement/)
  assert.match(controlsSource, /onUpdate\(\{ hidePhotoNavigationButtons: event\.target\.checked \}\)/)
  assert.match(controlsSource, /Desktop left\/right arrow keys and mobile swiping continue to work/)
  assert.match(dashboardSource, /hidePhotoNavigationButtons: false/)
  assert.match(dashboardSource, /typeof parsedSettings\.hidePhotoNavigationButtons === "boolean"/)
  assert.match(galleryPageSource, /getPublishedWebsitePhotoNavigationPreference\(gallery\.workspaceSlug\)/)
  assert.match(galleryPageSource, /hidePhotoNavigationButtons=\{hidePhotoNavigationButtons\}/)
  assert.match(publicGallerySource, /itemCount > 1 && !hidePhotoNavigationButtons/)
  assert.match(publicGallerySource, /event\.key === "ArrowLeft"/)
  assert.match(publicGallerySource, /event\.key === "ArrowRight"/)
  assert.match(publicGallerySource, /onTouchEnd=\{handleViewerTouchEnd\}/)
  assert.match(publicGallerySource, /touchAction: "pan-x pan-y pinch-zoom"/)
  assert.match(helpSource, /title: "Prevent right-click image saving"/)
  assert.match(tutorialSource, /Discourage right-click image saving/)
})

test("feedback launcher stays available when dashboard controls occupy the lower-left corner", () => {
  const feedbackSource = readFileSync(join(process.cwd(), "src/components/feedback/subscriber-feedback.tsx"), "utf8")
  const shortcutSource = readFileSync(join(process.cwd(), "src/components/feedback/subscriber-shortcut-tray.tsx"), "utf8")
  const globalStyles = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8")

  assert.match(feedbackSource, /<SubscriberShortcutTray/)
  assert.match(shortcutSource, /subscriber-floating-shortcut--feedback/)
  assert.match(shortcutSource, /subscriber-floating-shortcut--referral/)
  assert.match(shortcutSource, /aria-label="Open PhotoView shortcuts"/)
  assert.match(globalStyles, /data-dashboard-panel="website"[^}]*subscriber-floating-shortcut-tray[^{]*\{[^}]*right: 1rem/)
  assert.match(globalStyles, /data-portfolio-menu-open="true"[^}]*subscriber-floating-shortcut-tray[^{]*\{[^}]*right: 1rem/)
  assert.doesNotMatch(globalStyles, /subscriber-floating-shortcut[^}]*display: none/)
})

test("Lightroom guidance and plugin support beginner-friendly new and existing portfolio imports", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const importRouteSource = readFileSync(join(process.cwd(), "src/app/api/lightroom/import/route.ts"), "utf8")
  const initiateRouteSource = readFileSync(join(process.cwd(), "src/app/api/lightroom/import/initiate/route.ts"), "utf8")
  const finalizeRouteSource = readFileSync(join(process.cwd(), "src/app/api/lightroom/import/finalize/route.ts"), "utf8")
  const versionRouteSource = readFileSync(join(process.cwd(), "src/app/api/lightroom/plugin-version/route.ts"), "utf8")
  const versionSource = readFileSync(join(process.cwd(), "src/lib/lightroom-plugin-version.ts"), "utf8")
  const importHandlerSource = readFileSync(join(process.cwd(), "src/lib/photo-import-handler.ts"), "utf8")
  const lightroomPluginSource = readFileSync(join(process.cwd(), "lightroom/PhotoViewIo.lrplugin/PhotoViewIoExportServiceProvider.lua"), "utf8")
  const lightroomInfoSource = readFileSync(join(process.cwd(), "lightroom/PhotoViewIo.lrplugin/Info.lua"), "utf8")
  const aiHelpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.match(dashboardSource, /What is an endpoint\?/)
  assert.match(dashboardSource, /Download plugin/)
  assert.match(dashboardSource, /No Adobe developer account is required\./)
  assert.match(dashboardSource, /“API key” and “private key” mean this same subscriber-specific key/)
  assert.match(dashboardSource, /Private import key copied successfully\./)
  assert.match(dashboardSource, /lightroomCopyStatus === "key-copied" \? "Copied" : "Copy"/)
  assert.match(dashboardSource, /Private import key generated\. Click Copy, then paste it into Lightroom Classic\./)
  assert.match(dashboardSource, /lightroomKeyStatus === "generating"/)
  assert.match(dashboardSource, /placeholder="pvp_imp\.\.\."/)
  assert.match(dashboardSource, /Client ID/)
  assert.match(dashboardSource, /Not required\./)
  assert.match(aiHelpSource, /No Adobe developer account, Adobe API key, Adobe private key, or client ID is required\./)
  assert.match(dashboardSource, /Lightroom import workflow/)
  assert.match(dashboardSource, /Create a new portfolio/)
  assert.match(dashboardSource, /Add to an existing portfolio/)
  assert.match(dashboardSource, /Each rendered image can be up to 50 MB/)
  assert.match(dashboardSource, /Current release:/)
  assert.match(dashboardSource, /Lightroom retains the saved API URL, private import key, destination, and export settings/)
  assert.match(importRouteSource, /export async function GET/)
  assert.match(initiateRouteSource, /initiateDirectLightroomImport/)
  assert.match(finalizeRouteSource, /finalizeDirectLightroomImport/)
  assert.match(versionRouteSource, /LATEST_LIGHTROOM_PLUGIN_VERSION/)
  assert.match(versionRouteSource, /Cache-Control/)
  assert.match(versionSource, /0\.4\.0\.3/)
  assert.match(importHandlerSource, /LIGHTROOM_IMPORT_MAX_BYTES = 50 \* 1024 \*\* 2/)
  assert.match(importHandlerSource, /createDirectPhotoUpload/)
  assert.match(importHandlerSource, /getPhotoObjectBytes/)
  assert.match(importHandlerSource, /listImportPortfolios/)
  assert.match(importHandlerSource, /selected portfolio no longer exists/)
  assert.match(lightroomPluginSource, /Refresh portfolios/)
  assert.match(lightroomPluginSource, /destinationMode/)
  assert.match(lightroomPluginSource, /existingGallerySlug/)
  assert.match(lightroomPluginSource, /default = "https:\/\/photoview\.io"/)
  assert.match(lightroomPluginSource, /isAllowedBaseUrl/)
  assert.match(lightroomPluginSource, /local function decodeJson/)
  assert.match(lightroomPluginSource, /MAX_LIGHTROOM_IMAGE_BYTES = 50 \* 1024 \* 1024/)
  assert.match(lightroomPluginSource, /endpointUrl \.\. "\/initiate"/)
  assert.match(lightroomPluginSource, /endpointUrl \.\. "\/finalize"/)
  assert.match(lightroomPluginSource, /"PUT"/)
  assert.match(lightroomPluginSource, /CURRENT_PLUGIN_VERSION = "0\.4\.0\.3"/)
  assert.match(lightroomPluginSource, /propertyTable\.portfolioRefreshStarted = true\s+refreshPortfolios\(propertyTable\)/)
  assert.match(lightroomInfoSource, /LrExportServiceProvider/)
  assert.doesNotMatch(lightroomInfoSource, /LrPublishServiceProvider/)
  assert.match(lightroomPluginSource, /local isPublishOperation = propertyTable\.LR_isExportForPublish == true/)
  assert.match(lightroomPluginSource, /exportServiceProvider\.supportsIncrementalPublish = true/)
  assert.match(lightroomPluginSource, /publishedPhotoId = rendition\.publishedPhotoId or ""/)
  assert.match(lightroomPluginSource, /if isPublishOperation and type\(rendition\.recordPublishedPhotoId\) == "function" then\s+rendition:recordPublishedPhotoId\(result\)/)
  assert.match(lightroomPluginSource, /deletePhotosFromPublishedCollection/)
  assert.match(importRouteSource, /export async function DELETE/)
  assert.match(importHandlerSource, /deleteLightroomPublishedPhotos/)
  assert.match(importHandlerSource, /replacePhotoId: replacement\?\.id/)
  assert.match(importHandlerSource, /findLightroomReplacementPhoto/)
  assert.match(importHandlerSource, /sortOrder: replacementPhoto\?\.sortOrder/)
  assert.match(lightroomPluginSource, /checkForPluginUpdate/)
  assert.match(lightroomPluginSource, /Download update/)
  assert.match(lightroomPluginSource, /openUrlInBrowser/)
  assert.match(lightroomPluginSource, /Updating keeps the saved API URL, private key, destination, and Lightroom export settings/)
  assert.doesNotMatch(lightroomPluginSource, /import "LrJson"/)
  assert.match(lightroomPluginSource, /Client name \(optional\)/)
  assert.match(lightroomPluginSource, /Why files failed:/)
  assert.match(aiHelpSource, /Each rendered Lightroom image can be up to 50 MB/)
  assert.match(aiHelpSource, /On macOS it looks like a single file or plug-in icon/)
  assert.match(dashboardSource, /You do not need to open it or find <code>Info\.lua<\/code> yourself/)
  assert.match(dashboardSource, /select the <code>PhotoViewIo\.lrplugin<\/code> item itself/)
})

test("Featured Work supports descriptive copy without changing legacy website settings", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const modelSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-builder-model.ts"), "utf8")
  const canvasSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.match(modelSource, /featuredWorkBody: string/)
  assert.match(dashboardSource, /featuredWorkBody: ""/)
  assert.match(dashboardSource, /\.\.\.current\.pageCopy,[\s\S]*?\.\.\.parsedSettings\.pageCopy/)
  assert.match(dashboardSource, /case "home:featuredPortfolio":[\s\S]*?featuredWorkBody/)
  assert.match(canvasSource, /websiteSettings\.pageCopy\.featuredWorkBody/)
  assert.match(previewSource, /settings\.pageCopy\.featuredWorkBody/)
})

test("subscriber-facing social configuration is consistently named Social Settings", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const modelSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard-model.ts"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const schedulerSource = readFileSync(join(process.cwd(), "src/components/social/social-scheduler.tsx"), "utf8")

  assert.match(modelSource, /label: "Social Settings"/)
  assert.match(dashboardSource, /isSaving \? "Saving…" : isSaved \? "Saved" : hasError \? "Try again" : "Save"/)
  assert.match(helpSource, /title: "Social Settings"/)
  assert.match(schedulerSource, /Add them in Social Settings first/)
  assert.doesNotMatch(dashboardSource, /Setup tab|Add social accounts in Setup|Social buttons from Setup/)
})

test("marketing, Tours, and AI Help explain the complete social campaign workflow", () => {
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const toursSource = readFileSync(join(process.cwd(), "src/lib/website-walkthroughs.ts"), "utf8")

  assert.match(homepageSource, /Social campaign studio/)
  assert.match(homepageSource, /Turn one portfolio into a complete social campaign\./)
  assert.doesNotMatch(homepageSource, /social-campaign-studio\.png/)
  assert.match(homepageSource, /SiFacebook/)
  assert.match(homepageSource, /SiInstagram/)
  assert.match(homepageSource, /Start your free trial/)
  assert.match(homepageSource, /Facebook Pages and Instagram Professional accounts/)
  assert.match(toursSource, /Run a social campaign/)
  assert.match(toursSource, /Review every prepared post/)
  assert.match(helpSource, /Running an automated social media campaign/)
  assert.match(helpSource, /Save plan stores the campaign as a draft and never publishes anything/)
  assert.match(helpSource, /Recent delivery activity shows pending, processing, published, failed, retried, or canceled deliveries/)
  for (const question of [
    "How do I run an automated social media campaign?",
    "How do I connect multiple Facebook and Instagram accounts?",
    "What happens if a scheduled social post fails?",
    "How do I pause or repeat my campaign?",
  ]) {
    assert.equal(findRelevantAiHelpTopics(question, 1)[0]?.title, "Running an automated social media campaign")
  }
})

test("homepage previews website templates between its introduction and feature cards", () => {
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")
  const heroSource = readFileSync(join(process.cwd(), "src/components/site/home-hero.tsx"), "utf8")
  const rulesSource = readFileSync(join(process.cwd(), "src/lib/website-builder-rules.ts"), "utf8")
  const introductionIndex = homepageSource.indexOf("A portfolio home built around the photographs themselves.")
  const templatesIndex = homepageSource.indexOf('aria-label="Website template previews"')
  const featuresIndex = homepageSource.indexOf("featureCards.map")

  assert.ok(introductionIndex >= 0)
  assert.ok(templatesIndex > introductionIndex)
  assert.ok(featuresIndex > templatesIndex)
  assert.match(homepageSource, /Explore all \{SELECTABLE_WEBSITE_TEMPLATE_IDS\.length\} templates/)
  assert.match(homepageSource, /WebsiteTemplateMiniPreview/)
  assert.match(heroSource, /Lightroom Plugin/)
  assert.match(heroSource, /SELECTABLE_WEBSITE_TEMPLATE_IDS\.length/)
  const selectableTemplatesSource = rulesSource.match(/export const SELECTABLE_WEBSITE_TEMPLATE_IDS = \[([\s\S]*?)\] as const/)?.[1] ?? ""
  assert.equal((selectableTemplatesSource.match(/"[^"]+"/g) ?? []).length, 33)
  for (const templateId of ["scroll-stack", "kinetic-headline", "atelier-split", "triptych-stage", "commercial-casebook", "studio-split", "swiss-sequence", "object-stage", "specimen-wall", "quiet-sequence", "acclaim-portfolio", "cinematic-home", "editorial-rail", "masonry-journal", "dark-filmstrip", "coral-panorama", "gear-notebook", "bold-color"]) {
    assert.match(homepageSource, new RegExp(`id: "${templateId}"`))
  }
})

test("Scroll Stack is selectable, published, responsive, animated, and announced", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const experienceSource = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")
  const globalsSource = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const notificationSource = readFileSync(join(process.cwd(), "src/components/portfolio/release-notifications.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const rulesSource = readFileSync(join(process.cwd(), "src/lib/website-builder-rules.ts"), "utf8")
  const templateControlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-template-controls.tsx"), "utf8")

  assert.match(rulesSource, /"scroll-stack"/)
  assert.match(dashboardSource, /id: "scroll-stack"/)
  assert.match(dashboardSource, /label: "Scroll stack"/)
  assert.match(dashboardSource, /templateId === "dark-filmstrip" \|\| templateId === "scroll-stack"/)
  assert.match(previewSource, /"scroll-stack"/)
  assert.match(experienceSource, /data-scroll-stack-experience/)
  assert.match(experienceSource, /data-scroll-stack-card/)
  assert.match(experienceSource, /md:sticky/)
  assert.match(experienceSource, /data-scroll-stack-card-header/)
  assert.match(experienceSource, /aspect-\[16\/9\]/)
  assert.match(experienceSource, /View portfolio/)
  assert.doesNotMatch(experienceSource, /--scroll-stack-card-height/)
  assert.match(experienceSource, /data-scroll-stack-filmstrip/)
  assert.doesNotMatch(templateControlsSource, /data-testid="scroll-stack-card-height-control"/)
  assert.doesNotMatch(previewSource, /scrollStackCardHeight=\{settings\.scrollStackCardHeight\}/)
  assert.match(helpSource, /full-width photograph sets the card's natural height/)
  assert.match(globalsSource, /photoview-scroll-stack-marquee/)
  assert.match(globalsSource, /prefers-reduced-motion: reduce/)
  assert.match(notificationSource, /New Scroll Stack portfolio template/)
})

test("public navigation exposes an SEO-ready Articles & Tutorials hub", () => {
  const headerSource = readFileSync(join(process.cwd(), "src/components/site/site-header.tsx"), "utf8")
  const footerSource = readFileSync(join(process.cwd(), "src/components/site/site-footer.tsx"), "utf8")
  const hubSource = readFileSync(join(process.cwd(), "src/app/articles/page.tsx"), "utf8")
  const articleSource = readFileSync(join(process.cwd(), "src/app/articles/[slug]/page.tsx"), "utf8")
  const sitemapSource = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8")

  assert.match(headerSource, /\["Guides", "\/articles"\]/)
  assert.match(footerSource, /\["Articles & Tutorials", "\/articles"\]/)
  assert.match(hubSource, /Photography Articles and Guides From PhotoView\.io/)
  assert.match(hubSource, /"@type": "CollectionPage"/)
  assert.match(hubSource, /"@type": "ItemList"/)
  assert.match(hubSource, /regularly published articles and step-by-step tutorials/)
  assert.match(articleSource, /Articles &amp; Tutorials/)
  assert.match(articleSource, /Published \{new Intl\.DateTimeFormat/)
  assert.match(sitemapSource, /route === "\/articles" \? "daily"/)
})

test("public navigation exposes an illustrated PhotoView Help Center", () => {
  const headerSource = readFileSync(join(process.cwd(), "src/components/site/site-header.tsx"), "utf8")
  const footerSource = readFileSync(join(process.cwd(), "src/components/site/site-footer.tsx"), "utf8")
  const hubSource = readFileSync(join(process.cwd(), "src/app/tutorials/page.tsx"), "utf8")
  const tutorialSource = readFileSync(join(process.cwd(), "src/app/tutorials/[slug]/page.tsx"), "utf8")
  const tutorialData = readFileSync(join(process.cwd(), "src/data/product-tutorials.ts"), "utf8")
  const sitemapSource = readFileSync(join(process.cwd(), "src/app/sitemap.ts"), "utf8")
  const screenshotNames = readdirSync(join(process.cwd(), "public/tutorials"))

  assert.match(headerSource, /\["Help", "\/tutorials"\]/)
  assert.match(footerSource, /\["Help Center", "\/tutorials"\]/)
  assert.match(hubSource, /PhotoView Help Center/)
  assert.match(hubSource, /Build your website/)
  assert.match(tutorialSource, /"@type": "HowTo"/)
  assert.match(tutorialSource, /What you’ll accomplish/)
  assert.match(tutorialSource, /Before you begin/)
  assert.match(tutorialSource, /Finish with this checklist/)
  assert.match(tutorialSource, /tutorial\.screenshot\.caption/)
  assert.equal((tutorialData.match(/slug: "/g) ?? []).length, 11)
  assert.equal(screenshotNames.filter((name) => name.endsWith(".png")).length, 10)
  assert.equal((tutorialData.match(/beforeYouStart: \[/g) ?? []).length, 11)
  assert.equal((tutorialData.match(/checklist: \[/g) ?? []).length, 11)
  assert.match(tutorialData, /Set up automatically/)
  assert.match(tutorialData, /matching root or www address/)
  assert.match(tutorialData, /Accordion Story/)
  assert.match(tutorialData, /Choose whether the website shows file names/)
  assert.match(tutorialData, /enable Hide photo file names/)
  assert.match(tutorialData, /filenames disappear in both desktop and phone previews/)
  assert.match(sitemapSource, /productTutorials\.map/)
})

test("Rybbit analytics loads once after the initial page load and is allowed by CSP", () => {
  const consentSource = readFileSync(join(process.cwd(), "src/components/privacy/privacy-consent-manager.tsx"), "utf8")
  const configSource = readFileSync(join(process.cwd(), "next.config.ts"), "utf8")

  assert.equal((consentSource.match(/https:\/\/app\.rybbit\.io\/api\/script\.js/g) ?? []).length, 1)
  assert.match(consentSource, /consent === "granted"[\s\S]*data-site-id="e89f75506464"[\s\S]*strategy="lazyOnload"/)
  assert.match(consentSource, /import Script from "next\/script"/)
  assert.match(configSource, /script-src 'self' 'unsafe-inline'[^\n]+https:\/\/app\.rybbit\.io/)
})

test("Google Analytics loads once across the website and is allowed by CSP", () => {
  const consentSource = readFileSync(join(process.cwd(), "src/components/privacy/privacy-consent-manager.tsx"), "utf8")
  const configSource = readFileSync(join(process.cwd(), "next.config.ts"), "utf8")
  const privacySource = readFileSync(join(process.cwd(), "src/app/privacy/page.tsx"), "utf8")

  assert.match(consentSource, /import \{ GoogleAnalytics \} from "@next\/third-parties\/google"/)
  assert.equal((consentSource.match(/<GoogleAnalytics gaId="G-MP96CNX4ZV" \/>/g) ?? []).length, 1)
  assert.match(consentSource, /consent === "granted"/)
  assert.match(configSource, /script-src 'self' 'unsafe-inline'[^\n]+https:\/\/www\.googletagmanager\.com/)
  assert.match(privacySource, /Google Analytics/)
  assert.match(privacySource, /Analytics and advertising measurement/)
  assert.match(privacySource, /stay off until a visitor accepts optional analytics/)
})

test("Reddit Pixel loads once across the website and is allowed by CSP", () => {
  const consentSource = readFileSync(join(process.cwd(), "src/components/privacy/privacy-consent-manager.tsx"), "utf8")
  const pixelSource = readFileSync(join(process.cwd(), "src/components/analytics/reddit-pixel.tsx"), "utf8")
  const configSource = readFileSync(join(process.cwd(), "next.config.ts"), "utf8")
  const privacySource = readFileSync(join(process.cwd(), "src/app/privacy/page.tsx"), "utf8")

  assert.equal((pixelSource.match(/t2_cel8iytkw/g) ?? []).length, 2)
  assert.match(pixelSource, /import Script from "next\/script"/)
  assert.match(pixelSource, /id="reddit-pixel"/)
  assert.match(pixelSource, /strategy="lazyOnload"/)
  assert.match(pixelSource, /https:\/\/www\.redditstatic\.com\/ads\/pixel\.js\?pixel_id=t2_cel8iytkw/)
  assert.match(pixelSource, /rdt\('init','t2_cel8iytkw'\)/)
  assert.match(pixelSource, /rdt\('track','PageVisit'\)/)
  assert.equal((consentSource.match(/<RedditPixel \/>/g) ?? []).length, 1)
  assert.match(consentSource, /consent === "granted"/)
  assert.match(configSource, /script-src 'self' 'unsafe-inline'[^\n]+https:\/\/www\.redditstatic\.com/)
  assert.match(privacySource, /Reddit Pixel/)
  assert.match(privacySource, /registration-page views/)
  assert.match(privacySource, /does not send names, email addresses, phone numbers, or subscriber account identifiers/)
})

test("Reddit receives lower-funnel registration events without customer identifiers", () => {
  const registrationSource = readFileSync(join(process.cwd(), "src/app/register/page.tsx"), "utf8")
  const setupSource = readFileSync(join(process.cwd(), "src/components/auth/registration-setup.tsx"), "utf8")
  const successSource = readFileSync(join(process.cwd(), "src/app/register/success/page.tsx"), "utf8")
  const eventSource = readFileSync(join(process.cwd(), "src/components/analytics/reddit-conversion-event.tsx"), "utf8")

  assert.match(registrationSource, /eventName="ViewContent"/)
  assert.match(registrationSource, /trackRedditConversionEvent\("Lead"\)/)
  assert.match(setupSource, /trackRedditConversionEvent\("SignUp"\)/)
  assert.match(successSource, /eventName="SignUp"/)
  assert.match(eventSource, /window\.sessionStorage/)
  assert.doesNotMatch(eventSource, /email|phone|accountId/)
})

test("homepage presents the real settings categories beneath its nine feature cards", () => {
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")
  const showcaseSource = readFileSync(join(process.cwd(), "src/components/site/settings-capabilities-showcase.tsx"), "utf8")
  const featuresIndex = homepageSource.indexOf("featureCards.map")
  const videoIndex = homepageSource.indexOf("<HomeVideoShowcase />")
  const settingsIndex = homepageSource.indexOf("<SettingsCapabilitiesShowcase />")

  assert.ok(featuresIndex >= 0)
  assert.ok(videoIndex > featuresIndex)
  assert.ok(settingsIndex > videoIndex)
  assert.match(showcaseSource, /Your photography system, tuned from one place\./)
  assert.match(showcaseSource, /settingsTabs\.map/)
  assert.match(showcaseSource, /Saved to your subscriber workspace/)
  assert.match(showcaseSource, /Custom watermarks/)
  assert.match(showcaseSource, /Watched export folders/)
  assert.match(showcaseSource, /role="tablist"/)
  assert.match(showcaseSource, /role="tabpanel"/)
})

test("homepage explains mixed photo and video portfolios without positioning PhotoView as a video network", () => {
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")
  const heroSource = readFileSync(join(process.cwd(), "src/components/site/home-hero.tsx"), "utf8")
  const videoShowcaseSource = readFileSync(join(process.cwd(), "src/components/site/home-video-showcase.tsx"), "utf8")
  const articlesSource = readFileSync(join(process.cwd(), "src/data/articles.ts"), "utf8")

  assert.match(heroSource, /securely store, curate, and showcase photographs and video/)
  assert.match(heroSource, /Photos, MP4, and MOV/)
  assert.match(homepageSource, /Show photographs and motion together/)
  assert.match(homepageSource, /There is no separate PhotoView\.io video-hosting charge/)
  assert.match(homepageSource, /Video specifications/)
  assert.match(videoShowcaseSource, /Your work doesn&apos;t stop when the picture moves\./)
  assert.match(videoShowcaseSource, /No ads or suggested videos/)
  assert.match(videoShowcaseSource, /data-testid="homepage-video-showcase"/)
  assert.match(articlesSource, /build-a-photography-portfolio-with-photos-and-video/)
})

test("About call to action migrates the legacy label and navigates inside preview", () => {
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const dashboardSource = readWebsiteBuilderImplementation()
  const rulesSource = readFileSync(join(process.cwd(), "src/lib/website-builder-rules.ts"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.match(rulesSource, /normalizedLabel\.toLowerCase\(\) === "learn more"/)
  assert.match(rulesSource, /aboutButtonLabel: "Get in touch"/)
  assert.match(previewSource, /handleWebsiteActionClick/)
  assert.match(previewSource, /onClick=\{\(event\) => handleWebsiteActionClick\(event, aboutButtonUrl\)\}/)
  assert.match(dashboardSource, /This link becomes active in Preview and on the published website\./)
  assert.match(helpSource, /The About button defaults to Get in touch and opens the Contact page\./)
})

test("homepage and website builder explain flexible storytelling and self-service custom domains", () => {
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")
  const addressDialogSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-address-dialog.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.match(homepageSource, /More than a portfolio/)
  assert.match(homepageSource, /Build the complete website around your photography\./)
  assert.match(homepageSource, /data-testid="homepage-website-builder-pages"/)
  for (const pageName of ["Home", "About me", "What's in My Bag", "Trips \/ Blog", "Useful Articles", "Contact", "Custom pages", "Custom branding"]) {
    assert.match(homepageSource, new RegExp(`label: "${pageName}"`))
  }
  assert.match(homepageSource, /href: "\/whats-in-my-bag"/)
  assert.match(homepageSource, /href: "\/trips"/)
  assert.match(homepageSource, /href="\/for-photographers"/)
  assert.match(homepageSource, /View public example/)
  assert.match(homepageSource, /name\.photoview\.io/)
  assert.match(homepageSource, /no platform can guarantee search rankings/)
  assert.doesNotMatch(homepageSource, /website-builder-pages\.png/)
  assert.match(addressDialogSource, /Purchased custom domain/)
  assert.match(addressDialogSource, /Connect domain/)
  assert.match(addressDialogSource, /Check connection/)
  assert.match(addressDialogSource, /Remove domain/)
  assert.match(addressDialogSource, /Changes can take several minutes/)
  assert.match(addressDialogSource, /DNS provider detected/)
  assert.match(addressDialogSource, /Open \{customDomainStatus\.dnsSetup\.providerName\}/)
  assert.match(addressDialogSource, /Set up automatically/)
  assert.match(addressDialogSource, /window\.history\.replaceState/)
  assert.match(addressDialogSource, /Review and approve PhotoView DNS records at your provider/)
  assert.match(addressDialogSource, /Recheck domain ownership, DNS records, and certificate readiness/)
  assert.match(addressDialogSource, /navigator\.clipboard\.writeText/)
  assert.match(addressDialogSource, /placeholder="example\.com"/)
  assert.doesNotMatch(previewSource, /settings\.customDomain \|\|/)
  assert.match(helpSource, /connect one purchased custom domain/)
  assert.match(helpSource, /If Set up automatically appears/)
  assert.match(helpSource, /Pending or Needs DNS/)
  assert.match(helpSource, /Ownership verified/)
  assert.match(helpSource, /DNS points to PhotoView/)
})

test("homepage names the important capabilities included with every PhotoView plan", () => {
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")
  const faqSource = readFileSync(join(process.cwd(), "src/data/marketing-faqs.ts"), "utf8")

  for (const includedCapability of [
    "Website hosting and SSL included",
    "Lightroom Classic and Adobe Bridge imports",
    "Email signup forms from your existing email provider",
    "Portfolio SEO titles and descriptions",
    "Watermarks, lightweight favorites, and download controls",
    "A central library shared across your websites",
  ]) {
    assert.match(homepageSource, new RegExp(includedCapability))
  }

  assert.match(faqSource, /AWeber, Mailchimp, GetResponse, Kit, ActiveCampaign, Drip, Constant Contact, MailerLite, or GoHighLevel/)
  assert.match(faqSource, /rather than a full sales and proofing suite/)
  assert.doesNotMatch(homepageSource, /Online store included/)
  assert.doesNotMatch(homepageSource, /Free custom domain/)
})

test("dashboard settings Save reports progress, success, and retryable failures", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")

  assert.match(dashboardSource, /siteSettingsSaveStatus === "saving"/)
  assert.match(dashboardSource, /aria-busy=\{isSaving\}/)
  assert.match(dashboardSource, /<Loader2 className="size-4 animate-spin"/)
  assert.match(dashboardSource, /Saving your changes…/)
  assert.match(dashboardSource, /Changes saved successfully\./)
  assert.match(dashboardSource, /siteSettingsSaveStatus === "error"/)
  assert.match(dashboardSource, /"Try again"/)
  assert.match(dashboardSource, /aria-live="polite"/)
  assert.match(dashboardSource, /await syncPortfolioGalleriesNow\(nextGalleries\)[\s\S]*setSavedSiteSettingsSnapshot/)
})

test("self-service custom domains are workspace-scoped, provider-managed, and routed only after verification", () => {
  const schemaSource = readFileSync(join(process.cwd(), "prisma/schema.prisma"), "utf8")
  const migrationSource = readFileSync(join(process.cwd(), "prisma/migrations/20260804170000_custom_domains/migration.sql"), "utf8")
  const routeSource = readFileSync(join(process.cwd(), "src/app/api/website/domain/route.ts"), "utf8")
  const providerSource = readFileSync(join(process.cwd(), "src/lib/vercel-domains.ts"), "utf8")
  const proxySource = readFileSync(join(process.cwd(), "src/proxy.ts"), "utf8")
  const publicationSource = readFileSync(join(process.cwd(), "src/lib/website-publication.ts"), "utf8")
  const customPageSource = readFileSync(join(process.cwd(), "src/app/site-domain/[domain]/page.tsx"), "utf8")
  const publishRouteSource = readFileSync(join(process.cwd(), "src/app/api/website/publish/route.ts"), "utf8")
  const envSource = readFileSync(join(process.cwd(), ".env.example"), "utf8")

  assert.match(schemaSource, /customDomain\s+String\?\s+@unique/)
  assert.match(schemaSource, /customDomainVerifiedAt\s+DateTime\?/)
  assert.match(migrationSource, /Workspace_customDomain_key/)
  assert.match(routeSource, /getSubscriptionWriteBlock/)
  assert.match(routeSource, /id: \{ not: access\.workspace\.id \}/)
  assert.match(routeSource, /addCustomDomainToVercel/)
  assert.match(routeSource, /verifyCustomDomainWithVercel/)
  assert.match(routeSource, /removeCustomDomainFromVercel/)
  assert.match(routeSource, /getDnsSetupGuidance/)
  assert.match(routeSource, /getCustomDomainLookupCandidates/)
  assert.match(providerSource, /https:\/\/api\.vercel\.com/)
  assert.match(providerSource, /\/v10\/projects\/\$\{encodeURIComponent\(projectId\)\}\/domains/)
  assert.match(providerSource, /\/verify/)
  assert.match(providerSource, /recommendedCNAME/)
  assert.match(providerSource, /recommendedIPv4/)
  assert.match(providerSource, /getCustomDomainCompanion/)
  assert.match(providerSource, /redirectStatusCode: 308/)
  assert.match(proxySource, /getCustomSiteHost/)
  assert.match(proxySource, /site-domain/)
  assert.match(publicationSource, /customDomainVerifiedAt: \{ not: null \}/)
  assert.match(customPageSource, /getPublishedWebsiteByCustomDomain/)
  assert.match(customPageSource, /permanentRedirect/)
  assert.match(publishRouteSource, /customDomainUrl/)
  assert.match(envSource, /VERCEL_API_TOKEN/)
  assert.match(envSource, /PHOTOVIEW_VERCEL_PROJECT_ID/)
  assert.doesNotMatch(providerSource, /VERCEL_API_TOKEN[^]*NEXT_PUBLIC/)
})

test("custom-domain guidance detects known DNS providers without trusting DNS-published URLs", () => {
  const domainConnectSource = readFileSync(join(process.cwd(), "src/lib/domain-connect.ts"), "utf8")

  assert.equal(detectDnsProvider(["alice.ns.cloudflare.com."])?.name, "Cloudflare")
  assert.equal(detectDnsProvider(["ns12.domaincontrol.com"])?.name, "GoDaddy")
  assert.equal(detectDnsProvider(["dns1.registrar-servers.com"])?.name, "Namecheap")
  assert.equal(detectDnsProvider(["ns1.unknown-provider.example"]), null)
  assert.match(domainConnectSource, /resolveTxt\(`_domainconnect\.\$\{apexName\}`\)/)
  assert.match(domainConnectSource, /TRUSTED_DOMAIN_CONNECT_HOSTS/)
  assert.match(domainConnectSource, /templateUrl/)
  assert.match(domainConnectSource, /AbortSignal\.timeout/)
  assert.doesNotMatch(domainConnectSource, /https:\/\/\$\{record\}[^`]*fetch/)
})

test("Domain Connect requests are canonical, signed, expiring, and DNS-authoritative", () => {
  const previousPrivateKey = process.env.DOMAIN_CONNECT_PRIVATE_KEY_BASE64
  const previousAuthSecret = process.env.AUTH_SECRET
  const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 })
  const privatePem = privateKey.export({ format: "pem", type: "pkcs8" }).toString()
  process.env.DOMAIN_CONNECT_PRIVATE_KEY_BASE64 = Buffer.from(privatePem).toString("base64")
  process.env.AUTH_SECRET = "domain-connect-regression-secret"

  try {
    const state = createDomainConnectState("workspace-123", "photos.example.com")
    assert.deepEqual(verifyDomainConnectState(state)?.workspaceId, "workspace-123")
    assert.equal(verifyDomainConnectState(`${state}tampered`), null)
    assert.equal(verifyDomainConnectState(createDomainConnectState("workspace-123", "photos.example.com", 0)), null)

    assert.equal(
      canonicalDomainConnectQuery({ text: "a+b", domain: "example.com", z: "one two" }),
      "domain=example.com&text=a%2Bb&z=one%20two",
    )
    assert.equal(
      canonicalDomainConnectQuery({ a: "3", _: "2", Z: "1" }),
      "Z=1&_=2&a=3",
    )

    const applyUrl = new URL(createSignedDomainConnectApplyUrl({
      apexName: "example.com",
      capability: {
        providerName: "Example DNS",
        serviceId: "website-subdomain",
        urlSyncUX: "https://connect.example.net/domain-connect",
      },
      connectionRecord: { type: "CNAME", value: "cname.vercel-dns-0.com" },
      domain: "photos.example.com",
      redirectUri: "https://photoview.io/api/website/domain/domain-connect/callback",
      state,
    }))
    const signature = applyUrl.searchParams.get("sig")
    assert.ok(signature)
    assert.equal(applyUrl.searchParams.get("key"), "_dcpubkeyv1")
    assert.equal(applyUrl.searchParams.get("host"), "photos")
    assert.equal(applyUrl.searchParams.get("cname"), "cname.vercel-dns-0.com")

    const unsigned = Object.fromEntries(
      [...applyUrl.searchParams.entries()].filter(([name]) => name !== "sig" && name !== "key"),
    )
    const verifier = createVerify("RSA-SHA256")
    verifier.update(canonicalDomainConnectQuery(unsigned)).end()
    assert.equal(verifier.verify(publicKey, signature, "base64"), true)
  } finally {
    if (previousPrivateKey === undefined) delete process.env.DOMAIN_CONNECT_PRIVATE_KEY_BASE64
    else process.env.DOMAIN_CONNECT_PRIVATE_KEY_BASE64 = previousPrivateKey
    if (previousAuthSecret === undefined) delete process.env.AUTH_SECRET
    else process.env.AUTH_SECRET = previousAuthSecret
  }

  const startRoute = readFileSync(
    join(process.cwd(), "src/app/api/website/domain/domain-connect/route.ts"),
    "utf8",
  )
  const callbackRoute = readFileSync(
    join(process.cwd(), "src/app/api/website/domain/domain-connect/callback/route.ts"),
    "utf8",
  )
  assert.match(startRoute, /getSubscriptionWriteBlock/)
  assert.match(startRoute, /createSignedDomainConnectApplyUrl/)
  assert.match(callbackRoute, /verifyDomainConnectState/)
  assert.match(callbackRoute, /verifyCustomDomainWithVercel/)
  assert.match(callbackRoute, /DNS and Vercel/)
  assert.doesNotMatch(callbackRoute, /customDomainVerifiedAt: checkedAt,[\s\S]*url\.searchParams\.has\("error"\)/)

  const apexTemplate = JSON.parse(readFileSync(
    join(process.cwd(), "domain-connect-templates/photoview.io.website-apex.json"),
    "utf8",
  )) as {
    providerId: string
    records: Array<{ host: string; pointsTo: string; type: string }>
    serviceId: string
    syncPubKeyDomain: string
  }
  const subdomainTemplate = JSON.parse(readFileSync(
    join(process.cwd(), "domain-connect-templates/photoview.io.website-subdomain.json"),
    "utf8",
  )) as typeof apexTemplate & { hostRequired: boolean }
  assert.equal(apexTemplate.providerId, "photoview.io")
  assert.equal(apexTemplate.serviceId, "website-apex")
  assert.equal(apexTemplate.syncPubKeyDomain, "photoview.io")
  assert.deepEqual(apexTemplate.records, [{
    host: "@",
    pointsTo: "%ipv4%",
    ttl: 3600,
    type: "A",
  }])
  assert.equal(subdomainTemplate.serviceId, "website-subdomain")
  assert.equal(subdomainTemplate.hostRequired, true)
  assert.deepEqual(subdomainTemplate.records, [{
    host: "@",
    pointsTo: "%cname%",
    ttl: 3600,
    type: "CNAME",
  }])
})

test("Useful Articles preserves subscriber paragraph spacing in the builder and published website", () => {
  const liveCanvasSource = readFileSync(
    join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"),
    "utf8",
  )
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.match(liveCanvasSource, /whitespace-pre-wrap text-lg leading-8 opacity-75[^]*articlesBody/)
  assert.match(previewSource, /WebsiteArticleBody body=\{settings\.pageCopy\.articlesBody\}[^]*whitespace-pre-wrap/)
  assert.match(previewSource, /flex w-full min-w-0 items-center gap-3 text-left sm:w-auto/)
  assert.match(previewSource, /min-w-0 truncate text-base font-semibold/)
})

test("Useful Articles adds an ordered collection without changing existing single article pages", () => {
  const controlsSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-article-controls.tsx"), "utf8")
  const editorSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-section-editor.tsx"), "utf8")
  const previewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")

  assert.match(controlsSource, /Add another article/)
  assert.match(controlsSource, /onReturnToSingle\(next\[0\]\)/)
  assert.match(controlsSource, /Move article \$\{index \+ 1\} up/)
  assert.match(controlsSource, /Optional Library image/)
  assert.match(editorSource, /articleEntries\.length >= 2/)
  assert.match(previewSource, /articleEntries\.length < 2[^]*articlesHeadline/)
  assert.match(previewSource, /onClick=\{\(\) => openArticle\(entry\.id\)\}/)
  assert.match(previewSource, /selectedArticle \? \(/)
  assert.match(previewSource, /WebsiteArticleBody body=\{selectedArticle\.body\}/)
  assert.match(previewSource, /object-contain[^]*selectedArticle\.imageUrl/)
  assert.doesNotMatch(previewSource, /visibleArticleEntries\.map[^]*entry\.imageUrl[^]*Read article/)
})

test("approved Larry website improvements keep image selection orderly and gear sizing responsive", () => {
  const articleControls = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-article-controls.tsx"), "utf8")
  const tripControls = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-trip-controls.tsx"), "utf8")
  const gearGrid = readFileSync(join(process.cwd(), "src/components/website/website-gear-grid.tsx"), "utf8")

  assert.match(articleControls, /Portfolio<select/)
  assert.match(articleControls, /item\.galleryId === photoGalleryId/)
  assert.match(articleControls, /Drag the lower-right corner to widen the writing area/)
  assert.match(tripControls, />All portfolios</)
  assert.match(tripControls, /item\.galleryId === photoGalleryId/)
  assert.match(gearGrid, /itemSize === "small" \? "grid-cols-2 lg:grid-cols-4"/)
  assert.match(gearGrid, /itemSize === "large" \? "grid-cols-1 lg:grid-cols-2"/)
})

test("homepage replaces the long workflow checklist with a five-stage visual ribbon", () => {
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")

  assert.match(homepageSource, /data-testid="homepage-workflow-ribbon"/)
  assert.match(homepageSource, /From first import to finished audience, one connected creative flow\./)
  for (const stage of ["Import", "Organize", "Curate", "Design", "Share"]) {
    assert.match(homepageSource, new RegExp(`label: "${stage}"`))
  }
  assert.doesNotMatch(homepageSource, /Import directly from a phone and review selected thumbnails 50 at a time/)
  assert.doesNotMatch(homepageSource, /Design, review, and automatically publish a multi-account social campaign from selected photographs/)
})

test("homepage presents Workflow before Mobile and Why Different before Pricing", () => {
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")

  assert.match(homepageSource, /<div className="flex flex-col">/)
  assert.match(homepageSource, /<section id="workflow" className="order-1 /)
  assert.match(homepageSource, /<section className="order-2 bg-\[#edf7f5\]/)
  assert.match(homepageSource, /<section className="order-3 border-y border-\[#ded8e7\]/)
})

test("homepage comparison does not send visitors to competitor plan pages", () => {
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")

  assert.doesNotMatch(homepageSource, /https:\/\/www\.smugmug\.com\/plans/)
  assert.doesNotMatch(homepageSource, /https:\/\/zenfolio\.com\/plans-pricing/)
  assert.doesNotMatch(homepageSource, />SmugMug plans</)
  assert.doesNotMatch(homepageSource, />Zenfolio plans</)
})

test("homepage comparison includes PhotoShelter for individual photographers", () => {
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")

  assert.match(homepageSource, /https:\/\/go\.photoshelter\.com\/photographers\//)
  assert.match(homepageSource, />\s*PhotoShelter\s*</)
  assert.match(homepageSource, /photoShelter: "4 GB Basic, 100 GB Standard, and 500 GB Pro/)
  assert.match(homepageSource, /PhotoShelter details checked August 2026/)
})

test("social account setup accepts handles, domain paths, and existing full URLs", () => {
  assert.equal(normalizeSocialAccountInput("facebook", "@PhotoView"), "https://www.facebook.com/PhotoView")
  assert.equal(normalizeSocialAccountInput("instagram", "photo.view"), "https://www.instagram.com/photo.view")
  assert.equal(normalizeSocialAccountInput("linkedin", "mitch-russo"), "https://www.linkedin.com/in/mitch-russo")
  assert.equal(normalizeSocialAccountInput("pinterest", "pinterest.com/photo-view"), "https://pinterest.com/photo-view")
  assert.equal(normalizeSocialAccountInput("x", "@photo_view"), "https://x.com/photo_view")
  assert.equal(normalizeSocialAccountInput("tiktok", "@photo-view"), "https://www.tiktok.com/@photo-view")
  assert.equal(normalizeSocialAccountInput("youtube", "@PhotoView"), "https://www.youtube.com/@PhotoView")
  assert.equal(
    normalizeSocialAccountInput("linkedin", "https://www.linkedin.com/company/photoview/"),
    "https://www.linkedin.com/company/photoview/",
  )

  assert.deepEqual(normalizeSocialAccounts({
    facebook: "PhotoView",
    instagram: "",
    linkedin: "mitch-russo",
    pinterest: "@photo-view",
    tiktok: "photo-view",
    x: "@photo_view",
    youtube: "@PhotoView",
  }), {
    facebook: "https://www.facebook.com/PhotoView",
    instagram: "",
    linkedin: "https://www.linkedin.com/in/mitch-russo",
    pinterest: "https://www.pinterest.com/photo-view",
    tiktok: "https://www.tiktok.com/@photo-view",
    x: "https://x.com/photo_view",
    youtube: "https://www.youtube.com/@PhotoView",
  })
})

test("social scheduler spaces visible portfolio photos and never queues hidden work", () => {
  const schedule = normalizeSocialSchedule({
    captionMode: "caption-and-title",
    includePortfolioLink: true,
    intervalHours: 3,
    networks: ["facebook", "instagram"],
    postsPerDay: 2,
    repeat: false,
    startAt: "2099-07-12T13:00:00.000Z",
    status: "draft",
    timezone: "America/New_York",
    updatedAt: "2026-07-11T12:00:00.000Z",
  }, new Date("2026-07-11T12:00:00.000Z"))

  const queue = buildSocialQueue(schedule, [
    { caption: "First caption", id: "one", imageUrl: "https://example.com/one.jpg", title: "First" },
    { hidden: true, id: "hidden", imageUrl: "https://example.com/hidden.jpg", title: "Hidden" },
    { id: "two", imageUrl: "https://example.com/two.jpg", title: "Second" },
    { id: "three", imageUrl: "https://example.com/three.jpg", title: "Third" },
  ])

  assert.deepEqual(queue.map((post) => post.photoId), ["one", "two", "three"])
  assert.equal(queue[1].publishAt, "2099-07-12T16:00:00.000Z")
  assert.equal(queue[2].publishAt, "2099-07-13T13:00:00.000Z")
  assert.match(queue[0].caption, /First caption/)
  assert.equal(socialScheduleIssue(schedule, 3), null)
})

test("social scheduler supports exact photo selection, day intervals, and portfolio links", () => {
  const schedule = normalizeSocialSchedule({
    captionMode: "title",
    connectionIds: ["connection-1"],
    dayInterval: 3,
    includePortfolioLink: true,
    intervalHours: 4,
    networks: ["facebook"],
    postsPerDay: 1,
    repeat: false,
    selectedPhotoIds: ["one", "three"],
    startAt: "2099-07-12T13:00:00.000Z",
    status: "draft",
    timezone: "America/New_York",
    updatedAt: "2026-07-11T12:00:00.000Z",
  })
  const queue = buildSocialQueue(schedule, [
    { id: "one", imageUrl: "https://example.com/one.jpg", title: "First" },
    { id: "two", imageUrl: "https://example.com/two.jpg", title: "Second" },
    { id: "three", imageUrl: "https://example.com/three.jpg", title: "Third" },
  ], 60, "https://photoview.io/g/example/gallery")

  assert.deepEqual(queue.map((post) => post.photoId), ["one", "three"])
  assert.equal(queue[1].publishAt, "2099-07-15T13:00:00.000Z")
  assert.equal(queue[0].linkUrl, "https://photoview.io/g/example/gallery")
  assert.match(queue[0].caption, /https:\/\/photoview\.io\/g\/example\/gallery/)
})

test("campaign designs persist calls to action and replace the portfolio fallback link", () => {
  const campaignDesign = applySocialCampaignTemplate(defaultSocialCampaignDesign(), "client-invitation")
  const schedule = normalizeSocialSchedule({
    campaignDesign: {
      ...campaignDesign,
      campaignName: "Architect outreach",
      destinationUrl: "https://example.com/request-a-quote",
      directions: "Encourage commercial prospects to request a quote.",
    },
    networks: ["facebook"],
    startAt: "2099-07-12T13:00:00.000Z",
  })
  const queue = buildSocialQueue(
    schedule,
    [{ id: "one", imageUrl: "https://example.com/one.jpg", title: "First" }],
    10,
    "https://photoview.io/g/example/gallery",
  )

  assert.equal(queue[0].design.templateId, "client-invitation")
  assert.equal(queue[0].linkUrl, "https://example.com/request-a-quote")
  assert.match(queue[0].caption, /request-a-quote/)
  assert.doesNotMatch(queue[0].caption, /Encourage commercial prospects/)
})

test("designed social image links are signed, expiring, and tamper-resistant", () => {
  const previousRenderSecret = process.env.SOCIAL_RENDER_SIGNING_SECRET
  process.env.SOCIAL_RENDER_SIGNING_SECRET = "test-render-secret-with-at-least-thirty-two-characters"
  try {
    const expires = Math.floor(Date.now() / 1000) + 600
    const signature = signSocialRender("delivery-1", expires)
    assert.equal(verifySocialRender("delivery-1", expires, signature), true)
    assert.equal(verifySocialRender("delivery-2", expires, signature), false)
    assert.equal(verifySocialRender("delivery-1", expires - 1000, signature), false)
  } finally {
    process.env.SOCIAL_RENDER_SIGNING_SECRET = previousRenderSecret
  }
})

test("social OAuth state and stored provider tokens reject tampering", () => {
  const previousAuthSecret = process.env.AUTH_SECRET
  const previousEncryptionSecret = process.env.SOCIAL_TOKEN_ENCRYPTION_KEY
  process.env.AUTH_SECRET = "test-auth-secret-with-at-least-thirty-two-characters"
  process.env.SOCIAL_TOKEN_ENCRYPTION_KEY = "test-social-secret-with-at-least-thirty-two-characters"
  try {
    const state = createSocialOAuthState({ provider: "meta", userId: "user-1", workspaceId: "workspace-1" })
    assert.equal(verifySocialOAuthState(state)?.workspaceId, "workspace-1")
    assert.equal(verifySocialOAuthState(`${state}tampered`), null)

    const encrypted = encryptSocialToken("provider-access-token")
    assert.notEqual(encrypted, "provider-access-token")
    assert.equal(decryptSocialToken(encrypted), "provider-access-token")
    assert.throws(() => decryptSocialToken(`${encrypted}tampered`))
  } finally {
    if (previousAuthSecret === undefined) delete process.env.AUTH_SECRET
    else process.env.AUTH_SECRET = previousAuthSecret
    if (previousEncryptionSecret === undefined) delete process.env.SOCIAL_TOKEN_ENCRYPTION_KEY
    else process.env.SOCIAL_TOKEN_ENCRYPTION_KEY = previousEncryptionSecret
  }
})

test("AI Help routes gallery sharing and QR questions to accurate guidance", () => {
  const dashboardSource = readWebsiteBuilderImplementation()

  for (const question of [
    "What gets posted when I share a gallery?",
    "How does the gallery QR code work?",
    "Does Facebook post every image?",
  ]) {
    assert.equal(findRelevantAiHelpTopics(question, 1)[0]?.title, "Sharing portfolios and photos")
  }

  const sharingTopic = findRelevantAiHelpTopics("What does the QR code share?", 1)[0]
  assert.match(sharingTopic.summary, /public gallery share buttons always share the complete current gallery/)
  assert.match(sharingTopic.details.join(" "), /one cover\/social preview image/)
  assert.match(sharingTopic.details.join(" "), /phone camera/)
  assert.match(dashboardSource, /How to use this QR code/)
  assert.match(dashboardSource, /The QR code always opens that exact selected destination/)
  assert.match(dashboardSource, /Test the finished code with your phone before printing it/)
  assert.match(dashboardSource, /password and privacy requirements still apply/)
})

test("account screens identify the email from the authenticated session", () => {
  const dashboardPageSource = readFileSync(join(process.cwd(), "src/app/dashboard/page.tsx"), "utf8")
  const dashboardSource = readWebsiteBuilderImplementation()
  const accountPageSource = readFileSync(join(process.cwd(), "src/app/account/page.tsx"), "utf8")

  assert.match(dashboardPageSource, /subscriberEmail=\{session\?\.user\?\.email/)
  assert.match(dashboardSource, /title=\{subscriberEmail\}>\{subscriberEmail\}/)
  assert.match(dashboardSource, /Signed in as/)
  assert.match(dashboardSource, /\{subscriberEmail\}/)
  assert.match(accountPageSource, /Signed in as/)
  assert.match(accountPageSource, /\{session\.user\.email\}/)
})

test("Admin subscriber email uses an in-page composer instead of a mail handler", () => {
  const adminSource = readFileSync(join(process.cwd(), "src/app/admin/page.tsx"), "utf8")

  assert.doesNotMatch(adminSource, /mailto:\$\{row\.ownerEmail\}/)
  assert.match(adminSource, /<form action=\{sendSubscriberMessage\}/)
  assert.match(adminSource, /Sent by PhotoView\.io Support through support@photoview\.io/)
  assert.match(adminSource, /queueSupportEmail/)
  assert.match(adminSource, /admin-subscriber:\$\{randomUUID\(\)\}/)
  assert.match(adminSource, /getAttentionEmailDraft\(row\)/)
  assert.match(adminSource, /Payment failures, cancellation confirmations, and storage warnings/)
  assert.match(adminSource, /Action needed: review your PhotoView\.io billing/)
  assert.match(adminSource, /Your PhotoView\.io storage is nearly full/)
  assert.match(adminSource, /Your PhotoView\.io cancellation/)
  assert.match(adminSource, /ADMIN_SUBSCRIBER_EMAIL_SENT/)
  assert.match(adminSource, /ADMIN_SUBSCRIBER_EMAIL_QUEUED/)
  assert.equal((adminSource.match(/href="\/admin\/subscribers"/g) ?? []).length, 1)
})

test("subscriber operations separates internal and canceled accounts and makes risk metrics actionable", () => {
  const subscribersSource = readFileSync(join(process.cwd(), "src/app/admin/subscribers/page.tsx"), "utf8")
  const adminSubscribersSource = readFileSync(join(process.cwd(), "src/lib/admin-subscribers.ts"), "utf8")

  assert.match(adminSubscribersSource, /ownerEmail === "mitchrusso@yahoo\.com"/)
  assert.match(adminSubscribersSource, /row\.workspaceId === "dev-workspace"/)
  assert.match(adminSubscribersSource, /\["INCOMPLETE", "PAST_DUE", "UNPAID"\]/)
  assert.match(subscribersSource, /Canceled subscribers \(\{canceledRows\.length\}\)/)
  assert.match(subscribersSource, /filter=past-due#subscriber-list/)
  assert.match(subscribersSource, /filter=attention#subscriber-list/)
  assert.match(subscribersSource, /Stripe could not collect payment or the subscription remains unpaid/)
  assert.match(subscribersSource, /Checkout incomplete, past due, storage at 90%\+, or cancellation scheduled/)
  assert.match(subscribersSource, /Canceled, Mitch-owned, and PhotoView test accounts are excluded/)
})

test("customer support emails use the support mailbox and shared PhotoView branding", () => {
  const feedbackWorkflowSource = readFileSync(join(process.cwd(), "src/lib/feedback-workflow.ts"), "utf8")
  const supportBrandingSource = readFileSync(join(process.cwd(), "src/lib/support-email-branding.ts"), "utf8")
  const supportGmailSource = readFileSync(join(process.cwd(), "src/lib/support-gmail.ts"), "utf8")
  const supportOutboxSource = readFileSync(join(process.cwd(), "src/lib/support-email-outbox.ts"), "utf8")

  assert.match(feedbackWorkflowSource, /queueSupportEmail/)
  assert.match(supportOutboxSource, /sendSupportGmail/)
  assert.doesNotMatch(supportOutboxSource, /sendTransactionalEmail/)
  assert.match(supportBrandingSource, /PHOTOVIEW_SUPPORT_EMAIL = getSupportBrand\(\)\.supportEmail/)
  assert.match(readFileSync(join(process.cwd(), "src/lib/support-brands.ts"), "utf8"), /supportEmail: "support@photoview\.io"/)
  assert.doesNotMatch(supportBrandingSource, /SUPPORT_EMAIL_FROM|SUPPORT_EMAIL_ADDRESS/)
  assert.match(supportGmailSource, /return supportEmailAddress\(\)/)
  assert.match(supportGmailSource, /senderName: "PhotoView\.io Support"/)
  assert.match(supportGmailSource, /users\/me\/messages\/send/)
  assert.match(supportBrandingSource, /PhotoView\.io Support <\$\{PHOTOVIEW_SUPPORT_EMAIL\}>/)
  assert.match(supportBrandingSource, /Customer Support/)
  assert.match(supportBrandingSource, /border-bottom:4px solid #d8a84f/)
  assert.match(supportBrandingSource, /Reply to this email or contact/)
})

test("magic-link login replaces stale identities and routes admins to privileged verification", () => {
  const authSource = readFileSync(join(process.cwd(), "src/auth.ts"), "utf8")
  const magicRouteSource = readFileSync(join(process.cwd(), "src/app/api/auth/magic/route.ts"), "utf8")
  const confirmationSource = readFileSync(join(process.cwd(), "src/app/login/confirm/page.tsx"), "utf8")

  assert.match(authSource, /token\.email = user\.email/)
  assert.match(authSource, /token\.sub = user\.id/)
  assert.match(magicRouteSource, /photoview_magic_login_pending/)
  assert.match(magicRouteSource, /new URL\("\/login\/confirm"/)
  assert.match(magicRouteSource, /export async function HEAD/)
  assert.match(magicRouteSource, /export async function POST/)
  assert.match(magicRouteSource, /isSameOriginRequest\(request\)/)
  const getHandler = magicRouteSource.slice(
    magicRouteSource.indexOf("export async function GET"),
    magicRouteSource.indexOf("export async function HEAD"),
  )
  assert.doesNotMatch(getHandler, /signIn\(/)
  assert.match(magicRouteSource, /clearExistingSessionCookies\(\)/)
  assert.match(magicRouteSource, /__Secure-authjs\.session-token/)
  assert.match(magicRouteSource, /cookie\.name\.startsWith\(`\$\{name\}\.\`\)/)
  assert.match(magicRouteSource, /\["SUPERADMIN", "SUPPORT"\]\.includes\(subscriber\.systemRole\) \? "\/admin" : returnPath/)
  assert.match(magicRouteSource, /photoview_magic_login_return_path/)
  assert.match(confirmationSource, /method="post"/)
  assert.match(confirmationSource, /Continue to PhotoView\.io/)
  assert.match(confirmationSource, /automated email-security checks/)
})

test("subscriber deletion requires exact identity, MFA, empty storage, and verified Stripe cancellation", () => {
  const routeSource = readFileSync(join(process.cwd(), "src/app/api/admin/subscribers/delete-account/route.ts"), "utf8")
  const deletionSource = readFileSync(join(process.cwd(), "src/lib/subscriber-account-deletion.ts"), "utf8")

  assert.match(routeSource, /isSuperAdminSession\(session\)/)
  assert.match(routeSource, /hasValidSuperAdminMfa\(session\)/)
  assert.match(routeSource, /isSameOriginRequest\(request\)/)
  assert.match(deletionSource, /confirmationEmail/)
  assert.match(deletionSource, /workspace\._count\.galleries !== 0/)
  assert.match(deletionSource, /photoCount !== 0/)
  assert.match(deletionSource, /workspace\.storageUsedBytes !== BigInt\(0\)/)
  assert.match(deletionSource, /stripe\.subscriptions\.cancel/)
  assert.match(deletionSource, /canceledSubscription\.status !== "canceled"/)
  assert.match(deletionSource, /tx\.workspace\.delete/)
  assert.match(deletionSource, /tx\.user\.delete/)
})

test("login request and inbox confirmation use the light PhotoView.io visual system", () => {
  const loginSource = readFileSync(join(process.cwd(), "src/app/login/page.tsx"), "utf8")
  const loginFormSource = readFileSync(join(process.cwd(), "src/components/auth/magic-login-form.tsx"), "utf8")
  const loginRequestRouteSource = readFileSync(join(process.cwd(), "src/app/api/auth/request-magic-link/route.ts"), "utf8")
  const magicLoginSource = readFileSync(join(process.cwd(), "src/lib/magic-login.ts"), "utf8")
  const lifecycleSource = readFileSync(join(process.cwd(), "src/lib/lifecycle-email.ts"), "utf8")

  assert.match(loginSource, /bg-\[#f7f8f5\]/)
  assert.match(loginSource, /bg-\[#eef7f3\]/)
  assert.match(loginSource, /bg-\[#fffaf0\]/)
  assert.doesNotMatch(loginSource, /bg-black/)
  assert.doesNotMatch(loginSource, /bg-\[#070707\]/)
  assert.match(loginSource, /and then confirm to open your dashboard/)
  assert.doesNotMatch(loginSource, /Open dashboard after clicking the link/)
  assert.match(loginSource, /Delivery can take a few minutes, especially with Yahoo/)
  assert.match(loginFormSource, /fetch\("\/api\/auth\/request-magic-link"/)
  assert.match(loginFormSource, /JSON\.stringify\(\{ email: normalizedEmail, next: returnPath, resend, testimonial \}\)/)
  assert.match(loginFormSource, /Sending secure link…/)
  assert.match(loginFormSource, /Send another login email/)
  assert.match(loginFormSource, /Use only the newest email/)
  assert.match(loginFormSource, /The login email could not be sent/)
  assert.match(loginRequestRouteSource, /forceResend: parsed\.data\.resend === true/)
  assert.match(loginRequestRouteSource, /result\.status === "email_failed"/)
  assert.match(magicLoginSource, /recentToken && !options\.forceResend/)
  assert.match(magicLoginSource, /requestCode = tokenHash\.slice\(0, 6\)\.toUpperCase\(\)/)
  assert.match(magicLoginSource, /id: \{ not: loginToken\.id \}/)
  assert.match(magicLoginSource, /magicLoginToken\.deleteMany/)
  assert.match(lifecycleSource, /Your PhotoView\.io login link \[\$\{input\.requestCode\}\]/)
  assert.match(lifecycleSource, /use the email with the newest request code/)
})

test("testimonial links survive signed-out magic-link authentication", () => {
  const proxySource = readFileSync(join(process.cwd(), "src/proxy.ts"), "utf8")
  const loginSource = readFileSync(join(process.cwd(), "src/app/login/page.tsx"), "utf8")
  const loginFormSource = readFileSync(join(process.cwd(), "src/components/auth/magic-login-form.tsx"), "utf8")
  const requestRouteSource = readFileSync(join(process.cwd(), "src/app/api/auth/request-magic-link/route.ts"), "utf8")
  const magicLoginSource = readFileSync(join(process.cwd(), "src/lib/magic-login.ts"), "utf8")
  const magicRouteSource = readFileSync(join(process.cwd(), "src/app/api/auth/magic/route.ts"), "utf8")

  assert.match(proxySource, /pathname === "\/dashboard" && req\.nextUrl\.searchParams\.get\("testimonial"\) === "1"/)
  assert.match(loginSource, /testimonial=\{testimonial\}/)
  assert.match(loginFormSource, /JSON\.stringify\(\{ email: normalizedEmail, next: returnPath, resend, testimonial \}\)/)
  assert.match(requestRouteSource, /testimonial: parsed\.data\.testimonial === true/)
  assert.match(magicLoginSource, /options\.testimonial \? "&testimonial=1"/)
  assert.match(magicLoginSource, /recentToken && !options\.forceResend && !options\.testimonial/)
  assert.match(magicRouteSource, /photoview_magic_login_testimonial/)
  assert.match(magicRouteSource, /"\/dashboard\?testimonial=1"/)
})

test("floating subscriber shortcuts do not cover the website builder controls", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const feedbackSource = readFileSync(join(process.cwd(), "src/components/feedback/subscriber-feedback.tsx"), "utf8")
  const shortcutSource = readFileSync(join(process.cwd(), "src/components/feedback/subscriber-shortcut-tray.tsx"), "utf8")
  const globalStyles = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8")

  assert.match(dashboardSource, /data-dashboard-panel=\{activePanel\}/)
  assert.match(feedbackSource, /shortcutsExpanded/)
  assert.equal((shortcutSource.match(/subscriber-floating-shortcut\s/g) ?? []).length, 2)
  assert.match(shortcutSource, /size-11/)
  assert.match(shortcutSource, /onMouseLeave=\{\(\) => onExpandedChange\(false\)\}/)
  assert.match(globalStyles, /data-dashboard-panel="website"/)
  assert.match(globalStyles, /\.subscriber-floating-shortcut-tray/)
})

test("accordion stories are universal, editable, responsive, and published", () => {
  const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8")
  const dashboard = source("src/components/portfolio/portfolio-dashboard.tsx")
  const controls = source("src/components/portfolio/website-builder/website-story-accordion-controls.tsx")
  const canvas = source("src/components/portfolio/website-builder/website-live-canvas.tsx")
  const preview = source("src/components/site/website-draft-preview.tsx")
  const experience = source("src/components/website/website-story-accordion.tsx")
  const selector = source("src/components/portfolio/website-builder/website-template-selector.tsx")

  assert.match(dashboard, /<WebsiteStoryAccordionControls/)
  assert.match(controls, /Accordion story/)
  assert.match(controls, /Show on website/)
  assert.match(canvas, /websiteSettings\.storyAccordion\.enabled/)
  assert.match(preview, /settings\.storyAccordion\.enabled/)
  assert.match(experience, /md:flex/)
  assert.match(experience, /md:hidden/)
  assert.match(experience, /object-contain/)
  assert.match(experience, /aria-expanded/)
  assert.doesNotMatch(experience, /object-cover/)
  assert.match(selector, /data-website-template-addon="accordion-story"/)
  assert.match(selector, /Interactive chapters for every template/)
  assert.match(selector, /accordionMatchesSearch/)
  assert.match(dashboard, /storyAccordion: \{ \.\.\.current\.storyAccordion, enabled: true \}/)
  assert.match(dashboard, /navigateWebsiteWalkthrough\(\{ kind: "story-accordion" \}\)/)
})

test("Scroll Stack archive links portfolio covers when more than one portfolio is selected", () => {
  const experience = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")

  assert.match(experience, /stories\.length > 1/)
  assert.match(experience, /archiveStories\.map\(\(story\) => \(\{/)
  assert.match(experience, /href: story\.href/)
  assert.match(experience, /href=\{item\.href \|\| undefined\}/)
  assert.match(experience, /\{item\.title\}/)
  assert.match(experience, /portfolio cover/)
})

test("Scroll Stack honors individual home-block controls in canvas and preview", () => {
  const experience = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")
  const canvas = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-live-canvas.tsx"), "utf8")
  const preview = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const portfolioControls = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-portfolio-content-controls.tsx"), "utf8")

  for (const marker of ["data-scroll-stack-intro", "data-scroll-stack-featured-work", "data-scroll-stack-photo-filmstrip", "data-scroll-stack-portfolio-grid"]) {
    assert.match(experience, new RegExp(marker))
  }
  assert.match(experience, /style=\{\{ order: blockOrder\("featuredPortfolio"\) \}\}/)
  assert.match(experience, /showFeaturedPortfolio \? \(/)
  assert.match(experience, /showFeaturedHeadline && featuredHeadline/)
  assert.match(experience, /showIntroHeadline && introHeadline/)
  assert.match(experience, /showPortfolioGridHeadline \? \(/)
  assert.match(canvas, /showFeaturedPortfolio=\{websiteSettings\.enabledBlocks\.featuredPortfolio\}/)
  assert.match(preview, /showFeaturedPortfolio=\{settings\.enabledBlocks\.featuredPortfolio \|\| quietSequenceUsesPortfolioGrid\}/)
  assert.match(portfolioControls, /Display style is set by this template/)
  assert.match(portfolioControls, /fixedPortfolioPresentation \? \(/)
})

test("every selectable website template exposes only functional home controls", () => {
  const rulesSource = readFileSync(join(process.cwd(), "src/lib/website-builder-rules.ts"), "utf8")
  const selectableTemplatesSource = rulesSource.match(/export const SELECTABLE_WEBSITE_TEMPLATE_IDS = \[([\s\S]*?)\] as const/)?.[1] ?? ""
  const templateIds = [...selectableTemplatesSource.matchAll(/"([a-z-]+)"/g)].map((match) => match[1])

  assert.equal(templateIds.length, 33)
  for (const templateId of templateIds) {
    const capabilities = getWebsiteTemplateHomeCapabilities(templateId as Parameters<typeof getWebsiteTemplateHomeCapabilities>[0])
    assert.ok(capabilities.blocks.length > 0 || templateId === "blank-canvas", `${templateId} needs at least one usable home control`)
    assert.equal(new Set(capabilities.blocks).size, capabilities.blocks.length, `${templateId} repeats a home control`)
    for (const headlineBlock of capabilities.headlineBlocks) {
      assert.ok(capabilities.blocks.includes(headlineBlock), `${templateId} exposes an orphan headline control`)
    }
    for (const bodyBlock of capabilities.bodyBlocks) {
      assert.ok(capabilities.blocks.includes(bodyBlock), `${templateId} exposes an orphan body control`)
    }
  }

  const dashboard = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const menu = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-home-block-menu.tsx"), "utf8")
  const editor = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-section-editor.tsx"), "utf8")
  const story = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")
  const inspired = readFileSync(join(process.cwd(), "src/components/site/inspired-portfolio-experience.tsx"), "utf8")

  assert.match(dashboard, /getWebsiteTemplateHomeCapabilities\(websiteSettings\.template\)/)
  assert.match(dashboard, /visibleWebsiteHomeBlockKeys/)
  assert.match(menu, /Every block shown here can be edited or switched on and off/)
  assert.match(editor, /showActiveHeadlineControl/)
  assert.match(editor, /showActiveBodyControl/)
  assert.match(editor, /canReorderHomeBlocks/)
  assert.match(story, /signatureWorkVisible/)
  assert.match(story, /showIntro \|\| showFeaturedPortfolio/)
  assert.match(inspired, /const visibleStories = useMemo\(\(\) => showFeaturedPortfolio \? stories : \[\]/)
  assert.match(inspired, /const heroSource = showHero \?/)
})

test("published story templates switch to their compact layout at the phone breakpoint", () => {
  const experience = readFileSync(join(process.cwd(), "src/components/site/story-portfolio-experience.tsx"), "utf8")

  assert.match(experience, /compact: compactOverride/)
  assert.match(experience, /window\.matchMedia\("\(max-width: 767px\)"\)/)
  assert.match(experience, /const compact = compactOverride \?\? viewportCompact/)
  assert.match(experience, /mediaQuery\.addEventListener\("change", syncCompactLayout\)/)
  assert.match(experience, /mediaQuery\.removeEventListener\("change", syncCompactLayout\)/)
})

test("studio split hides portfolio chrome for a static hero and single-project navigation", () => {
  const inspired = readFileSync(join(process.cwd(), "src/components/site/inspired-portfolio-experience.tsx"), "utf8")
  const studioSplit = inspired.match(/if \(template === "studio-split"\) \{([\s\S]*?)\n  if \(template === "triptych-stage"\)/)?.[1] ?? ""

  assert.match(studioSplit, /\{activeStory \? \(/)
  assert.match(studioSplit, /\{activeStory\.name\}/)
  assert.match(studioSplit, /\{visibleStories\.length > 1 \? \(/)
  assert.doesNotMatch(studioSplit, /\{activeStory\?\.name\}/)
})

test("Accordion story has complete AI help, tooltips, and a guided tour", () => {
  const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8")
  const help = source("src/lib/ai-help-knowledge.ts")
  const controls = source("src/components/portfolio/website-builder/website-story-accordion-controls.tsx")
  const dashboard = source("src/components/portfolio/portfolio-dashboard.tsx")
  const tours = source("src/lib/website-walkthroughs.ts")

  assert.match(help, /title: "Accordion story"/)
  assert.match(help, /Origin is only starter text meaning where the story began/)
  assert.match(help, /separate from the regular About page/)
  assert.match(controls, /How Accordion story works/)
  assert.match(controls, /title="Show or hide the complete Accordion story section/)
  assert.match(controls, /title="The short chapter name visitors click/)
  assert.match(tours, /label: "Create an Accordion story"/)
  assert.match(tours, /title: "Create an Accordion story"/)
  assert.match(tours, /accordion-open/)
  assert.match(tours, /accordion-preview/)
  assert.match(tours, /two to six chapters/)
  assert.match(dashboard, /destination\.kind === "story-accordion"/)
  assert.match(dashboard, /\[data-website-story-accordion-controls\]/)
})

test("email signup forms have simple AI help, a guided tour, and a release announcement", () => {
  const source = (path: string) => readFileSync(join(process.cwd(), path), "utf8")
  const dashboard = readWebsiteBuilderImplementation()
  const help = source("src/lib/ai-help-recipes.ts")
  const menu = source("src/components/portfolio/website-builder/website-home-block-menu.tsx")
  const notifications = source("src/components/portfolio/release-notifications.tsx")
  const tours = source("src/lib/website-walkthroughs.ts")

  assert.match(help, /id: "email-signup-form"/)
  assert.match(help, /Open My Website > Home page blocks\./)
  assert.match(help, /Select Email signup form\./)
  assert.match(tours, /label: "Add a lead capture form"/)
  assert.match(tours, /title: "How to add a lead capture form to your website"/)
  assert.match(dashboard, /destination\.kind === "email-signup"/)
  assert.match(dashboard, /data-website-custom-block-type/)
  assert.match(menu, /data-website-email-signup-add/)
  assert.match(notifications, /Add your existing email signup form/)
  assert.match(notifications, /My Website → Home page blocks → Email signup form/)
  assert.match(notifications, /Take a Tour → Add a lead capture form/)
})

test("dashboard uses persistent Gallery to Portfolio to Photo organization and explains portfolio autosave", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const aiHelpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const groupLibrarySource = readFileSync(join(process.cwd(), "src/lib/portfolio-groups.ts"), "utf8")
  const persistenceSource = readFileSync(join(process.cwd(), "src/lib/portfolio-persistence.ts"), "utf8")
  const galleryRouteSource = readFileSync(join(process.cwd(), "src/app/api/portfolio/galleries/route.ts"), "utf8")
  const groupRouteSource = readFileSync(join(process.cwd(), "src/app/api/portfolio/groups/route.ts"), "utf8")
  const groupRenameRouteSource = readFileSync(join(process.cwd(), "src/app/api/portfolio/groups/[groupId]/route.ts"), "utf8")
  const photoMoveRouteSource = readFileSync(join(process.cwd(), "src/app/api/portfolio/galleries/[galleryId]/photos/[photoId]/move/route.ts"), "utf8")
  const schemaSource = readFileSync(join(process.cwd(), "prisma/schema.prisma"), "utf8")
  const globalStyles = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8")

  assert.match(dashboardSource, />Galleries</)
  assert.match(dashboardSource, />Current gallery</)
  assert.match(dashboardSource, /currentPortfolioGroupDisplayName/)
  assert.match(dashboardSource, /"My Gallery"/)
  assert.match(dashboardSource, /data-testid="rename-current-gallery"/)
  assert.match(dashboardSource, /Add new gallery/)
  assert.match(dashboardSource, /Create a new empty gallery and give it a clear name/)
  assert.match(dashboardSource, /You can add or move individual portfolios later from Settings → Portfolio/)
  assert.match(dashboardSource, /Give your first gallery a name that is meaningful to you/)
  assert.doesNotMatch(dashboardSource, /To create an empty gallery instead/)
  assert.doesNotMatch(dashboardSource, /Organize unfiled portfolios/)
  assert.match(aiHelpSource, /original gallery is called My Gallery/)
  assert.match(aiHelpSource, /Choose Add new gallery to create a new, empty parent gallery/)
  assert.doesNotMatch(aiHelpSource, /Organize unfiled portfolios/)
  assert.match(dashboardSource, /Rename .* gallery/)
  assert.match(dashboardSource, /id="rename-gallery-title">Rename gallery/)
  assert.match(dashboardSource, /Choose a new name for this gallery/)
  assert.match(dashboardSource, /Rename “My Gallery” to/)
  assert.match(dashboardSource, /Rename “\$\{group\.name\}” to “\$\{requestedName\}”/)
  assert.match(dashboardSource, /No portfolios or photos will be moved or deleted/)
  assert.doesNotMatch(dashboardSource, /window\.prompt\("Rename this gallery"/)
  assert.match(dashboardSource, /Delete .* gallery/)
  assert.match(dashboardSource, /deletePortfolioGroup/)
  assert.match(dashboardSource, />Portfolios</)
  assert.match(dashboardSource, /Add new portfolio/)
  assert.match(dashboardSource, /Move to another portfolio/)
  assert.match(dashboardSource, /movePhotoToPortfolio/)
  assert.match(dashboardSource, /Move selected photos to portfolio/)
  assert.match(dashboardSource, /moveLibraryPhotosToPortfolio/)
  assert.match(dashboardSource, /Photos live in this portfolio; portfolios assigned to the same named gallery are grouped together/)
  assert.match(dashboardSource, /No Save button is needed\. Cover, visibility, order, and deletion changes save automatically\./)
  assert.match(dashboardSource, /setPortfolioSaveError\(error instanceof Error \? error\.message/)
  assert.match(dashboardSource, /result\?\.error \|\| "A portfolio change could not be saved\."/)
  assert.match(dashboardSource, /portfolioSaveError \|\| "A change could not be saved\. Please try it again\."/)
  assert.match(persistenceSource, /galleryName: gallery\.galleryName/)
  assert.match(persistenceSource, /class PortfolioGalleryValidationError extends Error/)
  assert.match(persistenceSource, /code: "PASSWORD_REQUIRED"/)
  assert.match(galleryRouteSource, /error instanceof PortfolioGalleryValidationError/)
  assert.match(galleryRouteSource, /status: 400/)
  assert.match(groupRouteSource, /createWorkspacePortfolioGroup/)
  assert.match(groupRouteSource, /status: 409/)
  assert.match(groupLibrarySource, /A gallery with that name already exists/)
  assert.match(groupRenameRouteSource, /renameWorkspacePortfolioGroup/)
  assert.match(groupRenameRouteSource, /deleteWorkspacePortfolioGroup/)
  assert.match(groupRenameRouteSource, /portfolioCount > 0/)
  assert.match(photoMoveRouteSource, /targetGalleryId/)
  assert.match(photoMoveRouteSource, /tx\.photo\.update/)
  assert.match(photoMoveRouteSource, /storageUsedBytes/)
  assert.match(schemaSource, /model PortfolioGroup/)
  assert.match(globalStyles, /data-portfolio-menu-open="true"/)
})

test("subscriber downloads use a real portfolio photo and never a display-cover fallback", () => {
  const dashboardSource = readWebsiteBuilderImplementation()

  assert.match(dashboardSource, /const activeDownloadPhoto = activePhoto/)
  assert.match(dashboardSource, /activeGallery\.coverPhotoId === photo\.id/)
  assert.match(dashboardSource, /const activeDownloadUrl = getMeteredPhotoUrl\(activeGallery\.id, activeDownloadPhoto, "download"\)/)
  assert.match(dashboardSource, /\(activeGallery\.allowDownloads \?\? true\) && activeDownloadUrl/)
  assert.match(dashboardSource, /download\s+href=\{activeDownloadUrl\}/)
  assert.doesNotMatch(dashboardSource, /getMeteredPhotoUrl\(activeGallery\.id, activePhoto, "download"\) \?\? activeGallery\.cover/)
})

test("subscriber shortcuts stay off authentication and SuperAdmin screens", () => {
  const feedbackSource = readFileSync(join(process.cwd(), "src/components/feedback/subscriber-feedback.tsx"), "utf8")

  assert.match(feedbackSource, /pathname === "\/dashboard" \|\| pathname\.startsWith\("\/dashboard\/"\)/)
  assert.doesNotMatch(feedbackSource, /showFloatingShortcuts = !\(pathname === "\/account"/)
})

test("QR codes are generated privately for PhotoView.io and verified published custom-domain links", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const publicGallerySource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")
  const qrRouteSource = readFileSync(join(process.cwd(), "src/app/api/qr-code/route.ts"), "utf8")
  const qrTargetSource = readFileSync(join(process.cwd(), "src/lib/qr-code-target.ts"), "utf8")

  assert.doesNotMatch(dashboardSource, /api\.qrserver\.com/)
  assert.doesNotMatch(publicGallerySource, /api\.qrserver\.com/)
  assert.match(dashboardSource, /\/api\/qr-code\?target=/)
  assert.match(publicGallerySource, /\/api\/qr-code\?target=/)
  assert.match(qrTargetSource, /hostname === "photoview\.io"/)
  assert.match(qrTargetSource, /hostname\.endsWith\("\.photoview\.io"\)/)
  assert.match(qrTargetSource, /target\.protocol !== "https:"/)
  assert.match(qrRouteSource, /isPublishedCustomDomain/)
  assert.match(qrRouteSource, /"Cache-Control": "private, no-store"/)
  assert.match(qrRouteSource, /"X-Content-Type-Options": "nosniff"/)
})

test("public portfolios keep sharing guidance inside the share dialog", () => {
  const publicGallerySource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")

  assert.doesNotMatch(publicGallerySource, /Sharing shows one cover preview and links viewers to all/)
  assert.match(publicGallerySource, /What social media receives/)
  assert.match(publicGallerySource, /<span className="font-semibold">In the post:<\/span> one cover preview/)
  assert.match(publicGallerySource, /<span className="font-semibold">After clicking:<\/span> all/)
})

test("dashboard avoids an initial no-op save and offers stale-data recovery", () => {
  const dashboardSource = readWebsiteBuilderImplementation()

  assert.match(dashboardSource, /lastPersistedGalleriesRef = useRef\(JSON\.stringify\(startingGalleries\)\)/)
  assert.match(dashboardSource, /serializedGalleries === lastPersistedGalleriesRef\.current/)
  assert.match(dashboardSource, /result\?\.code === "STALE_PORTFOLIO_STATE"/)
  assert.match(dashboardSource, /Refresh latest data/)
})

test("website builder restores the focused section and shows publish state", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const toolbarSource = readFileSync(join(process.cwd(), "src/components/portfolio/website-builder/website-builder-toolbar.tsx"), "utf8")
  const draftRouteSource = readFileSync(join(process.cwd(), "src/app/api/website/draft/route.ts"), "utf8")

  assert.match(dashboardSource, /\[activePanel, activeWebsiteSectionKey, websitePreviewScrollRef\]/)
  assert.match(dashboardSource, /preview\.scrollTop \+ sectionTop - previewTop - preview\.clientHeight \/ 4/)
  assert.match(dashboardSource, /window\.setTimeout\(scrollToActiveSection, 400\)/)
  assert.match(dashboardSource, /websiteBuilderPage === "blog" && \(/)
  assert.match(dashboardSource, /websiteBuilderPage === "home" && !isStoryPortfolioWebsite && websiteSettings\.enabledBlocks\.hero/)
  assert.match(toolbarSource, /Draft—not live/)
  assert.match(toolbarSource, /Draft saved—not live yet/)
  assert.match(toolbarSource, /Preview & publish/)
  assert.match(dashboardSource, /setWebsiteHasUnpublishedChanges\(Boolean\(payload\.hasUnpublishedChanges\)\)/)
  assert.match(draftRouteSource, /website\.draftBody !== website\.publishedBody/)
  assert.match(draftRouteSource, /website\.publishedAt/)
  assert.match(draftRouteSource, /publishedAt, settings: null/)
})

test("settings use the Gallery to Portfolio to Photo terminology consistently", () => {
  const dashboardSource = readWebsiteBuilderImplementation()
  const modelSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard-model.ts"), "utf8")
  const aiHelpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")

  assert.match(modelSource, /id: "gallery", label: "Portfolio"/)
  assert.match(dashboardSource, /"Portfolio controls"/)
  assert.match(dashboardSource, /defaultValue=\{activeGallery\.name\}/)
  assert.match(dashboardSource, /persistActiveGalleryField\(\{ name: nextName \}\)/)
  assert.match(dashboardSource, /Rename this portfolio here\. The new name saves when you leave the field\./)
  assert.match(dashboardSource, /Gallery assignment/)
  assert.match(dashboardSource, /<option value="">My Gallery \(default\)<\/option>/)
  assert.doesNotMatch(dashboardSource, /<option value="">Unfiled portfolios<\/option>/)
  assert.match(dashboardSource, /Portfolio name/)
  assert.match(aiHelpSource, /title: "Renaming portfolios and galleries"/)
  assert.match(aiHelpSource, /Settings, Portfolio, and Portfolio controls/)
  assert.match(dashboardSource, /Each SmugMug gallery becomes its own PhotoView\.io portfolio/)
  assert.doesNotMatch(aiHelpSource, /Gallery settings/)
  assert.match(dashboardSource, /activeSettingsTab\.label\.endsWith\("Settings"\) \? "" : " settings"/)
})

test("unsafe account APIs reject browser requests from other origins", () => {
  assert.equal(
    isSameOriginRequest(new Request("https://photoview.io/api/account", {
      headers: { origin: "https://photoview.io" },
      method: "POST",
    })),
    true,
  )
  assert.equal(
    isSameOriginRequest(new Request("https://photoview.io/api/account", {
      headers: { origin: "https://attacker.example" },
      method: "POST",
    })),
    false,
  )
  assert.equal(
    isSameOriginRequest(new Request("http://0.0.0.0:4173/api/auth/request-magic-link", {
      headers: {
        host: "localhost:4173",
        origin: "http://localhost:4173",
      },
      method: "POST",
    })),
    true,
  )
  assert.equal(
    isSameOriginRequest(new Request("http://0.0.0.0:4173/api/auth/request-magic-link", {
      headers: {
        host: "localhost:4173",
        origin: "http://attacker.example",
      },
      method: "POST",
    })),
    false,
  )
  assert.equal(
    isSameOriginRequest(new Request("https://photoview.io/api/account", {
      headers: { "sec-fetch-site": "cross-site" },
      method: "POST",
    })),
    false,
  )

  const proxySource = readFileSync(join(process.cwd(), "src/proxy.ts"), "utf8")
  for (const prefix of [
    "/api/account",
    "/api/analytics",
    "/api/auth/request-magic-link",
    "/api/cancel-survey",
    "/api/contact",
    "/api/gallery-access",
    "/api/import/token",
    "/api/portfolio",
    "/api/secure-share",
    "/api/stripe/customer-portal",
    "/api/trial",
    "/api/website",
  ]) {
    assert.match(proxySource, new RegExp(prefix.replaceAll("/", "\\/")))
  }
  assert.match(proxySource, /isUnsafeMethod && requiresSameOrigin && !isSameOriginRequest\(req\)/)
})

test("protected pages keep the full security policy while preventing framing", () => {
  const nextConfigSource = readFileSync(join(process.cwd(), "next.config.ts"), "utf8")

  assert.match(nextConfigSource, /protectedContentSecurityPolicy = `\$\{contentSecurityPolicy\}; frame-ancestors 'none'`/)
  assert.match(nextConfigSource, /"Content-Security-Policy", value: protectedContentSecurityPolicy/)
  assert.match(nextConfigSource, /"script-src-attr 'none'"/)
  assert.match(nextConfigSource, /"Origin-Agent-Cluster", value: "\?1"/)
  assert.match(nextConfigSource, /"X-Permitted-Cross-Domain-Policies", value: "none"/)
})

test("scheduled-job bearer authorization rejects missing and incorrect secrets", () => {
  const request = (authorization?: string) => new Request("https://photoview.io/api/health/check", {
    headers: authorization ? { authorization } : {},
  })

  assert.equal(hasAuthorizedBearerSecret(request(), ["expected"]), false)
  assert.equal(hasAuthorizedBearerSecret(request("Basic expected"), ["expected"]), false)
  assert.equal(hasAuthorizedBearerSecret(request("Bearer wrong"), ["expected"]), false)
  assert.equal(hasAuthorizedBearerSecret(request("Bearer expected"), ["expected"]), true)
  assert.equal(hasAuthorizedBearerSecret(request("Bearer alternate"), ["expected", "alternate"]), true)
  assert.equal(hasAuthorizedBearerSecret(request("Bearer "), [undefined, ""]), false)
})

test("public JSON routes return validation errors for malformed bodies", () => {
  const registrationSource = readFileSync(join(process.cwd(), "src/app/api/trial/register/route.ts"), "utf8")
  const cancellationSource = readFileSync(join(process.cwd(), "src/app/api/cancel-survey/route.ts"), "utf8")

  assert.match(registrationSource, /request\.json\(\)\.catch\(\(\) => null\)/)
  assert.match(cancellationSource, /request\.json\(\)\.catch\(\(\) => null\)/)
})

test("application and root failures have recoverable error boundaries", () => {
  const errorSource = readFileSync(join(process.cwd(), "src/app/error.tsx"), "utf8")
  const globalErrorSource = readFileSync(join(process.cwd(), "src/app/global-error.tsx"), "utf8")

  assert.match(errorSource, /onClick=\{reset\}/)
  assert.match(globalErrorSource, /<html lang="en">/)
  assert.match(globalErrorSource, /onClick=\{reset\}/)
})

test("portfolio photo size control resizes the grid and changes its column count", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")

  assert.match(dashboardSource, /aria-label="Portfolio photo size"/)
  assert.match(dashboardSource, /setPortfolioPhotoScale\(Number\(event\.target\.value\)\)/)
  assert.match(dashboardSource, /gridTemplateColumns: `repeat\(auto-fill, minmax\(min\(100%, \$\{portfolioPhotoTileMinimum\}px\), 1fr\)\)`/)
  assert.doesNotMatch(dashboardSource, /className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4"/)
})

test("native Photoshop documents are accepted, signature-checked, and rendered from a separate preview", () => {
  assert.equal(isPhotoshopFileName("finished-edit.PSD"), true)
  assert.equal(isPhotoshopFileName("large-composite.psb"), true)
  assert.equal(isPhotoshopContentType("image/vnd.adobe.photoshop"), true)
  assert.equal(isAllowedPortfolioImageContentType("image/vnd.adobe.photoshop"), true)
  assert.equal(PHOTOSHOP_UPLOAD_SAFETY_BYTES, 500 * 1024 * 1024)
  assert.equal(photoshopFileVersion(new Uint8Array([0x38, 0x42, 0x50, 0x53, 0, 1])), 1)
  assert.equal(photoshopFileVersion(new Uint8Array([0x38, 0x42, 0x50, 0x53, 0, 2])), 2)
  assert.equal(photoshopFileVersion(new Uint8Array([0x4e, 0x4f, 0x50, 0x45, 0, 1])), null)

  const uploadRoute = readFileSync(join(process.cwd(), "src/app/api/storage/upload/route.ts"), "utf8")
  const clientUpload = readFileSync(join(process.cwd(), "src/lib/client-photo-upload.ts"), "utf8")
  assert.match(uploadRoute, /getPhotoObjectRange\(reference, 0, 5\)/)
  assert.match(uploadRoute, /photoshop-preview/)
  assert.match(clientUpload, /createPhotoshopPreview\(file\)/)
  assert.match(clientUpload, /previewUploadUrl/)
})

test("JPEG XL originals are accepted and rendered from server-prepared display copies", () => {
  const uploadRulesSource = readFileSync(join(process.cwd(), "src/lib/portfolio-upload-rules.ts"), "utf8")
  const clientUploadSource = readFileSync(join(process.cwd(), "src/lib/client-photo-upload.ts"), "utf8")
  const storageUploadSource = readFileSync(join(process.cwd(), "src/app/api/storage/upload/route.ts"), "utf8")

  assert.equal(isJpegXlFileName("finished-image.JXL"), true)
  assert.equal(isJpegXlContentType("image/jxl"), true)
  assert.equal(hasJpegXlSignature(Uint8Array.from([0xff, 0x0a])), true)
  assert.equal(hasJpegXlSignature(Uint8Array.from([0x00, 0x00, 0x00, 0x0c, 0x4a, 0x58, 0x4c, 0x20, 0x0d, 0x0a, 0x87, 0x0a])), true)
  assert.match(uploadRulesSource, /image\/jxl/)
  assert.match(uploadRulesSource, /\.jxl/)
  assert.doesNotMatch(clientUploadSource, /createJpegXlPreview/)
  assert.match(clientUploadSource, /secure display-copy preparation/)
  assert.match(storageUploadSource, /createServerJpegXlPreview\(originalBytes\)/)
  assert.match(storageUploadSource, /displayCopyRequired: isPhotoshop \|\| isJpegXl/)
  assert.match(storageUploadSource, /previewReference: trustedPreviewReference/)
  assert.match(storageUploadSource, /hasJpegXlSignature/)
})

test("mobile JPEG XL uploads transfer the original without preparing a browser preview", async () => {
  const originalFetch = globalThis.fetch
  const requests: Array<{ input: string; init?: RequestInit }> = []
  const statuses: string[] = []
  globalThis.fetch = async (input, init) => {
    requests.push({ input: String(input), init })
    if (String(input) === "/api/storage/upload" && init?.method === "POST") {
      return Response.json({
        contentType: "image/jxl",
        reference: "r2://photos/portfolio-photo/workspace/gallery/original/photo.jxl-random",
        uploadUrl: "https://uploads.example.test/photo.jxl",
      })
    }
    if (String(input) === "https://uploads.example.test/photo.jxl") return new Response(null, { status: 200 })
    return Response.json({
      downloadUrl: "/api/media/gallery/photo-1?variant=download",
      ok: true,
      pathname: "portfolio/photo.jxl",
      provider: "r2",
      size: 4,
      url: "/api/media/gallery/photo-1",
    })
  }

  try {
    const file = new File([Uint8Array.from([0xff, 0x0a, 1, 2])], "photo.jxl", { type: "image/jxl" })
    await uploadPhotoFromClient("portfolio/photo.jxl", file, {
      galleryId: "gallery",
      onStatus: (status) => statuses.push(status),
    })

    assert.equal(requests.length, 3)
    assert.equal(requests[1]?.input, "https://uploads.example.test/photo.jxl")
    assert.equal(requests[1]?.init?.body, file)
    const completed = JSON.parse(String(requests[2]?.init?.body)) as Record<string, unknown>
    assert.equal(completed.previewReference, undefined)
    assert.match(statuses.join("\n"), /secure display-copy preparation/)
  } finally {
    globalThis.fetch = originalFetch
  }
})

test("server JPEG XL display-copy preparation validates decoded pixels before encoding", async () => {
  const decoded = {
    data: new Uint8ClampedArray([255, 0, 0, 255, 0, 255, 0, 255]),
    height: 1,
    width: 2,
  }
  let encodedDimensions: [number, number] | undefined
  const result = await createServerJpegXlPreview(Uint8Array.from([0xff, 0x0a]), {
    decode: async () => decoded,
    encodeWebp: async (image) => {
      encodedDimensions = [image.width, image.height]
      return Uint8Array.from([1, 2, 3])
    },
  })

  assert.deepEqual(result, Uint8Array.from([1, 2, 3]))
  assert.deepEqual(encodedDimensions, [2, 1])
  await assert.rejects(
    createServerJpegXlPreview(Uint8Array.from([0xff, 0x0a]), {
      decode: async () => ({ ...decoded, data: new Uint8ClampedArray(4) }),
      encodeWebp: async () => Uint8Array.from([1]),
    }),
    /incomplete image/,
  )
})

test("JPEG XL decoding loads one stable public codec and can retry initialization", async () => {
  const decoder = async () => new ImageData(1, 1)
  const wasmBinary = Uint8Array.from([0, 97, 115, 109]).buffer
  const initializedWith: ArrayBuffer[] = []
  const fetchedPaths: string[] = []

  const loadDecoder = createJpegXlDecoderLoader({
    fetchAsset: async (path) => {
      fetchedPaths.push(String(path))
      return new Response(wasmBinary)
    },
    importDecoder: async () => ({
      default: decoder,
      init: async ({ wasmBinary: suppliedBinary }) => {
        initializedWith.push(suppliedBinary)
      },
    }),
  })

  const [first, concurrent] = await Promise.all([loadDecoder(), loadDecoder()])
  assert.equal(first, decoder)
  assert.equal(concurrent, decoder)
  assert.deepEqual(fetchedPaths, ["/codecs/jpeg-xl/jxl_dec.wasm"])
  assert.deepEqual(initializedWith, [wasmBinary])

  let attempts = 0
  const retryingLoader = createJpegXlDecoderLoader({
    fetchAsset: async () => {
      attempts += 1
      return attempts === 1 ? new Response(null, { status: 503 }) : new Response(wasmBinary)
    },
    importDecoder: async () => ({
      default: decoder,
      init: async () => undefined,
    }),
  })

  await assert.rejects(retryingLoader(), /JPEG XL decoder could not be loaded/)
  assert.equal(await retryingLoader(), decoder)
  assert.equal(attempts, 2)
})

test("public navigation opens dedicated pages instead of fragile homepage anchors", () => {
  const headerSource = readFileSync(join(process.cwd(), "src/components/site/site-header.tsx"), "utf8")
  const homepageSource = readFileSync(join(process.cwd(), "src/app/page.tsx"), "utf8")

  for (const destination of ["/solutions", "/photography-website-templates", "/for-photographers", "/portfolio-comparison", "/pricing", "/articles", "/tutorials"]) {
    assert.match(headerSource, new RegExp(destination.replaceAll("/", "\\/")))
  }
  assert.doesNotMatch(headerSource, /\/#(?:features|multiple-websites|workflow|sharing)/)

  for (const sectionId of ["features", "sharing", "workflow", "pricing"]) {
    assert.match(
      homepageSource,
      new RegExp(`id="${sectionId}" className="[^"]*scroll-mt-`),
    )
  }
})

test("production migrations retry temporary database connection failures", async () => {
  const packageSource = readFileSync(join(process.cwd(), "package.json"), "utf8")
  const attempts = [
    { code: 1, output: "Error: P1001: Can't reach database server" },
    { code: 0, output: "No pending migrations to apply." },
  ]
  const delays: number[] = []

  assert.match(packageSource, /node scripts\/deploy-production-migrations\.mjs/)
  assert.equal(isRetryableMigrationFailure(attempts[0].output), true)
  assert.equal(isRetryableMigrationFailure("Error: P3009: failed migrations"), false)

  await deployMigrationsWithRetry({
    runMigration: async () => attempts.shift() ?? { code: 0, output: "" },
    sleep: async (milliseconds) => {
      delays.push(milliseconds)
    },
  })

  assert.deepEqual(delays, [3_000])
  assert.equal(attempts.length, 0)
})

test("approved subscriber workflow upgrades are persistent and configurable", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const publicGallerySource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")
  const websitePreviewSource = readFileSync(join(process.cwd(), "src/components/site/website-draft-preview.tsx"), "utf8")
  const showcaseRouteSource = readFileSync(join(process.cwd(), "src/app/api/showcase/route.ts"), "utf8")
  const showcasePageSource = readFileSync(join(process.cwd(), "src/app/showcase/page.tsx"), "utf8")
  const releaseFlagsSource = readFileSync(join(process.cwd(), "src/lib/release-flags.ts"), "utf8")
  const releaseNotificationsSource = readFileSync(join(process.cwd(), "src/components/portfolio/release-notifications.tsx"), "utf8")
  const schemaSource = readFileSync(join(process.cwd(), "prisma/schema.prisma"), "utf8")

  assert.match(dashboardSource, /Use previous photo details/)
  assert.match(dashboardSource, /portfolioOpenMode/)
  assert.match(dashboardSource, /captionAlignment/)
  assert.match(publicGallerySource, /thumbnail-grid/)
  assert.match(publicGallerySource, /captionSizeClass/)
  assert.match(websitePreviewSource, /articleSubmenuItems/)
  assert.match(websitePreviewSource, /typeof document !== "undefined"[\s\S]*?querySelector<HTMLDetailsElement>\("\[data-articles-submenu\]"\)\?\.removeAttribute\("open"\)/)
  assert.match(websitePreviewSource, /className=\{`\$\{contentWidthClass\} relative z-40/)
  assert.doesNotMatch(websitePreviewSource, /openPreviewPage\(page\.key, page\.href\)[^\n]*\{page\.label\}<\/button>/)
  assert.match(websitePreviewSource, /Articles ·/)
  assert.match(showcaseRouteSource, /Only photographs from a public, published portfolio/)
  assert.match(showcaseRouteSource, /if \(!SUBSCRIBER_SHOWCASE_ENABLED\) return showcaseOnHold\(\)/)
  assert.match(showcasePageSource, /if \(!SUBSCRIBER_SHOWCASE_ENABLED\) notFound\(\)/)
  assert.match(releaseFlagsSource, /SUBSCRIBER_SHOWCASE_ENABLED = false/)
  assert.match(releaseNotificationsSource, /Faster photo details and more portfolio control/)
  assert.match(releaseNotificationsSource, /Group Custom Pages beneath the Articles menu/)
  assert.match(schemaSource, /model ShowcaseSubmission/)
  assert.match(schemaSource, /@@unique\(\[workspaceId, galleryId, photoId\]\)/)
})

test("portfolio caption alignment applies across the full viewer width", () => {
  const publicGallerySource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")

  assert.equal(
    publicGallerySource.includes('activePhotoLabel && (\n            <p className={`w-full whitespace-pre-wrap ${captionAlignmentClass} ${captionSizeClass}'),
    true,
  )
  assert.doesNotMatch(
    publicGallerySource,
    /md:flex-row md:justify-between \$\{captionAlignmentClass\}/,
  )
})

test("public gallery navigation stays above long portfolio descriptions", () => {
  const publicGallerySource = readFileSync(join(process.cwd(), "src/components/portfolio/public-gallery-view.tsx"), "utf8")
  const headerStart = publicGallerySource.indexOf("<header className={`border-b px-5 py-4 md:px-8")
  const headerEnd = publicGallerySource.indexOf("</header>", headerStart)
  const headerSource = publicGallerySource.slice(headerStart, headerEnd)

  assert.notEqual(headerStart, -1)
  assert.notEqual(headerEnd, -1)
  assert.match(headerSource, /md:items-start md:justify-between/)
  assert.match(headerSource, /aria-label="Gallery actions"/)
  assert.match(headerSource, /flex w-full min-w-0 flex-nowrap gap-2 overflow-x-auto/)
  assert.ok(headerSource.indexOf("Share gallery") < headerSource.indexOf("{activeGallery.description}"))
})

test("canceled early subscribers receive a one-time Stripe-backed comeback trial", () => {
  const schemaSource = readFileSync(join(process.cwd(), "prisma/schema.prisma"), "utf8")
  const accountSource = readFileSync(join(process.cwd(), "src/app/account/page.tsx"), "utf8")
  const checkoutSource = readFileSync(join(process.cwd(), "src/app/api/stripe/comeback-checkout/route.ts"), "utf8")
  const stripeSource = readFileSync(join(process.cwd(), "src/lib/stripe-rest.ts"), "utf8")
  const webhookSource = readFileSync(join(process.cwd(), "src/lib/stripe-webhook-fulfillment.ts"), "utf8")
  const campaignSource = readFileSync(join(process.cwd(), "scripts/queue-comeback-trial-campaign.ts"), "utf8")
  const outboxSource = readFileSync(join(process.cwd(), "src/lib/support-email-outbox.ts"), "utf8")

  assert.match(schemaSource, /comebackTrialRedeemedAt\s+DateTime\?/)
  assert.match(accountSource, /Restart my free 14-day trial/)
  assert.match(checkoutSource, /subscription\.status !== "CANCELED"/)
  assert.match(checkoutSource, /customerHasOpenStripeSubscription/)
  assert.match(checkoutSource, /trialDays: COMEBACK_TRIAL_DAYS/)
  assert.match(stripeSource, /body\.set\("customer", input\.customerId\)/)
  assert.match(webhookSource, /comebackTrialRedeemedAt: new Date\(\)/)
  assert.match(campaignSource, /marketingConsent && !suppressed && !internal/)
  assert.match(campaignSource, /We checked your PhotoView account before writing/)
  assert.match(campaignSource, /https:\/\/youtu\.be\/4snxazGsOy0/)
  assert.match(outboxSource, /"comeback_trial_offer"/)
})

test("the enhanced workspace interface preserves existing content while clarifying the hierarchy", () => {
  const overviewSource = readFileSync(join(process.cwd(), "src/components/portfolio/photoview-workspace-overview.tsx"), "utf8")
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")
  const helpSource = readFileSync(join(process.cwd(), "src/lib/ai-help-knowledge.ts"), "utf8")
  const tourSource = readFileSync(join(process.cwd(), "src/lib/website-walkthroughs.ts"), "utf8")
  const announcementSource = readFileSync(join(process.cwd(), "src/components/portfolio/release-notifications.tsx"), "utf8")

  assert.match(overviewSource, /Library holds your photographs\. Galleries organize themes\. Portfolios curate the work inside each Gallery\. Websites publish the selections you choose\./)
  assert.match(overviewSource, /without uploading duplicate files or changing the underlying Galleries/)
  assert.match(dashboardSource, /portfolioDashboardScope/)
  assert.match(dashboardSource, /currentGalleryPortfolios/)
  assert.match(dashboardSource, /visibleDashboardPortfolios\.map/)
  assert.doesNotMatch(overviewSource, /fetch\(|axios|prisma|database/)
  assert.match(helpSource, /How PhotoView is organized/)
  assert.match(tourSource, /Library → Galleries → Portfolios → Websites/)
  assert.match(announcementSource, /Keep every existing photo, Gallery, portfolio, website, URL, and published design unchanged/)
})

test("Gallery renaming lives in the Gallery content area and the sidebar can be resized", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")

  assert.match(dashboardSource, /data-testid="rename-current-gallery"/)
  assert.match(dashboardSource, /Rename the Gallery you are currently viewing/)
  assert.doesNotMatch(dashboardSource, /Rename this Gallery without moving or changing its portfolios/)
  assert.match(dashboardSource, /aria-label="Resize dashboard navigation"/)
  assert.match(dashboardSource, /onPointerDown=\{beginDashboardSidebarResize\}/)
  assert.match(dashboardSource, /onKeyDown=\{handleDashboardSidebarResizeKey\}/)
  assert.match(dashboardSource, /DASHBOARD_SIDEBAR_WIDTH_STORAGE_KEY/)
})

test("the subscriber opening screen shows all portfolios while Gallery choices still narrow the view", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")

  assert.match(dashboardSource, /useState<"gallery" \| "all">\("all"\)/)
  assert.match(dashboardSource, /setSelectedPortfolioGroupName\(choice\.name\)[\s\S]*?setPortfolioDashboardScope\("gallery"\)/)
})

test("the workspace organization guide stays compact without losing its actions", () => {
  const overviewSource = readFileSync(join(process.cwd(), "src/components/portfolio/photoview-workspace-overview.tsx"), "utf8")

  assert.match(overviewSource, /grid gap-2 p-3 lg:grid-cols-3/)
  assert.equal((overviewSource.match(/min-h-36 flex-col rounded-md border p-3/g) ?? []).length, 3)
  assert.doesNotMatch(overviewSource, /min-h-52/)
  assert.match(overviewSource, /Open Library/)
  assert.match(overviewSource, /Browse \{galleryCount\}/)
  assert.match(overviewSource, /Create portfolio/)
  assert.match(overviewSource, /Manage websites/)
})

test("Gallery counts and portfolio lists follow stable Gallery IDs before legacy names", () => {
  const dashboardSource = readFileSync(join(process.cwd(), "src/components/portfolio/portfolio-dashboard.tsx"), "utf8")

  assert.match(dashboardSource, /galleryNameById = new Map\(namedGalleries\.map/)
  assert.match(dashboardSource, /resolvePortfolioGroupName\(portfolio, galleryNameById\)/)
  assert.match(dashboardSource, /const currentPortfolioGroupCount = currentGalleryPortfolios\.length/)
  assert.match(dashboardSource, /groupedPortfolios\.find\(\(\[groupName\]\) => groupName === choice\.name\)\?\.\[1\]\.length \?\? 0/)
  assert.doesNotMatch(dashboardSource, /galleries\.filter\(\(portfolio\) => portfolio\.galleryName === choice\.name\)\.length/)
})

test("blank legacy Gallery names remain visible in the Unfiled portfolios sidebar", () => {
  const galleryNameById = new Map([["group-1", "  Landscapes  "]])

  assert.equal(resolvePortfolioGroupName({ galleryName: "" }, galleryNameById), "Unfiled portfolios")
  assert.equal(resolvePortfolioGroupName({ galleryName: "   " }, galleryNameById), "Unfiled portfolios")
  assert.equal(resolvePortfolioGroupName({ galleryName: "Legacy" }, galleryNameById), "Legacy")
  assert.equal(resolvePortfolioGroupName({ portfolioGroupId: "group-1", galleryName: "Legacy" }, galleryNameById), "Landscapes")
  assert.equal(resolvePortfolioGroupName({ portfolioGroupId: "missing", galleryName: "" }, galleryNameById), "Unfiled portfolios")
})
