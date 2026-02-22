"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/i18n/context";
import { useCart } from "@/shop/cart/context";
import { createCheckoutUrl } from "@/shop/checkout/createCheckoutUrl";
import type { Locale } from "@/i18n/types";

// ── Helpers ────────────────────────────────────────────────────
function formatMoney(amount: string, currencyCode: string, locale: Locale) {
  const num = parseFloat(amount);
  return new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
    style:    "currency",
    currency: currencyCode,
  }).format(num);
}

// ── Waitlist Modal ─────────────────────────────────────────────
function WaitlistModal({
  onClose,
  t,
}: {
  onClose: () => void;
  t: (key: string) => string;
}) {
  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      aria-modal="true"
      role="dialog"
      aria-label={t("shop.waitlist.title")}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Panel */}
      <div className="relative z-10 w-full max-w-sm rounded-3xl border border-neutral-200 bg-[#fbfbf9] p-8 shadow-[0_24px_64px_rgba(0,0,0,0.14)]">
        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label={t("shop.waitlist.close")}
          className="absolute top-4 right-4 flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d="M1 1l12 12M13 1L1 13" />
          </svg>
        </button>

        {/* Icon */}
        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4a2f24]/[0.06]">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#4a2f24"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </div>

        <h2 className="text-lg font-semibold text-neutral-900">
          {t("shop.waitlist.title")}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-neutral-500">
          {t("shop.waitlist.body")}
        </p>

        <div className="mt-6 flex flex-col gap-2">
          <Link
            href="/#kits"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center rounded-2xl bg-[#4a2f24] px-5 py-3 text-sm font-medium text-white hover:opacity-90 transition-opacity"
          >
            {t("shop.waitlist.cta")}
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center rounded-2xl border border-neutral-200 bg-white px-5 py-3 text-sm text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {t("shop.waitlist.close")}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── CartDrawer ─────────────────────────────────────────────────
export function CartDrawer() {
  const { locale, t } = useI18n();
  const {
    cart,
    isHydrated,
    isDrawerOpen,
    closeDrawer,
    removeFromCart,
    setQuantity,
  } = useCart();
  const [waitlistOpen, setWaitlistOpen] = useState(false);

  // Lock body scroll when drawer is open
  useEffect(() => {
    if (isDrawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      setWaitlistOpen(false);
    }
    return () => { document.body.style.overflow = ""; };
  }, [isDrawerOpen]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isDrawerOpen && !waitlistOpen) closeDrawer();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isDrawerOpen, waitlistOpen, closeDrawer]);

  function handleCheckout() {
    // MVP: single-product cart with Stripe link → open it.
    // Otherwise show waitlist modal (covers multi-product + no-link cases).
    if (cart.items.length === 1) {
      const url = createCheckoutUrl(cart.items[0].product);
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
        return;
      }
    }
    setWaitlistOpen(true);
  }

  const itemLabel = (n: number) =>
    `${n} ${n === 1 ? t("shop.cart.item") : t("shop.cart.items")}`;

  return (
    <>
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeDrawer}
        className={[
          "fixed inset-0 z-40 bg-black/30 backdrop-blur-sm",
          "transition-opacity duration-300",
          isDrawerOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        ].join(" ")}
      />

      {/* Drawer panel */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("shop.cart.title")}
        className={[
          "fixed top-0 right-0 z-40 h-full w-full max-w-[400px]",
          "flex flex-col bg-[#fbfbf9] shadow-[−24px_0_64px_rgba(0,0,0,0.12)]",
          "transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
          isDrawerOpen ? "translate-x-0" : "translate-x-full",
        ].join(" ")}
      >
        {/* ── Header ────────────────────────────────────── */}
        <div className="flex items-center justify-between border-b border-neutral-200/60 px-6 py-5">
          <div>
            <h2 className="text-base font-semibold text-neutral-900">
              {t("shop.cart.title")}
            </h2>
            {isHydrated && cart.totalQuantity > 0 && (
              <p className="mt-0.5 text-[11px] text-neutral-400">
                {itemLabel(cart.totalQuantity)}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close cart"
            className="flex h-8 w-8 items-center justify-center rounded-full text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M1 1l12 12M13 1L1 13" />
            </svg>
          </button>
        </div>

        {/* ── Body ──────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto">
          {!isHydrated || cart.items.length === 0 ? (
            /* Empty state */
            <div className="flex h-full flex-col items-center justify-center gap-4 px-6 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-neutral-100">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#a3a3a3"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-700">
                  {t("shop.cart.empty")}
                </p>
                <p className="mt-1 text-xs text-neutral-400">
                  {t("shop.cart.emptySubline")}
                </p>
              </div>
              <Link
                href="/shop"
                onClick={closeDrawer}
                className="mt-2 inline-flex items-center rounded-2xl bg-[#4a2f24] px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 transition-opacity"
              >
                {t("shop.cart.continueShopping")}
              </Link>
            </div>
          ) : (
            /* Item list */
            <ul className="divide-y divide-neutral-100 px-6 py-4">
              {cart.items.map(({ product, quantity }) => (
                <li key={product.handle} className="py-4">
                  <div className="flex gap-4">
                    {/* Product image thumbnail */}
                    <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50">
                      <div
                        className="h-full w-full"
                        style={{
                          background:
                            "radial-gradient(ellipse at 60% 30%, rgba(74,47,36,0.12), transparent 70%), #f5f0ec",
                        }}
                      />
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium text-neutral-900 leading-tight">
                          {product.title}
                        </p>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.handle)}
                          aria-label={t("shop.cart.remove")}
                          className="shrink-0 text-[10px] text-neutral-400 hover:text-neutral-700 transition-colors"
                        >
                          {t("shop.cart.remove")}
                        </button>
                      </div>

                      <p className="text-xs text-neutral-400">
                        {formatMoney(
                          product.price.amount,
                          product.price.currencyCode,
                          locale
                        )}
                      </p>

                      {/* Quantity controls */}
                      <div className="mt-1 flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() =>
                            setQuantity(product.handle, quantity - 1)
                          }
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 text-sm leading-none transition-colors"
                        >
                          −
                        </button>
                        <span className="min-w-[1.5rem] text-center text-sm font-medium text-neutral-900">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            setQuantity(product.handle, quantity + 1)
                          }
                          className="flex h-6 w-6 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50 text-sm leading-none transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* ── Footer ────────────────────────────────────── */}
        {isHydrated && cart.items.length > 0 && (
          <div className="border-t border-neutral-200/60 px-6 py-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-neutral-500">
                {t("shop.cart.subtotal")}
              </span>
              <span className="text-sm font-semibold text-neutral-900">
                {formatMoney(
                  cart.subtotal.amount,
                  cart.subtotal.currencyCode,
                  locale
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckout}
              className="w-full rounded-2xl bg-[#4a2f24] py-3.5 text-sm font-medium text-white hover:opacity-90 transition-opacity shadow-[0_2px_12px_rgba(74,47,36,0.22)]"
            >
              {t("shop.cart.checkout")}
            </button>
          </div>
        )}
      </div>

      {/* Waitlist modal — rendered outside the drawer so z-index stacks correctly */}
      {waitlistOpen && (
        <WaitlistModal
          onClose={() => setWaitlistOpen(false)}
          t={t}
        />
      )}
    </>
  );
}
