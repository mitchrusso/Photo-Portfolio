const STRIPE_CHECKOUT_HOST = "checkout.stripe.com"

export function safeStripeCheckoutUrl(value: string) {
  try {
    const url = new URL(value)
    if (
      url.protocol !== "https:" ||
      url.hostname !== STRIPE_CHECKOUT_HOST ||
      url.username ||
      url.password
    ) return null
    return url.toString()
  } catch {
    return null
  }
}
