import { attachSource } from "@/lib/marketing-attribution"
import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/auth"
import { markAbandonedCheckoutStatus } from "@/lib/abandoned-checkout"
import { autoresponderAudiences, autoresponderTags, notifyAutoresponder } from "@/lib/autoresponder"
import { cleanCouponCode, getCouponCodeFailureMessage, recordCouponLead, validateCouponCode } from "@/lib/coupons"
import { getPlanPriceId, getSubscriberPlan } from "@/lib/plans"
import { recordReferralLead } from "@/lib/referrals"
import { sendTrialWelcomeEmail } from "@/lib/lifecycle-email"
import {
  CouponUnavailableError,
  findExistingSubscriberRegistration,
  OneTimeAccessCodeUnavailableError,
  persistPendingTrialCheckout,
  persistTrialRegistration,
  updatePendingTrialCheckoutExternalStatus,
  updateTrialRegistrationExternalStatus,
} from "@/lib/subscriber-onboarding"
import { createStripeCheckoutSession, hasStripeCheckoutConfig } from "@/lib/stripe-rest"
import { getAppUrl } from "@/lib/app-url"
import { recordOperationalEvent } from "@/lib/operational-monitoring"
import { checkRequestRateLimit, requestClientKey } from "@/lib/request-rate-limit"
import { getSubscriberRegistrationReadiness } from "@/lib/subscriber-registration-config"
import { SUBSCRIBER_LICENSE_VERSION } from "@/lib/subscriber-license"
import { sendTrialSignupAlert } from "@/lib/trial-signup-alert"
import { activationEventTypes, recordActivationEvent } from "@/lib/activation-analytics"
import { requestMagicLogin } from "@/lib/magic-login"
import { hasRegistrationSpamSignals } from "@/lib/registration-spam"
import {
  consumeRegistrationEmailVerification,
  validateRegistrationEmailVerification,
} from "@/lib/registration-email-verification"

const trialRegistrationSchema = z.object({
  acceptableUseAccepted: z.literal(true),
  couponCode: z.string().trim().max(80).optional().or(z.literal("")),
  email: z.string().trim().email().max(320),
  emailVerificationToken: z.string().trim().max(200).optional().or(z.literal("")),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  phone: z.string().trim().min(7).max(30).optional().or(z.literal("")),
  planSlug: z.enum(["starter", "growth", "studio", "premier"]).default("starter"),
  billingCycle: z.enum(["monthly", "annual"]).default("annual"),
  referralCode: z.string().trim().max(100).optional().or(z.literal("")),
  studioName: z.string().trim().max(120).optional().or(z.literal("")),
  storageRequested: z.string().trim().max(1_000).optional().or(z.literal("")),
  subscriberLicenseAccepted: z.literal(true),
  termsAccepted: z.literal(true),
  website: z.string().trim().max(2_048).optional().or(z.literal("")),
  marketingConsent: z.boolean().default(false),
  utmCampaign: z.string().trim().max(120).optional().or(z.literal("")),
  utmContent: z.string().trim().max(120).optional().or(z.literal("")),
  utmMedium: z.string().trim().max(120).optional().or(z.literal("")),
  utmSource: z.string().trim().max(120).optional().or(z.literal("")),
})

export async function POST(request: NextRequest) {
  const rateLimit = await checkRequestRateLimit(`trial-register:${requestClientKey(request)}`, 8, 15 * 60 * 1000)
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too many registration attempts.",
        message: "Please wait a few minutes before trying to register again.",
      },
      {
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
        status: 429,
      },
    )
  }

  const payload = await request.json().catch(() => null)
  const parsed = trialRegistrationSchema.safeParse(payload)

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid registration details", issues: parsed.error.flatten() }, { status: 400 })
  }

  const { emailVerificationToken, ...prospect } = parsed.data
  if (hasRegistrationSpamSignals(prospect)) {
    return NextResponse.json({
      error: "Invalid registration details",
      message: "Names and studio names cannot contain promotional links or advertising text.",
    }, { status: 400 })
  }
  const session = await auth()
  const setupSessionVerified = session?.user?.subscriptionStatus === "SETUP_REQUIRED"
    && session.user.email?.trim().toLowerCase() === prospect.email.trim().toLowerCase()
  const emailVerification = setupSessionVerified
    ? null
    : await validateRegistrationEmailVerification(prospect.email, emailVerificationToken ?? "")
  if (!setupSessionVerified && !emailVerification) {
    return NextResponse.json({
      error: "Email verification required",
      message: "Use the secure link sent to your email before starting a trial or activating an invitation.",
    }, { status: 403 })
  }
  const existingSubscriber = await findExistingSubscriberRegistration(prospect.email)
  const canResumeIncompleteCheckout = existingSubscriber?.status === "INCOMPLETE" && !existingSubscriber.stripeCustomerId

  if (existingSubscriber && !canResumeIncompleteCheckout) {
    return NextResponse.json({
      error: "Subscriber account already exists",
      message: "An account already exists for this email. Sign in to manage the trial, plan, payment method, or cancellation.",
    }, { status: 409 })
  }
  const appliedCoupon = await validateCouponCode(prospect.couponCode, prospect.email)
  const requestedCouponCode = cleanCouponCode(prospect.couponCode)

  if (requestedCouponCode && !appliedCoupon) {
    return NextResponse.json({
      error: "Invalid coupon code",
      message: await getCouponCodeFailureMessage(requestedCouponCode, prospect.email),
    }, { status: 400 })
  }

  const plan = getSubscriberPlan(appliedCoupon?.planSlug ?? prospect.planSlug)
  const appUrl = getAppUrl(request)
  const trialStartedAt = new Date()
  const acceptableUseAcceptedAt = trialStartedAt.toISOString()
  const subscriberLicenseAcceptedAt = trialStartedAt.toISOString()
  const termsAcceptedAt = trialStartedAt.toISOString()
  const trialEndsAt = new Date(trialStartedAt)
  trialEndsAt.setDate(trialEndsAt.getDate() + (appliedCoupon?.freeDays ?? plan.trialDays))
  const priceId = getPlanPriceId(plan, prospect.billingCycle)
  const readiness = getSubscriberRegistrationReadiness({
    couponApplied: Boolean(appliedCoupon),
    priceId,
  })

  if (!readiness.ready) {
    await recordOperationalEvent({
      category: "BILLING",
      fingerprint: "registration:configuration",
      message: `Subscriber registration is unavailable because required services are missing: ${readiness.missing.join(", ")}.`,
      metadata: { missingItems: readiness.missing.join(", "), planSlug: plan.slug },
      severity: "CRITICAL",
      source: "/api/trial/register",
    })
    return NextResponse.json({
      error: "Subscriber registration is temporarily unavailable.",
      message: "We cannot securely create your trial right now. Please try again shortly.",
    }, { status: 503 })
  }

  const requiresCheckout = !appliedCoupon && hasStripeCheckoutConfig(priceId)

  const registration = {
    ...prospect,
    planSlug: plan.slug,
    planName: plan.name,
    couponCode: appliedCoupon?.code ?? null,
    referralCode: prospect.referralCode || null,
    storageLimitBytes: plan.storageLimitBytes,
    trialStartedAt: trialStartedAt.toISOString(),
    trialEndsAt: trialEndsAt.toISOString(),
    acceptableUseAcceptedAt,
    acceptableUseVersion: "2026-07-06",
    subscriberLicenseAcceptedAt,
    subscriberLicenseSignerName: `${prospect.firstName.trim()} ${prospect.lastName.trim()}`,
    subscriberLicenseVersion: SUBSCRIBER_LICENSE_VERSION,
    termsAcceptedAt,
    termsVersion: "2026-07-06",
  }

  let subscriberRecord = null
  let pendingCheckoutRecord = null

  try {
    const persistenceInput = {
        acceptableUseAcceptedAt: trialStartedAt,
        acceptableUseVersion: "2026-07-06",
        prospect: {
          ...prospect,
          couponCode: appliedCoupon?.code,
          couponCodeId: appliedCoupon?.couponId ?? undefined,
          oneTimeAccessCodeId: appliedCoupon?.oneTimeAccessCodeId ?? undefined,
          planSlug: plan.slug,
          startupSequenceEnabled: appliedCoupon?.startupSequenceEnabled ?? true,
        },
        trialEndsAt,
        trialStartedAt,
        subscriberLicenseAcceptedAt: trialStartedAt,
        subscriberLicenseSignerName: `${prospect.firstName.trim()} ${prospect.lastName.trim()}`,
        subscriberLicenseVersion: SUBSCRIBER_LICENSE_VERSION,
        termsAcceptedAt: trialStartedAt,
        termsVersion: "2026-07-06",
      }
    if (requiresCheckout) {
      pendingCheckoutRecord = await persistPendingTrialCheckout(persistenceInput)
      if (!pendingCheckoutRecord.persisted) {
        throw new Error(pendingCheckoutRecord.reason)
      }
    } else {
      subscriberRecord = await persistTrialRegistration({
        ...persistenceInput,
        initialStatus: "TRIALING",
        plan,
      })
    }
  } catch (error) {
    if (error instanceof CouponUnavailableError || error instanceof OneTimeAccessCodeUnavailableError) {
      return NextResponse.json({
        error: "Invalid coupon code",
        message: "That coupon code has reached its redemption limit. Please choose another plan or coupon.",
      }, { status: 409 })
    }

    console.error("Trial subscriber record creation failed", error)
    await recordOperationalEvent({
      category: "AUTH",
      fingerprint: "registration:persistence",
      message: error instanceof Error ? error.message : "Trial subscriber record creation failed",
      metadata: { planSlug: plan.slug },
      severity: "CRITICAL",
      source: "/api/trial/register",
    })
    return NextResponse.json({
      error: "Registration could not be saved. Please try again.",
    }, { status: 500 })
  }

  const autoresponderStatus = requiresCheckout
    ? "PENDING_CHECKOUT"
    : appliedCoupon?.startupSequenceEnabled === false
    ? "DISABLED_BY_ADMIN"
    : await notifyAutoresponder({
        addTags: [
          autoresponderTags.trialRegistered,
          ...(requiresCheckout ? [autoresponderTags.checkoutPending] : [autoresponderTags.trial]),
          `photoviewpro:plan:${plan.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          ...(appliedCoupon ? [`photoviewpro:coupon:${appliedCoupon.code}`] : []),
        ],
        email: prospect.email,
        event: "trial_registered",
        firstName: prospect.firstName,
        lastName: prospect.lastName,
        list: autoresponderAudiences.trial,
        metadata: registration,
        removeLists: requiresCheckout ? [] : [autoresponderAudiences.abandonedCheckout],
        removeTags: requiresCheckout ? [] : [autoresponderTags.abandonedCheckout],
      })
  if (appliedCoupon?.kind === "reusable") {
    await recordCouponLead({
      coupon: appliedCoupon,
      email: prospect.email,
      firstName: prospect.firstName,
      lastName: prospect.lastName,
    })
  }
  if (prospect.referralCode) {
    try {
      await recordReferralLead({
        email: prospect.email,
        firstName: prospect.firstName,
        lastName: prospect.lastName,
        referralCode: prospect.referralCode,
      })
    } catch {
      // Referral tracking should never block trial registration.
    }
  }
  const lifecycleEmailStatus = requiresCheckout
    ? "deferred_until_checkout"
    : await sendTrialWelcomeEmail(prospect.email, {
        dashboardUrl: `${appUrl}/dashboard`,
        firstName: prospect.firstName,
        planName: plan.name,
        trialDays: appliedCoupon?.freeDays ?? plan.trialDays,
        trialEndsAt,
      })

  let checkoutUrl: string | null = null
  let checkoutSessionId: string | null = null

  if (!appliedCoupon && hasStripeCheckoutConfig(priceId)) {
    try {
      const session = await createStripeCheckoutSession({
        cancelUrl: `${appUrl}/register?plan=${plan.slug}`,
        customerEmail: prospect.email,
        metadata: {
          email: prospect.email,
          firstName: prospect.firstName,
          lastName: prospect.lastName,
          billingCycle: prospect.billingCycle,
          expectedPriceId: priceId ?? "",
          planSlug: plan.slug,
          storageLimitBytes: String(plan.storageLimitBytes),
          referralCode: prospect.referralCode ?? "",
          pendingTrialSignupId: pendingCheckoutRecord?.persisted ? pendingCheckoutRecord.trialSignupId : "",
          source: "trial_registration",
          studioName: prospect.studioName ?? "",
          acceptableUseAcceptedAt,
          acceptableUseVersion: "2026-07-06",
          subscriberLicenseAcceptedAt,
          subscriberLicenseSignerName: `${prospect.firstName.trim()} ${prospect.lastName.trim()}`,
          subscriberLicenseVersion: SUBSCRIBER_LICENSE_VERSION,
          termsAcceptedAt,
          termsVersion: "2026-07-06",
          utmCampaign: prospect.utmCampaign ?? "",
          utmContent: prospect.utmContent ?? "",
          utmMedium: prospect.utmMedium ?? "",
          utmSource: prospect.utmSource ?? "",
        },
        phone: prospect.phone,
        priceId: priceId!,
        successUrl: `${appUrl}/register/success?session_id={CHECKOUT_SESSION_ID}`,
        trialDays: plan.trialDays,
      })

      checkoutUrl = session.url
      checkoutSessionId = session.id
      await markAbandonedCheckoutStatus(prospect.email, "CHECKOUT_STARTED")
      if (prospect.marketingConsent) {
        await notifyAutoresponder({
          addTags: [autoresponderTags.abandonedCheckout, autoresponderTags.checkoutPending],
          email: prospect.email,
          event: "stripe_checkout_started",
          firstName: prospect.firstName,
          lastName: prospect.lastName,
          list: autoresponderAudiences.abandonedCheckout,
          metadata: { resumeUrl: checkoutUrl },
          source: "PhotoView.io registration",
        })
      }
    } catch (error) {
      console.error("Trial Stripe checkout session creation failed", error)
      await recordOperationalEvent({
        category: "BILLING",
        fingerprint: "registration:stripe-checkout",
        message: error instanceof Error ? error.message : "Trial Stripe checkout session creation failed",
        metadata: { billingCycle: prospect.billingCycle, planSlug: plan.slug },
        severity: "CRITICAL",
        source: "/api/trial/register",
        workspaceId: null,
      })
      if (pendingCheckoutRecord) await updatePendingTrialCheckoutExternalStatus(pendingCheckoutRecord, {
        autoresponderStatus,
      })

      return NextResponse.json({
        autoresponderStatus,
        lifecycleEmailStatus,
        error: "Stripe Checkout could not be started. Please try again.",
        message: "Your account was not created because Stripe Checkout could not be started.",
      }, { status: 502 })
    }
  }

  if (pendingCheckoutRecord) {
    await updatePendingTrialCheckoutExternalStatus(pendingCheckoutRecord, {
      autoresponderStatus,
      checkoutSessionId,
    })
  } else if (subscriberRecord) {
    await updateTrialRegistrationExternalStatus(subscriberRecord, {
      autoresponderStatus,
      checkoutSessionId,
    })
  }

  if (subscriberRecord?.persisted) {
    await recordActivationEvent({
      eventType: activationEventTypes.trialStarted,
      metadata: {
        billingCycle: prospect.billingCycle,
        couponApplied: Boolean(appliedCoupon),
        planSlug: plan.slug,
        utmCampaign: prospect.utmCampaign || null,
        utmContent: prospect.utmContent || null,
        utmMedium: prospect.utmMedium || null,
        utmSource: prospect.utmSource || null,
      },
      path: "/api/trial/register",
      workspaceId: subscriberRecord.workspaceId,
    })
  }

  if (!requiresCheckout) {
    await markAbandonedCheckoutStatus(prospect.email, "CONVERTED")
  }

  if (!requiresCheckout && subscriberRecord?.persisted) {
    await sendTrialSignupAlert({
      subscriptionId: subscriberRecord.subscriptionId,
      workspaceId: subscriberRecord.workspaceId,
    })
  }

  let loginEmailSent = false
  if (appliedCoupon && subscriberRecord?.persisted) {
    try {
      const login = await requestMagicLogin(prospect.email, { forceResend: true })
      loginEmailSent = login.sent
    } catch (error) {
      console.error("Invitation login email creation failed", error)
      await recordOperationalEvent({
        category: "AUTH",
        fingerprint: "registration:invitation-login",
        message: error instanceof Error ? error.message : "Invitation login email creation failed",
        metadata: { planSlug: plan.slug },
        severity: "CRITICAL",
        source: "/api/trial/register",
        workspaceId: subscriberRecord.workspaceId,
      })
    }
  }

  if (emailVerification) await consumeRegistrationEmailVerification(emailVerification.id)

  const response = NextResponse.json({
    autoresponderStatus,
    checkoutSessionId,
    checkoutUrl,
    lifecycleEmailStatus,
    loginEmailSent,
    message: checkoutUrl
      ? "Continue to Stripe to provide a payment method. Your PhotoView account and 14-day trial will be created only after Checkout is completed."
      : appliedCoupon
        ? loginEmailSent
          ? `Your ${plan.name} access is active through ${trialEndsAt.toLocaleDateString()}. A secure login link has been sent to your email.`
          : `Your ${plan.name} access is active through ${trialEndsAt.toLocaleDateString()}. Continue to the login page to request a secure login link.`
      : "Trial registered.",
    registration,
    subscriberRecord,
  })
  const record = pendingCheckoutRecord ?? subscriberRecord
  if (record?.persisted && (!session?.user || setupSessionVerified)) {
    attachSource(request, response, record.trialSignupId, !requiresCheckout)
  }
  return response
}
