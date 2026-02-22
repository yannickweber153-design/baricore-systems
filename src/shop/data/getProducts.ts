/**
 * Data adapter — the ONLY file that knows about the data source.
 *
 * MVP: reads from products.local.ts + resolves copy from i18n dictionaries.
 * Shopify migration: replace getProducts / getProductByHandle with
 *   Storefront API calls. resolveProducts / resolveProductByHandle can
 *   be removed. UI components remain unchanged.
 */

import { de } from "@/i18n/messages/de";
import { en } from "@/i18n/messages/en";
import type { Locale } from "@/i18n/types";
import type { Product } from "../types";
import { RAW_PRODUCTS, type RawProduct } from "./products.local";

// ── Message resolution ─────────────────────────────────────────
const MESSAGES = { de, en } as const;

function resolveKey(obj: Record<string, unknown>, key: string): string {
  const parts = key.split(".");
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur == null || typeof cur !== "object") return key;
    cur = (cur as Record<string, unknown>)[p];
  }
  return typeof cur === "string" ? cur : key;
}

/** Convert hyphenated handle → camelCase i18n key segment.
 *  "starter-kit" → "starterKit", "annual-kit" → "annualKit" */
function handleToCamel(handle: string): string {
  return handle.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
}

// ── Resolution ─────────────────────────────────────────────────
function resolveRawProduct(raw: RawProduct, locale: Locale): Product {
  const msgs = MESSAGES[locale] as unknown as Record<string, unknown>;
  const r = (key: string) => resolveKey(msgs, key);

  const key = handleToCamel(raw.handle); // e.g. "starterKit"
  const ns  = `shop.products.${key}`;

  return {
    handle:       raw.handle,
    productId:    raw.productId,
    variantId:    raw.variantId,
    title:        r(`${ns}.title`),
    description:  r(`${ns}.description`),
    badge:        r(`${ns}.badge`),
    shortBullets: [1, 2, 3].map((i) => r(`${ns}.shortBullet${i}`)),
    bullets:      [1, 2, 3, 4, 5].map((i) => r(`${ns}.bullet${i}`)),
    howToUse:     [1, 2, 3].map((i) => r(`${ns}.howToUse${i}`)),
    compatibility: r("shop.compatibilityText"),
    price:         raw.price,
    compareAtPrice: raw.compareAtPrice,
    imageSrc:      raw.imageSrc,
    stripePaymentLink: raw.stripePaymentLink,
  };
}

// ── Public async API (Shopify-ready signature) ─────────────────

/** Returns all products resolved for the given locale. */
export async function getProducts(locale: Locale): Promise<Product[]> {
  return RAW_PRODUCTS.map((raw) => resolveRawProduct(raw, locale));
}

/** Returns a single product by handle, or null if not found. */
export async function getProductByHandle(
  handle: string,
  locale: Locale
): Promise<Product | null> {
  const raw = RAW_PRODUCTS.find((p) => p.handle === handle);
  return raw ? resolveRawProduct(raw, locale) : null;
}

// ── Sync helpers (MVP / local data only) ──────────────────────
// Used by client components that need instant locale-switch re-render.
// Remove when migrating to Shopify — use async API + Suspense instead.

/** @internal MVP-only sync version of getProducts. */
export function resolveProducts(locale: Locale): Product[] {
  return RAW_PRODUCTS.map((raw) => resolveRawProduct(raw, locale));
}

/** @internal MVP-only sync version of getProductByHandle. */
export function resolveProductByHandle(
  handle: string,
  locale: Locale
): Product | null {
  const raw = RAW_PRODUCTS.find((p) => p.handle === handle);
  return raw ? resolveRawProduct(raw, locale) : null;
}
