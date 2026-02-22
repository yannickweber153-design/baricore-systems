"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/context";
import { useCart } from "@/shop/cart/context";
import { resolveProducts } from "@/shop/data/getProducts";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import type { Product } from "@/shop/types";

// ── Helpers ────────────────────────────────────────────────────
function formatMoney(amount: string, currency: string, locale: string) {
  return new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
    style:    "currency",
    currency,
  }).format(parseFloat(amount));
}

// ── Product card ───────────────────────────────────────────────
function ProductCard({ product }: { product: Product }) {
  const { t, locale } = useI18n();
  const { addToCart }  = useCart();

  // Accent color for the "Popular" / "Best Value" badge
  const isFeatured = product.handle !== "starter-kit";

  return (
    <article className="group relative flex flex-col rounded-3xl border border-neutral-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.05)] overflow-hidden">
      {/* ── Product image area ──────────────────────────── */}
      <div
        className="relative h-52 w-full shrink-0 overflow-hidden"
        style={{
          background:
            "radial-gradient(ellipse at 60% 30%, rgba(74,47,36,0.10), transparent 65%), #f5f0ec",
        }}
      >
        {/* Decorative circles */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="h-28 w-28 rounded-full border border-[#4a2f24]/10 flex items-center justify-center">
            <div className="h-16 w-16 rounded-full border border-[#4a2f24]/15 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#4a2f24"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.5"
                aria-hidden="true"
              >
                <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
                <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                <line x1="6" y1="1" x2="6" y2="4" />
                <line x1="10" y1="1" x2="10" y2="4" />
                <line x1="14" y1="1" x2="14" y2="4" />
              </svg>
            </div>
          </div>
        </div>

        {/* Badge */}
        {product.badge && (
          <span
            className={[
              "absolute top-4 left-4 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]",
              isFeatured
                ? "bg-[#4a2f24] text-white"
                : "bg-white border border-neutral-200 text-neutral-500",
            ].join(" ")}
          >
            {product.badge}
          </span>
        )}
      </div>

      {/* ── Card body ───────────────────────────────────── */}
      <div className="flex flex-1 flex-col gap-4 p-6">
        {/* Title + description */}
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-neutral-900">
            {product.title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">
            {product.description}
          </p>
        </div>

        {/* Short bullets */}
        <ul className="space-y-1.5">
          {product.shortBullets.map((bullet, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-neutral-600">
              <svg
                className="mt-0.5 shrink-0"
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="6" cy="6" r="5.5" stroke="#4a2f24" strokeOpacity="0.3" />
                <path
                  d="M3.5 6l1.8 1.8L8.5 4"
                  stroke="#4a2f24"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {bullet}
            </li>
          ))}
        </ul>

        {/* Price */}
        <div className="mt-auto">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-semibold text-neutral-900">
              {formatMoney(
                product.price.amount,
                product.price.currencyCode,
                locale
              )}
            </span>
            {product.compareAtPrice && (
              <span className="text-sm text-neutral-400 line-through">
                {formatMoney(
                  product.compareAtPrice.amount,
                  product.compareAtPrice.currencyCode,
                  locale
                )}
              </span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => addToCart(product)}
            className="w-full rounded-2xl bg-[#4a2f24] py-3 text-sm font-medium text-white hover:opacity-90 transition-opacity shadow-[0_2px_10px_rgba(74,47,36,0.18)]"
          >
            {t("shop.addToCart")}
          </button>
          <Link
            href={`/shop/${product.handle}`}
            className="w-full rounded-2xl border border-neutral-200 bg-white py-3 text-center text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {t("shop.viewDetails")}
          </Link>
        </div>
      </div>
    </article>
  );
}

// ── Page ───────────────────────────────────────────────────────
export default function ShopPage() {
  const { locale, t } = useI18n();

  // Sync resolve — instant locale-switch re-render.
  const products = useMemo(() => resolveProducts(locale), [locale]);

  return (
    <div className="min-h-screen bg-[#fbfbf9] text-neutral-900">
      {/* Background */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.05] [background-image:linear-gradient(to_right,black_1px,transparent_1px),linear-gradient(to_bottom,black_1px,transparent_1px)] [background-size:72px_72px]"
        aria-hidden="true"
      />

      <Navbar />

      {/* ── Hero header ──────────────────────────────────── */}
      <div className="px-6 md:px-10 lg:px-14 pt-16 pb-12">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs tracking-[0.22em] uppercase text-neutral-400">
            {t("shop.kicker")}
          </p>
          <h1 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900 max-w-xl">
            {t("shop.headline")}
          </h1>
          <p className="mt-3 text-base text-neutral-500 max-w-lg">
            {t("shop.subline")}
          </p>
        </div>
      </div>

      {/* ── Product grid ─────────────────────────────────── */}
      <div className="px-6 md:px-10 lg:px-14 pb-20">
        <div className="mx-auto max-w-6xl">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard key={product.handle} product={product} />
            ))}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
