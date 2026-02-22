"use client";

import React from "react";
import { useI18n } from "@/i18n/context";

export function Footer() {
  const { t } = useI18n();
  const year = new Date().getFullYear();

  const navLinks = [
    { label: t("nav.system"), href: "#system" },
    { label: t("nav.inside"), href: "#inside" },
    { label: t("nav.kits"),   href: "#kits"   },
    { label: t("nav.b2b"),    href: "#b2b"    },
  ];

  const legalLinks = [
    { label: t("footer.impressum"),   href: "/impressum"   },
    { label: t("footer.datenschutz"), href: "/datenschutz" },
    { label: t("footer.kontakt"),     href: "/kontakt"     },
  ];

  return (
    <footer className="border-t border-neutral-200/70 bg-[#fbfbf9]">
      <div className="mx-auto max-w-6xl px-6 md:px-10 lg:px-14">

        {/* ── Top row ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 gap-10 py-12 md:grid-cols-3 md:gap-6 md:py-14">

          {/* Left — brand */}
          <div className="flex flex-col gap-3">
            <a
              href="#"
              className="flex items-center gap-2.5 w-fit outline-none focus-visible:ring-2 focus-visible:ring-[#4a2f24]/40 rounded-lg"
            >
              <svg
                viewBox="0 0 100 100"
                fill="none"
                width="26"
                height="26"
                aria-hidden="true"
                className="shrink-0"
              >
                <path d="M 78 22 A 40 40 0 1 1 40 11" stroke="#4a2f24" strokeWidth="7" strokeLinecap="round" />
                <path d="M 70 30 A 28 28 0 1 1 43 23" stroke="#4a2f24" strokeWidth="7" strokeLinecap="round" />
                <circle cx="78" cy="22" r="5.5" fill="#4a2f24" />
              </svg>
              <span className="text-sm font-semibold tracking-tight text-neutral-900">
                BARICORE{" "}
                <span className="font-normal text-neutral-400">Systems</span>
              </span>
            </a>
            <p className="text-xs leading-relaxed text-neutral-400 max-w-[220px]">
              {t("footer.tagline")}
            </p>
          </div>

          {/* Center — navigation */}
          <nav aria-label="Footer Navigation">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400">
              {t("footer.navLabel")}
            </p>
            <ul className="flex flex-col gap-2.5">
              {navLinks.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="text-xs text-neutral-500 transition-colors duration-150 hover:text-neutral-900"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right — legal */}
          <nav aria-label={t("footer.legalLabel")}>
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400">
              {t("footer.legalLabel")}
            </p>
            <ul className="flex flex-col gap-2.5">
              {legalLinks.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="text-xs text-neutral-500 transition-colors duration-150 hover:text-neutral-900"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* ── Bottom row ──────────────────────────────────────── */}
        <div className="flex flex-col gap-1.5 border-t border-neutral-200/60 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-neutral-400">
            © {year} Baricore Systems — {t("footer.copyright")}
          </p>
          <p className="text-[11px] text-neutral-300 tracking-wide">
            {t("footer.designed")}
          </p>
        </div>

      </div>
    </footer>
  );
}
