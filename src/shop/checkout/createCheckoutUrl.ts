import type { Product } from "../types";

/**
 * Returns a checkout URL for the given product, or null if unavailable.
 *
 * MVP behaviour:
 *   - Returns the product's Stripe Payment Link if set.
 *   - Returns null → caller should show the waitlist modal.
 *
 * Shopify migration:
 *   - Replace this function with a Storefront API call that creates a
 *     Cart and returns its checkoutUrl.
 *   - Signature stays the same; callers are unaffected.
 */
export function createCheckoutUrl(product: Product): string | null {
  return product.stripePaymentLink ?? null;
}
