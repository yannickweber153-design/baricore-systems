import React from "react";

const NAV_LINKS = [
  { label: "System",     href: "#system" },
  { label: "Innenleben", href: "#inside" },
  { label: "Kits",       href: "#kits"   },
  { label: "B2B",        href: "#b2b"    },
];

const LEGAL_LINKS = [
  { label: "Impressum",   href: "/impressum"   },
  { label: "Datenschutz", href: "/datenschutz" },
  { label: "Kontakt",     href: "/kontakt"     },
];

export function Footer() {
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
              Präzisionspflege für Edelstahl-Espressomaschinen.
            </p>
          </div>

          {/* Center — navigation */}
          <nav aria-label="Footer Navigation">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400">
              Navigation
            </p>
            <ul className="flex flex-col gap-2.5">
              {NAV_LINKS.map(({ label, href }) => (
                <li key={label}>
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
          <nav aria-label="Rechtliches">
            <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.16em] text-neutral-400">
              Rechtliches
            </p>
            <ul className="flex flex-col gap-2.5">
              {LEGAL_LINKS.map(({ label, href }) => (
                <li key={label}>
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
            © {new Date().getFullYear()} Baricore Systems — Alle Rechte vorbehalten
          </p>
          <p className="text-[11px] text-neutral-300 tracking-wide">
            Designed in Germany
          </p>
        </div>

      </div>
    </footer>
  );
}
