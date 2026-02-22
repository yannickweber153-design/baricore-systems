// ── Money ──────────────────────────────────────────────────────
export interface Money {
  /** Decimal string, e.g. "39.00" */
  amount: string;
  /** ISO 4217 code, e.g. "EUR" */
  currencyCode: string;
}

// ── Variant ────────────────────────────────────────────────────
// Placeholder for Shopify ProductVariant — one variant per kit for MVP.
export interface ProductVariant {
  /** Shopify GID placeholder: "gid://shopify/ProductVariant/…" */
  variantId: string;
  title?: string;
  price: Money;
  compareAtPrice?: Money;
  available: boolean;
}

// ── Product ────────────────────────────────────────────────────
// Internal interface consumed by all UI components.
// All string fields are already resolved (locale-aware).
// Swap src/shop/data/* to change the data source without touching UI.
export interface Product {
  /** URL-safe id — used as route param [handle]. Shopify-compatible. */
  handle: string;
  /** Shopify GID placeholder — "gid://shopify/Product/…" */
  productId: string;
  /** Default variant id — needed for Shopify cart line items. */
  variantId: string;

  // Locale-resolved display strings
  title: string;
  description: string;
  badge: string;
  /** 3 short bullets for the listing card */
  shortBullets: string[];
  /** 5 detailed bullets for the product detail page */
  bullets: string[];
  /** 3 how-to-use steps */
  howToUse: string[];
  compatibility: string;

  // Pricing
  price: Money;
  compareAtPrice?: Money;

  // Assets
  imageSrc: string;

  // Checkout
  /** Stripe Payment Link URL. Undefined = show waitlist modal. */
  stripePaymentLink?: string;
}

// ── Cart ───────────────────────────────────────────────────────
export interface StoredCartItem {
  handle: string;
  quantity: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  totalQuantity: number;
  subtotal: Money;
}
