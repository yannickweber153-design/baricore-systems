"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { notFound } from "next/navigation";
import { useI18n } from "@/i18n/context";
import { useCart } from "@/shop/cart/context";
import { resolveProductByHandle } from "@/shop/data/getProducts";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

// ── Helpers ────────────────────────────────────────────────────
function formatMoney(amount: string, currency: string, locale: string) {
  return new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
    style:    "currency",
    currency,
  }).format(parseFloat(amount));
}

// ── Bullet ────────────────────────────────────────────────────
function Bullet({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-3 text-sm text-neutral-600">
      <svg
        className="mt-0.5 shrink-0"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="8" cy="8" r="7.5" stroke="#4a2f24" strokeOpacity="0.25" />
        <path
          d="M5 8l2.2 2.2L11 5.5"
          stroke="#4a2f24"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {text}
    </li>
  );
}

// ── Step ──────────────────────────────────────────────────────
function Step({ n, text }: { n: number; text: string }) {
  return (
    <li className="flex items-start gap-4">
      <span className="mt-px flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4a2f24]/[0.08] text-[11px] font-semibold text-[#4a2f24]">
        {n}
      </span>
      <span className="text-sm leading-relaxed text-neutral-600">{text}</span>
    </li>
  );
}

// ── Page ───────────────────────────────────────────────────────
export default function ProductDetailPage() {
  const { locale, t } = useI18n();
  const { addToCart }  = useCart();
  const params         = useParams<{ handle: string }>();
  const handle         = params?.handle ?? "";

  // Sync resolve — re-runs on locale change for instant switching.
  const product = useMemo(
    () => resolveProductByHandle(handle, locale),
    [handle, locale]
  );

  // 404 for unknown handles
  if (!product) {
    notFound();
  }

  const isFeatured = product.handle !== "starter-kit";

  return (
    <div className="min-h-screen bg-[#fbfbf9] text-neutral-900">
      {/* Background grid */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-[0.05] [background-image:linear-gradient(to_right,black_1px,transparent_1px),linear-gradient(to_bottom,black_1px,transparent_1px)] [background-size:72px_72px]"
        aria-hidden="true"
      />

      <Navbar />

      <div className="px-6 md:px-10 lg:px-14">
        <div className="mx-auto max-w-6xl">
          {/* ── Breadcrumb ──────────────────────────────── */}
          <div className="pt-8 pb-2">
            <Link
              href="/shop"
              className="text-sm text-neutral-400 hover:text-neutral-700 transition-colors"
            >
              ← {t("shop.backToShop")}
            </Link>
          </div>

          {/* ── Hero: image + info ──────────────────────── */}
          <div className="mt-6 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16 pb-16">
            {/* Left — image area */}
            <div
              className="relative flex h-80 md:h-[520px] items-center justify-center overflow-hidden rounded-3xl border border-neutral-200"
              style={{
                background:
                  "radial-gradient(ellipse at 60% 30%, rgba(74,47,36,0.10), transparent 65%), #f5f0ec",
              }}
            >
              {/* Decorative rings */}
              <div aria-hidden="true" className="flex items-center justify-center">
                <div className="h-48 w-48 rounded-full border border-[#4a2f24]/10 flex items-center justify-center">
                  <div className="h-32 w-32 rounded-full border border-[#4a2f24]/12 flex items-center justify-center">
                    <div className="h-20 w-20 rounded-full border border-[#4a2f24]/15 flex items-center justify-center">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="36"
                        height="36"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#4a2f24"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity="0.45"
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
              </div>

              {/* Badge */}
              {product.badge && (
                <span
                  className={[
                    "absolute top-5 left-5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em]",
                    isFeatured
                      ? "bg-[#4a2f24] text-white"
                      : "bg-white border border-neutral-200 text-neutral-500",
                  ].join(" ")}
                >
                  {product.badge}
                </span>
              )}
            </div>

            {/* Right — product info */}
            <div className="flex flex-col justify-center">
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-neutral-900">
                {product.title}
              </h1>
              <p className="mt-3 text-base leading-relaxed text-neutral-500">
                {product.description}
              </p>

              {/* Price */}
              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-2xl font-semibold text-neutral-900">
                  {formatMoney(
                    product.price.amount,
                    product.price.currencyCode,
                    locale
                  )}
                </span>
                {product.compareAtPrice && (
                  <span className="text-base text-neutral-400 line-through">
                    {formatMoney(
                      product.compareAtPrice.amount,
                      product.compareAtPrice.currencyCode,
                      locale
                    )}
                  </span>
                )}
              </div>

              {/* 5 bullets */}
              <ul className="mt-6 space-y-2.5">
                {product.bullets.map((b, i) => (
                  <Bullet key={i} text={b} />
                ))}
              </ul>

              {/* CTA */}
              <button
                type="button"
                onClick={() => addToCart(product)}
                className="mt-8 w-full rounded-2xl bg-[#4a2f24] py-4 text-sm font-medium text-white hover:opacity-90 transition-opacity shadow-[0_4px_16px_rgba(74,47,36,0.22)]"
              >
                {t("shop.addToCart")}
              </button>
            </div>
          </div>

          {/* ── Divider ─────────────────────────────────── */}
          <div className="h-px bg-neutral-200/60" />

          {/* ── What's inside ────────────────────────────── */}
          <div className="py-14">
            <p className="text-xs tracking-[0.22em] uppercase text-neutral-400">
              {t("shop.whatsInside")}
            </p>
            <h2 className="mt-3 text-xl font-semibold text-neutral-900">
              {product.title}
            </h2>
            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {product.bullets.map((b, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 rounded-2xl border border-neutral-200 bg-white p-4"
                >
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4a2f24]/[0.08] text-[10px] font-bold text-[#4a2f24]">
                    {i + 1}
                  </span>
                  <span className="text-sm text-neutral-600">{b}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Divider ─────────────────────────────────── */}
          <div className="h-px bg-neutral-200/60" />

          {/* ── How to use ───────────────────────────────── */}
          <div className="py-14">
            <p className="text-xs tracking-[0.22em] uppercase text-neutral-400">
              {t("shop.howToUse")}
            </p>
            <h2 className="mt-3 text-xl font-semibold text-neutral-900">
              {product.title}
            </h2>
            <ol className="mt-6 space-y-4">
              {product.howToUse.map((step, i) => (
                <Step key={i} n={i + 1} text={step} />
              ))}
            </ol>
          </div>

          {/* ── Divider ─────────────────────────────────── */}
          <div className="h-px bg-neutral-200/60" />

          {/* ── Compatibility ────────────────────────────── */}
          <div className="py-14">
            <p className="text-xs tracking-[0.22em] uppercase text-neutral-400">
              {t("shop.compatibility")}
            </p>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-neutral-600">
              {product.compatibility}
            </p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
