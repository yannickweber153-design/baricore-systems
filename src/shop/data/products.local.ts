import type { Money } from "../types";

// ── Raw product ────────────────────────────────────────────────
// Contains only non-localized data: ids, pricing, assets, checkout links.
// All display copy is resolved from i18n in getProducts.ts.
export interface RawProduct {
  /** URL-safe handle — maps to route param [handle] and i18n camelCase key. */
  handle: string;
  /** Shopify GID placeholder — replace with real GID when migrating. */
  productId: string;
  /** Default variant GID placeholder. */
  variantId: string;
  price: Money;
  compareAtPrice?: Money;
  imageSrc: string;
  /** Stripe Payment Link. Set to undefined while pre-launch. */
  stripePaymentLink?: string;
}

// ── Product catalogue ──────────────────────────────────────────
// To migrate to Shopify: delete this file and replace getProducts.ts
// with Storefront API calls. Handle values must stay identical.
export const RAW_PRODUCTS: RawProduct[] = [
  {
    handle:            "starter-kit",
    productId:         "gid://shopify/Product/1001",
    variantId:         "gid://shopify/ProductVariant/1001-default",
    price:             { amount: "39.00", currencyCode: "EUR" },
    imageSrc:          "/images/exploded-machine.png",
    stripePaymentLink: undefined,
  },
  {
    handle:            "standard-kit",
    productId:         "gid://shopify/Product/1002",
    variantId:         "gid://shopify/ProductVariant/1002-default",
    price:             { amount: "79.00", currencyCode: "EUR" },
    compareAtPrice:    { amount: "99.00", currencyCode: "EUR" },
    imageSrc:          "/images/exploded-machine.png",
    stripePaymentLink: undefined,
  },
  {
    handle:            "annual-kit",
    productId:         "gid://shopify/Product/1003",
    variantId:         "gid://shopify/ProductVariant/1003-default",
    price:             { amount: "149.00", currencyCode: "EUR" },
    compareAtPrice:    { amount: "199.00", currencyCode: "EUR" },
    imageSrc:          "/images/exploded-machine.png",
    stripePaymentLink: undefined,
  },
];
