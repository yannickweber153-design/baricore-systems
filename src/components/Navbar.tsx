"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@/i18n/context";
import { useCart } from "@/shop/cart/context";
import type { Locale } from "@/i18n/types";

// ── Types ──────────────────────────────────────────────────────
type Lang = "DE" | "EN";

// Anchor links (same page, scroll to section)
const ANCHOR_ITEMS = [
  { key: "nav.system", href: "#system" },
  { key: "nav.inside", href: "#inside" },
  { key: "nav.kits",   href: "#kits"   },
  { key: "nav.b2b",    href: "#b2b"    },
] as const;

const EASING = "cubic-bezier(0.2, 0.8, 0.2, 1)";

// ── Reduced-motion hook ────────────────────────────────────────
function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const h = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return reduced;
}

// ── Segmented language control ─────────────────────────────────
function SegmentedLang({
  value,
  onChange,
  reduced,
}: {
  value: Lang;
  onChange: (l: Lang) => void;
  reduced: boolean;
}) {
  return (
    <div
      role="group"
      aria-label="Language"
      className="flex items-center rounded-full border border-neutral-200 bg-neutral-100/70 p-0.5"
    >
      {(["DE", "EN"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => onChange(l)}
          aria-pressed={value === l}
          className={[
            "rounded-full px-3 py-1 text-[11px] font-medium",
            reduced ? "" : "transition-all duration-200",
            value === l
              ? "bg-white text-neutral-900 shadow-[0_1px_3px_rgba(0,0,0,0.10)] border border-neutral-200/80"
              : "text-neutral-400 hover:text-neutral-600",
          ].join(" ")}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

// ── Cart icon ──────────────────────────────────────────────────
function CartIcon() {
  const { cart, isHydrated, openDrawer } = useCart();
  const count = isHydrated ? cart.totalQuantity : 0;

  return (
    <button
      type="button"
      aria-label="Open cart"
      onClick={openDrawer}
      className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700 shadow-[0_1px_0_rgba(0,0,0,0.04)] hover:bg-neutral-50 transition-colors duration-150"
    >
      {/* Bag icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#4a2f24] text-[9px] font-semibold text-white leading-none">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </button>
  );
}

// ── Navbar ─────────────────────────────────────────────────────
export function Navbar() {
  const { locale, setLocale, t } = useI18n();
  const pathname = usePathname();
  const [scrolled,      setScrolled]      = useState(false);
  const [mobileOpen,    setMobileOpen]    = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const reduced = useReducedMotion();

  const langValue: Lang  = locale === "en" ? "EN" : "DE";
  const handleLangChange = (l: Lang) => setLocale(l.toLowerCase() as Locale);

  const isOnHome  = pathname === "/";
  const isOnShop  = pathname.startsWith("/shop");

  // Anchor links resolved with t()
  const anchorLinks = ANCHOR_ITEMS.map(({ key, href }) => ({
    label: t(key),
    href,
  }));

  // ── Scroll: shrink + active-section detection ──────────────
  useEffect(() => {
    if (!isOnHome) return;
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      let current = "";
      for (const { href } of ANCHOR_ITEMS) {
        const el = document.getElementById(href.slice(1));
        if (el && el.getBoundingClientRect().top <= 120) current = href.slice(1);
      }
      setActiveSection(current);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isOnHome]);

  useEffect(() => {
    if (!isOnHome) setScrolled(true);
  }, [isOnHome]);

  // ── Close mobile menu on viewport ≥ md ────────────────────
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // ── Lock body scroll while mobile menu is open ─────────────
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const T = reduced ? "" : `transition-all duration-[280ms] ease-[${EASING}]`;

  return (
    <>
      {/* ── Mobile backdrop ──────────────────────────────── */}
      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={[
          "fixed inset-0 z-20 bg-black/20 backdrop-blur-sm md:hidden",
          reduced ? "" : "transition-opacity duration-300",
          mobileOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none",
        ].join(" ")}
      />

      <header
        className={[
          "sticky top-0 z-30",
          T,
          scrolled || mobileOpen
            ? "bg-[#fbfbf9]/92 backdrop-blur-xl border-b border-neutral-200/60 shadow-[0_4px_24px_rgba(0,0,0,0.06)]"
            : "bg-transparent border-b border-transparent",
        ].join(" ")}
      >
        {/* ── Main bar ──────────────────────────────────── */}
        <div
          className={[
            "mx-auto flex max-w-6xl items-center justify-between px-6 md:px-10 lg:px-14",
            T,
            scrolled ? "py-3" : "py-5",
          ].join(" ")}
        >
          {/* Brand lockup */}
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-[#4a2f24]/40"
          >
            <svg
              viewBox="0 0 100 100"
              fill="none"
              width="38"
              height="38"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                d="M 78 22 A 40 40 0 1 1 40 11"
                stroke="#4a2f24"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <path
                d="M 70 30 A 28 28 0 1 1 43 23"
                stroke="#4a2f24"
                strokeWidth="6.5"
                strokeLinecap="round"
              />
              <circle cx="78" cy="22" r="5" fill="#4a2f24" />
            </svg>
            <div className="leading-tight">
              <div className="text-sm font-semibold tracking-tight text-neutral-900">
                BARICORE{" "}
                <span className="font-normal text-neutral-400">Systems</span>
              </div>
              <div className="mt-0.5 text-[10px] tracking-wide text-neutral-400">
                {t("nav.tagline")}
              </div>
            </div>
          </Link>

          {/* Center nav — desktop only */}
          <nav className="hidden md:flex items-center" aria-label="Primary">
            {/* Anchor links (home page sections) */}
            {anchorLinks.map(({ label, href }) => {
              const id       = href.slice(1);
              const isActive = isOnHome && activeSection === id;
              return (
                <a
                  key={href}
                  href={isOnHome ? href : `/${href}`}
                  aria-current={isActive ? "page" : undefined}
                  className={[
                    "nav-link relative px-3.5 py-1.5 text-sm rounded-lg",
                    reduced ? "" : "transition-colors duration-150",
                    isActive
                      ? "nav-link-active text-neutral-900 font-medium"
                      : "text-neutral-500 hover:text-neutral-800",
                  ].join(" ")}
                >
                  {label}
                </a>
              );
            })}

            {/* Shop page link */}
            <Link
              href="/shop"
              aria-current={isOnShop ? "page" : undefined}
              className={[
                "nav-link relative px-3.5 py-1.5 text-sm rounded-lg",
                reduced ? "" : "transition-colors duration-150",
                isOnShop
                  ? "nav-link-active text-neutral-900 font-medium"
                  : "text-neutral-500 hover:text-neutral-800",
              ].join(" ")}
            >
              {t("nav.shop")}
            </Link>
          </nav>

          {/* Right: language + cart + CTA + hamburger */}
          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <SegmentedLang
                value={langValue}
                onChange={handleLangChange}
                reduced={reduced}
              />
            </div>

            <CartIcon />

            <button
              type="button"
              className="btn-accent hidden md:inline-flex items-center rounded-full bg-[#4a2f24] px-5 py-2 text-sm text-white shadow-[0_2px_12px_rgba(74,47,36,0.22)]"
            >
              {t("nav.cta")}
            </button>

            {/* Hamburger */}
            <button
              type="button"
              aria-label="Toggle navigation"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden flex h-9 w-9 flex-col items-center justify-center gap-[5.5px] rounded-xl border border-neutral-200 bg-white shadow-[0_1px_0_rgba(0,0,0,0.04)]"
            >
              <span
                style={{
                  display: "block",
                  width: 16,
                  height: 1.5,
                  borderRadius: 2,
                  background: "#171717",
                  transition: reduced ? "none" : `transform 250ms ${EASING}`,
                  transform: mobileOpen ? "translateY(7px) rotate(45deg)" : "none",
                }}
              />
              <span
                style={{
                  display: "block",
                  width: 16,
                  height: 1.5,
                  borderRadius: 2,
                  background: "#171717",
                  transition: reduced ? "none" : "opacity 200ms ease",
                  opacity: mobileOpen ? 0 : 1,
                }}
              />
              <span
                style={{
                  display: "block",
                  width: 16,
                  height: 1.5,
                  borderRadius: 2,
                  background: "#171717",
                  transition: reduced ? "none" : `transform 250ms ${EASING}`,
                  transform: mobileOpen
                    ? "translateY(-7px) rotate(-45deg)"
                    : "none",
                }}
              />
            </button>
          </div>
        </div>

        {/* ── Mobile slide-down panel ───────────────────── */}
        <div
          id="mobile-nav"
          aria-hidden={!mobileOpen}
          className={[
            "overflow-hidden md:hidden",
            reduced
              ? ""
              : `transition-[max-height,opacity] duration-300 ease-[${EASING}]`,
            mobileOpen ? "max-h-[480px] opacity-100" : "max-h-0 opacity-0",
          ].join(" ")}
        >
          <div className="border-t border-neutral-200/60 px-6 py-2">
            {anchorLinks.map(({ label, href }, i) => (
              <a
                key={href}
                href={isOnHome ? href : `/${href}`}
                onClick={() => setMobileOpen(false)}
                className={[
                  "flex items-center py-3.5 text-sm text-neutral-600 hover:text-neutral-900",
                  reduced ? "" : "transition-colors duration-150",
                  i < anchorLinks.length - 1
                    ? "border-b border-neutral-100"
                    : "",
                ].join(" ")}
              >
                {label}
              </a>
            ))}

            {/* Shop link in mobile menu */}
            <Link
              href="/shop"
              onClick={() => setMobileOpen(false)}
              className={[
                "flex items-center py-3.5 text-sm hover:text-neutral-900",
                "border-b border-neutral-100",
                reduced ? "" : "transition-colors duration-150",
                isOnShop ? "text-neutral-900 font-medium" : "text-neutral-600",
              ].join(" ")}
            >
              {t("nav.shop")}
            </Link>

            <div className="flex items-center justify-between py-4">
              <SegmentedLang
                value={langValue}
                onChange={handleLangChange}
                reduced={reduced}
              />
              <button
                type="button"
                className="btn-accent inline-flex items-center rounded-full bg-[#4a2f24] px-4 py-2 text-sm text-white shadow-[0_2px_12px_rgba(74,47,36,0.22)]"
              >
                {t("nav.cta")}
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
