import { creditBilling } from "@/lib/marketing-attribution"
import { NextResponse } from "next/server"
import { markAbandonedCheckoutStatus } from "@/lib/abandoned-checkout"
import { autoresponderAudiences, autoresponderTags, notifyAutoresponder } from "@/lib/autoresponder"
import { sendBillingLifecycleEmail } from "@/lib/email-automations"
import { fulfillStripeWebhookEvent } from "@/lib/stripe-webhook-fulfillment"
import {
  isPaidStripeInvoice,
  isStripeSubscriptionCancellationScheduled,
} from "@/lib/stripe-lifecycle-rules"
import { recordOperationalEvent } from "@/lib/operational-monitoring"
import { isSubscriberLifecycleVerificationObject } from "@/lib/stripe-webhook-notification-rules"
import {
  claimStripeWebhookEvent,
  completeStripeWebhookEvent,
  failStripeWebhookEvent,
} from "@/lib/stripe-webhook-idempotency"
import {
  isStripeWebhookModeAllowed,
  matchStripeWebhookSecret,
} from "@/lib/stripe-webhook-signature"
import { sendTrialSignupAlert } from "@/lib/trial-signup-alert"
import { activationEventTypes, recordActivationEvent } from "@/lib/activation-analytics"
import { requestMagicLogin } from "@/lib/magic-login"

async function sendActivatedTrialAlert(fulfillment: {
  subscriptionId?: string | null
  workspaceId?: string | null
}) {
  if (!fulfillment.subscriptionId || !fulfillment.workspaceId) return
  await sendTrialSignupAlert({
    subscriptionId: fulfillment.subscriptionId,
    workspaceId: fulfillment.workspaceId,
  })
}

function getStripeObjectEmail(object: Record<string, unknown>) {
  if (typeof object.customer_email === "string") return object.customer_email
  if (typeof object.email === "string") return object.email

  return typeof object["customer_details"] === "object" &&
    object["customer_details"] &&
    "email" in object["customer_details"] &&
    typeof object["customer_details"].email === "string"
    ? object["customer_details"].email
    : undefined
}

function asMetadataString(value: unknown) {
  return typeof value === "string" ? value : null
}

function getStripeObjectMetadata(object: Record<string, unknown>) {
  return typeof object.metadata === "object" && object.metadata !== null
    ? object.metadata as Record<string, unknown>
    : {}
}

export async function POST(request: Request) {
  const payload = await request.text()
  const signatureHeader = request.headers.get("stripe-signature")

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ error: "Missing STRIPE_WEBHOOK_SECRET" }, { status: 503 })
  }

  const testWebhookSecret = process.env.STRIPE_TEST_WEBHOOK_SECRET?.trim()
  const matchedSecret = signatureHeader
    ? matchStripeWebhookSecret({
        payload,
        primarySecret: process.env.STRIPE_WEBHOOK_SECRET,
        signatureHeader,
        testSecret: testWebhookSecret,
      })
    : null

  if (!matchedSecret) {
    return NextResponse.json({ error: "Invalid Stripe signature" }, { status: 400 })
  }

  let event: {
    id: string
    livemode?: boolean
    type: string
    data: { object: Record<string, unknown> }
  }

  try {
    event = JSON.parse(payload) as typeof event
  } catch {
    return NextResponse.json({ error: "Invalid Stripe payload" }, { status: 400 })
  }

  if (!event.id || !event.type || !event.data?.object) {
    return NextResponse.json({ error: "Incomplete Stripe payload" }, { status: 400 })
  }

  if (!isStripeWebhookModeAllowed({
    livemode: event.livemode === true,
    matchedSecret,
    testSecretConfigured: Boolean(testWebhookSecret),
  })) {
    return NextResponse.json({ error: "Stripe webhook mode mismatch" }, { status: 400 })
  }

  let eventClaimed = false
  try {
    const claim = await claimStripeWebhookEvent({
      id: event.id,
      livemode: event.livemode === true,
      type: event.type,
    })

    if (!claim.acquired) {
      return NextResponse.json({ duplicate: true, received: true, state: claim.state })
    }
    eventClaimed = true

    const fulfillment = await fulfillStripeWebhookEvent(event)

    if (isSubscriberLifecycleVerificationObject(event.data.object)) {
      await completeStripeWebhookEvent(event.id)
      return NextResponse.json({ fulfillment, notificationsSuppressed: true, received: true })
    }

    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded": {
        const session = event.data.object
        const email = fulfillment.email ?? getStripeObjectEmail(session)
        const source = asMetadataString(getStripeObjectMetadata(session).source)
        const isTrialCheckout = source === "trial_registration" || source === "comeback_trial_2026_11"

        if (email && fulfillment.persisted && isTrialCheckout) {
          await notifyAutoresponder({
            addTags: [autoresponderTags.billingConnected, autoresponderTags.trial],
            email,
            event: "trial_billing_connected",
            list: autoresponderAudiences.trial,
            metadata: {
              stripeCheckoutSessionId: session.id,
              stripeCustomerId: session.customer,
              stripeSubscriptionId: session.subscription,
            },
            removeTags: [autoresponderTags.abandonedCheckout, autoresponderTags.checkoutPending],
            removeLists: [autoresponderAudiences.abandonedCheckout],
          })
          await markAbandonedCheckoutStatus(email, "CONVERTED")
        }
        if (email && fulfillment.persisted && isTrialCheckout) {
          await sendBillingLifecycleEmail({
            email,
            firstName: fulfillment.firstName,
            kind: "trial_started",
            metadata: {
              stripeCheckoutSessionId: asMetadataString(session.id),
              stripeCustomerId: asMetadataString(session.customer),
              stripeSubscriptionId: asMetadataString(session.subscription),
            },
            planName: fulfillment.planName,
            subscriptionId: fulfillment.subscriptionId,
            trialEndsAt: fulfillment.trialEndsAt,
            workspaceId: fulfillment.workspaceId,
          })
          await requestMagicLogin(email)
        }
        if (fulfillment.persisted && isTrialCheckout) {
          await sendActivatedTrialAlert(fulfillment)
          await recordActivationEvent({
            eventType: activationEventTypes.trialStarted,
            metadata: { stripeEventId: event.id },
            path: "/api/stripe/webhook",
            workspaceId: fulfillment.workspaceId,
          })
        }
        break
      }
      case "checkout.session.async_payment_failed":
        break
      case "customer.subscription.created": {
        const subscription = event.data.object
        const email = fulfillment.email ?? getStripeObjectEmail(subscription)

        if (email && subscription.status === "trialing") {
          await notifyAutoresponder({
            addTags: [autoresponderTags.billingConnected, autoresponderTags.trial],
            email,
            event: "trial_started",
            list: autoresponderAudiences.trial,
            metadata: {
              stripeCustomerId: subscription.customer,
              stripeSubscriptionId: subscription.id,
            },
            removeTags: [autoresponderTags.checkoutPending],
          })
          await sendBillingLifecycleEmail({
            email,
            firstName: fulfillment.firstName,
            kind: "trial_started",
            metadata: {
              stripeCustomerId: asMetadataString(subscription.customer),
              stripeSubscriptionId: asMetadataString(subscription.id),
            },
            planName: fulfillment.planName,
            subscriptionId: fulfillment.subscriptionId,
            trialEndsAt: fulfillment.trialEndsAt,
            workspaceId: fulfillment.workspaceId,
          })
          await sendActivatedTrialAlert(fulfillment)
        }
        break
      }
      case "invoice.payment_succeeded": {
        const invoice = event.data.object
        const email = fulfillment.email ?? getStripeObjectEmail(invoice)
        const hasPaidAmount = isPaidStripeInvoice(invoice.amount_paid)

        if (email && hasPaidAmount) {
          await notifyAutoresponder({
            addTags: [autoresponderTags.customer, autoresponderTags.trialConverted],
            email,
            event: "trial_converted",
            list: autoresponderAudiences.customers,
            metadata: {
              stripeCustomerId: invoice.customer,
              stripeInvoiceId: invoice.id,
              stripeSubscriptionId: invoice.subscription,
            },
            removeTags: [autoresponderTags.trial, autoresponderTags.paymentFailed],
          })
          await sendBillingLifecycleEmail({
            email,
            firstName: fulfillment.firstName,
            kind: "customer_welcome",
            metadata: {
              stripeCustomerId: asMetadataString(invoice.customer),
              stripeInvoiceId: asMetadataString(invoice.id),
              stripeSubscriptionId: asMetadataString(invoice.subscription),
            },
            subscriptionId: fulfillment.subscriptionId,
            workspaceId: fulfillment.workspaceId,
          })
          await recordActivationEvent({
            eventType: activationEventTypes.paidConversion,
            metadata: {
              amountPaid: typeof invoice.amount_paid === "number" ? invoice.amount_paid : null,
              stripeEventId: event.id,
            },
            path: "/api/stripe/webhook",
            workspaceId: fulfillment.workspaceId,
          })
        }
        break
      }
      case "invoice.payment_failed": {
        const invoice = event.data.object
        const email = fulfillment.email ?? getStripeObjectEmail(invoice)

        if (email) {
          await notifyAutoresponder({
            addTags: [autoresponderTags.paymentFailed],
            email,
            event: "payment_failed",
            list: autoresponderAudiences.customers,
            metadata: {
              stripeCustomerId: invoice.customer,
              stripeInvoiceId: invoice.id,
              stripeSubscriptionId: invoice.subscription,
            },
          })
          await sendBillingLifecycleEmail({
            email,
            eventId: asMetadataString(invoice.id),
            firstName: fulfillment.firstName,
            kind: "payment_failed",
            metadata: {
              stripeCustomerId: asMetadataString(invoice.customer),
              stripeInvoiceId: asMetadataString(invoice.id),
              stripeSubscriptionId: asMetadataString(invoice.subscription),
            },
            subscriptionId: fulfillment.subscriptionId,
            workspaceId: fulfillment.workspaceId,
          })
        }
        break
      }
      case "customer.subscription.updated": {
        const subscription = event.data.object
        const isCancellationScheduled = isStripeSubscriptionCancellationScheduled(subscription)
        const email = fulfillment.email ?? getStripeObjectEmail(subscription)

        if (email && subscription.status === "trialing") {
          await notifyAutoresponder({
            addTags: [autoresponderTags.billingConnected, autoresponderTags.trial],
            email,
            event: "trial_started",
            list: autoresponderAudiences.trial,
            removeTags: [autoresponderTags.checkoutPending],
          })
          await sendBillingLifecycleEmail({
            email,
            firstName: fulfillment.firstName,
            kind: "trial_started",
            planName: fulfillment.planName,
            subscriptionId: fulfillment.subscriptionId,
            trialEndsAt: fulfillment.trialEndsAt,
            workspaceId: fulfillment.workspaceId,
          })
          await sendActivatedTrialAlert(fulfillment)
        }

        if (isCancellationScheduled && email) {
          await notifyAutoresponder({
            addTags: [autoresponderTags.canceled],
            email,
            event: "subscription_cancel_scheduled",
            list: autoresponderAudiences.customers,
            metadata: {
              stripeCustomerId: subscription.customer,
              stripeSubscriptionId: subscription.id,
            },
          })
          await sendBillingLifecycleEmail({
            email,
            firstName: fulfillment.firstName,
            kind: "subscription_canceled",
            metadata: {
              cancelAtPeriodEnd: true,
              stripeCustomerId: asMetadataString(subscription.customer),
              stripeSubscriptionId: asMetadataString(subscription.id),
            },
            subscriptionId: fulfillment.subscriptionId,
            workspaceId: fulfillment.workspaceId,
          })
        } else if (email) {
          await notifyAutoresponder({
            email,
            event: "subscription_cancellation_reversed",
            list: autoresponderAudiences.customers,
            removeTags: [autoresponderTags.canceled],
          })
        }
        break
      }
      case "customer.subscription.deleted": {
        const subscription = event.data.object
        const email = fulfillment.email ?? getStripeObjectEmail(subscription)

        if (email) {
          await notifyAutoresponder({
            addTags: [autoresponderTags.canceled],
            email,
            event: "subscription_canceled",
            list: autoresponderAudiences.customers,
            metadata: {
              stripeCustomerId: subscription.customer,
              stripeSubscriptionId: subscription.id,
            },
          })
          await sendBillingLifecycleEmail({
            email,
            firstName: fulfillment.firstName,
            kind: "subscription_canceled",
            metadata: {
              stripeCustomerId: asMetadataString(subscription.customer),
              stripeSubscriptionId: asMetadataString(subscription.id),
            },
            subscriptionId: fulfillment.subscriptionId,
            workspaceId: fulfillment.workspaceId,
          })
        }
        break
      }

      default:
        break
    }

    await completeStripeWebhookEvent(event.id)
    try { creditBilling(event, fulfillment) } catch { /* Billing is already complete. */ }
    return NextResponse.json({ fulfillment, received: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Stripe webhook fulfillment failed"
    if (eventClaimed) {
      await failStripeWebhookEvent(event.id, message).catch((claimError) => {
        console.error("Stripe webhook failure state could not be recorded", claimError)
      })
    }
    await recordOperationalEvent({
      category: "BILLING",
      fingerprint: `stripe-webhook:${event.type}`,
      message,
      metadata: { eventId: event.id, eventType: event.type },
      severity: "CRITICAL",
      source: "/api/stripe/webhook",
    })
    return NextResponse.json({
      error: message,
      received: false,
    }, { status: 500 })
  }
}
