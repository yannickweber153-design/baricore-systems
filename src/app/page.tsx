"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { Reveal } from "@/components/motion/Reveal";
import { ExplodedHero } from "@/components/ExplodedHero";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

// ── Constants ──────────────────────────────────────────────────
const EASING = "cubic-bezier(0.2, 0.8, 0.2, 1)";

// ── Motion constants (tune here) ───────────────────────────────
const DRIFT_MAX  = 80;   // px: max downward drift as hero exits viewport
const MOUSE_MAX  =  8;   // px: max mouse-parallax displacement
const LERP_MOUSE = 0.07; // mouse lerp (~14-frame lag at 60 fps)
const LERP_DRIFT = 0.08; // scroll-drift lerp

// ── Utilities ──────────────────────────────────────────────────
function cx(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

function revealStyle(
  inView: boolean,
  delay = 0,
  duration = 600
): React.CSSProperties {
  return {
    opacity: inView ? 1 : 0,
    transform: inView ? "translateY(0)" : "translateY(16px)",
    filter: inView ? "blur(0px)" : "blur(8px)",
    transition: [
      `opacity ${duration}ms ${EASING} ${delay}ms`,
      `transform ${duration}ms ${EASING} ${delay}ms`,
      `filter ${duration}ms ${EASING} ${delay}ms`,
    ].join(", "),
  };
}

// ── ScrollProgressBar ──────────────────────────────────────────
function ScrollProgressBar({ progress }: { progress: number }) {
  return (
    <div
      className="fixed top-0 left-0 z-50 h-[2px] bg-[#4a2f24]"
      style={{ width: `${progress * 100}%`, transition: "width 80ms linear" }}
    />
  );
}

// ── SectionSeparator ───────────────────────────────────────────
function SectionSeparator() {
  return <div className="section-separator" aria-hidden="true" />;
}

// ── Pill ───────────────────────────────────────────────────────
function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="chip inline-flex items-center rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs text-neutral-700">
      {children}
    </span>
  );
}


// ── Section ────────────────────────────────────────────────────
// The header (kicker + title + body) animates as one unit.
// Children are rendered outside the animated wrapper so stagger
// groups inside (e.g. <Reveal stagger>) don't double-animate.
function Section({
  id,
  kicker,
  title,
  body,
  children,
  delay = 0,
}: {
  id?: string;
  kicker: string;
  title: string;
  body: string;
  children?: React.ReactNode;
  delay?: number;
}) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.1 });

  return (
    <section id={id} className="px-6 md:px-10 lg:px-14">
      <div className="mx-auto max-w-6xl">
        {/* Animate only the header */}
        <div ref={ref} style={revealStyle(inView, delay)}>
          <p className="text-xs tracking-[0.22em] uppercase text-neutral-500">{kicker}</p>
          <div className="mt-3 grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-5">
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-neutral-900">
                {title}
              </h2>
            </div>
            <div className="md:col-span-7">
              <p className="text-base leading-relaxed text-neutral-600">{body}</p>
            </div>
          </div>
        </div>

        {/* Children are outside the animation wrapper */}
        {children ? <div className="mt-8">{children}</div> : null}
      </div>
    </section>
  );
}

// ── Card ───────────────────────────────────────────────────────
// Purely presentational — animation is handled by <Reveal stagger>
// in the parent. card-premium provides hover lift + specular sweep.
function Card({
  title,
  body,
  icon,
}: {
  title: string;
  body: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="card-premium rounded-2xl border border-neutral-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)] h-full">
      <div className="flex items-start gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50">
          {icon}
        </div>
        <div>
          <h3 className="text-sm font-semibold text-neutral-900">{title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">{body}</p>
        </div>
      </div>
    </div>
  );
}

// ── Page ───────────────────────────────────────────────────────
export default function Page() {
  const brand = useMemo(
    () => ({
      name: "BARICORE",
      sub: "Systems",
      accent: "text-[#4a2f24]",
      accentBg: "bg-[#4a2f24]",
      accentSoft: "bg-[#4a2f24]/[0.06]",
      accentBorder: "border-[#4a2f24]/20",
    }),
    []
  );

  // ── Scroll state (progress bar + nav awareness) ──────────────
  const [scrollProgress, setScrollProgress] = useState(0);
  // Ref for parallax rAF (avoids extra re-renders)
  const scrollYRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      scrollYRef.current = y;
      const docH = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docH > 0 ? Math.min(y / docH, 1) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ── Hero mount gate (stagger fires once on client hydration) ──
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // ── Refs: hero container + machine element ────────────────────
  const heroRef       = useRef<HTMLElement>(null);
  const machineRef    = useRef<HTMLDivElement>(null);
  const heroTopRef    = useRef(0);
  const heroHeightRef = useRef(0);
  const mouseTarget   = useRef({ x: 0, y: 0 });
  const mouseCurrent  = useRef({ x: 0, y: 0 });
  const driftTarget   = useRef(0);
  const driftCurrent  = useRef(0);
  const isNearHero    = useRef(true);

  // Measure hero dimensions on mount + resize
  useEffect(() => {
    const measure = () => {
      if (heroRef.current) {
        heroTopRef.current    = heroRef.current.offsetTop;
        heroHeightRef.current = heroRef.current.offsetHeight;
      }
    };
    measure();
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // IntersectionObserver: pause rAF when hero is off-screen
  useEffect(() => {
    if (!heroRef.current) return;
    const io = new IntersectionObserver(
      ([e]) => { isNearHero.current = e.isIntersecting; },
      { rootMargin: "300px 0px" }
    );
    io.observe(heroRef.current);
    return () => io.disconnect();
  }, []);

  // Combined mouse-parallax + hero-scoped scroll-drift rAF loop
  useEffect(() => {
    const reduced  = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isCoarse = window.matchMedia("(pointer: coarse)").matches;

    const onMouseMove = (e: MouseEvent) => {
      if (isCoarse || reduced) return;
      const cx = window.innerWidth / 2;
      const cy = window.innerHeight / 2;
      mouseTarget.current = {
        x: ((e.clientX - cx) / cx) * MOUSE_MAX,
        y: ((e.clientY - cy) / cy) * MOUSE_MAX,
      };
    };
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    let rafId: number;
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      if (!machineRef.current || !isNearHero.current) return;

      // Mouse lerp — desktop only
      if (!isCoarse && !reduced) {
        const c = mouseCurrent.current;
        const t = mouseTarget.current;
        c.x += (t.x - c.x) * LERP_MOUSE;
        c.y += (t.y - c.y) * LERP_MOUSE;
      }

      // Scroll drift — scoped to hero region; machine drifts DOWN as
      // the hero scrolls up, creating a "heavy, physical" feel.
      if (!reduced) {
        const scrollY = scrollYRef.current;
        const heroH   = heroHeightRef.current;
        const vh      = window.innerHeight;
        // p = 0 when hero top is at viewport top; 1 when hero has scrolled out
        const rawP    = (scrollY - heroTopRef.current) / Math.max(heroH - vh, 100);
        const p       = Math.max(0, Math.min(1, rawP));
        driftTarget.current = p * (isCoarse ? 20 : DRIFT_MAX);
      }

      driftCurrent.current +=
        (driftTarget.current - driftCurrent.current) * LERP_DRIFT;

      const tx = reduced ? 0 : mouseCurrent.current.x;
      const ty = reduced ? 0 : mouseCurrent.current.y + driftCurrent.current;
      machineRef.current.style.transform =
        `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Hero entrance animation helper ────────────────────────────
  const heroEl = (delayMs: number): React.CSSProperties =>
    mounted
      ? { animation: `fadeUp 0.65s ${EASING} both`, animationDelay: `${delayMs}ms` }
      : { opacity: 0 };

  return (
    <div className="min-h-screen bg-[#fbfbf9] text-neutral-900 [overflow-x:clip]">
      {/* Scroll progress bar */}
      <ScrollProgressBar progress={scrollProgress} />

      {/* Animated background gradient */}
      <div
        className="animate-bg-drift pointer-events-none fixed inset-0 -z-10"
        style={{
          backgroundImage: `
            radial-gradient(circle at 20% 10%, rgba(74,47,36,0.09), transparent 45%),
            radial-gradient(circle at 70% 30%, rgba(158,163,166,0.16), transparent 40%)
          `,
        }}
      />
      {/* Grid overlay */}
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-[0.05] [background-image:linear-gradient(to_right,black_1px,transparent_1px),linear-gradient(to_bottom,black_1px,transparent_1px)] [background-size:72px_72px]" />

      <Navbar />

      {/* ── HERO ───────────────────────────────────────────────── */}
      {/*
        heroRef: positioning context for the absolute machine layer.
        Machine is absolute z-0; text is relative z-10.
        The machine overflows below <main> and bleeds into the System
        section, which uses relative z-[1] to stay visually on top.
      */}
      <main ref={heroRef} className="relative px-6 md:px-10 lg:px-14">

        {/* ── Background machine — desktop only ──────────────── */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none hidden md:block absolute z-0 lg:-translate-x-16"
          style={{
            top: "-8%",
            right: "2%",
            ...(mounted ? {} : { opacity: 0 }),
          }}
        >
        <div style={mounted ? { animation: `slideInRight 0.75s ${EASING} both`, animationDelay: "200ms" } : undefined}>
          {/* Atmosphere glow */}
          <div
            className="absolute inset-0 -z-10"
            style={{
              background:
                "radial-gradient(ellipse 80% 70% at 55% 40%, rgba(74,47,36,0.09) 0%, transparent 70%)",
            }}
          />
          {/*
            Float: CSS-only animation — no JS transform here so it
            doesn't conflict with the rAF translate3d on machineRef.
          */}
          <div
            className="animate-float"
            style={{
              width: "min(38vw, 560px)",
              // Gradient mask: controlled bleed — machine fades before its
              // bottom edge so the overlap into the next section is subtle.
              WebkitMaskImage:
                "linear-gradient(to bottom, black 0%, black 78%, transparent 97%)",
              maskImage:
                "linear-gradient(to bottom, black 0%, black 78%, transparent 97%)",
            }}
          >
            {/* machineRef: receives translate3d from rAF (drift + mouse) */}
            <div
              ref={machineRef}
              style={{ willChange: "transform", opacity: 0.93 }}
            >
              <ExplodedHero
                src="/images/exploded-machine.png"
                alt="Exploded espresso machine"
                maxHeight={920}
              />
            </div>
          </div>
        </div>
        </div>

        {/* Left-edge vignette: protects text readability vs machine */}
        <div
          aria-hidden="true"
          className="hidden md:block pointer-events-none absolute inset-y-0 left-0 z-[5]"
          style={{
            width: "36%",
            background: "linear-gradient(to right, #fbfbf9 22%, transparent 100%)",
          }}
        />

        {/* ── Foreground text — z-10 ─────────────────────────── */}
        <div className="relative z-10 mx-auto max-w-6xl pt-10 pb-8 md:pt-14 md:pb-28 min-h-[72vh] md:min-h-[82vh] flex flex-col justify-start">
          <div className="w-full max-w-[540px]">

            <div style={heroEl(0)} className="flex flex-wrap gap-2">
              <Pill>Home Baristas</Pill>
              <Pill>Mid-Premium Maschinen</Pill>
              <Pill>
                <span className={brand.accent}>Edelstahl</span>-Pflege
              </Pill>
            </div>

            <h1
              className="mt-5 text-4xl md:text-[3.1rem] font-semibold tracking-tight leading-[1.05]"
              style={heroEl(160)}
            >
              Präzisionswartung —{" "}
              <span className={cx("hero-underline", brand.accent)}>
                entwickelt
              </span>{" "}
              für maximale Leistung.
            </h1>

            <p
              className="mt-4 text-base md:text-[1.05rem] leading-relaxed text-neutral-500 max-w-lg"
              style={heroEl(300)}
            >
              Reinigungs- und Wartungsprodukte für Edelstahl-Espressomaschinen — entwickelt zum
              Schutz von Extraktionsstabilität, Druckkonsistenz und Langlebigkeit.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-3" style={heroEl(440)}>
              <button
                className={cx(
                  "btn-accent inline-flex items-center justify-center rounded-2xl px-5 py-3 text-sm text-white",
                  brand.accentBg
                )}
              >
                System entdecken
              </button>
              <a
                href="#kits"
                className="btn-ghost inline-flex items-center justify-center rounded-2xl border border-neutral-200 bg-white px-5 py-3 text-sm text-neutral-800"
              >
                Kits ansehen
              </a>
            </div>

            <div
              className="mt-8 grid grid-cols-3 divide-x divide-neutral-200/80"
              style={heroEl(560)}
            >
              <div className="pr-5">
                <div className="text-sm font-semibold text-neutral-900 tracking-tight">3-stufig</div>
                <div className="mt-0.5 text-[11px] leading-tight text-neutral-400">
                  Täglich · Wöchentlich · Monatlich
                </div>
              </div>
              <div className="px-5">
                <div className="text-sm font-semibold text-neutral-900 tracking-tight">50+</div>
                <div className="mt-0.5 text-[11px] leading-tight text-neutral-400">
                  Kompatible Maschinen
                </div>
              </div>
              <div className="pl-5">
                <div className="text-sm font-semibold text-neutral-900 tracking-tight">Rückstandsfrei</div>
                <div className="mt-0.5 text-[11px] leading-tight text-neutral-400">
                  NSF-konforme Formel
                </div>
              </div>
            </div>
          </div>

          {/* Mobile: machine shown in flow below text, no parallax */}
          <div className="md:hidden mt-10">
            <ExplodedHero
              src="/images/exploded-machine.png"
              alt="Espresso machine"
              maxHeight={440}
            />
          </div>
        </div>
      </main>

      {/* ── SYSTEM — z-[1] renders above the machine (z-0) ────── */}
      <div className="relative z-[1]">
      <SectionSeparator />
      <div className="pt-28 pb-14 md:pt-32 md:pb-20" id="system">
        <Section
          kicker="DAS SYSTEM"
          title="Eine saubere Routine — entwickelt für Konsistenz."
          body="Leistung sinkt leise: Öle, Kalk, alte Filter, verschlissene Dichtungen. Wir bündeln ein einfaches System für tägliche, wöchentliche und monatliche Pflege — mit der Klarheit, die dein Setup verdient."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Reveal from="auto" delay={0}>
              <Card
                title="Täglich / Workflow"
                body="Schnelle Spülung und gezielte Werkzeuge, die den Geschmack ohne Aufwand stabil halten."
                icon={<span className={cx("text-sm font-semibold", brand.accent)}>T</span>}
              />
            </Reveal>
            <Reveal from="auto" delay={90} invert>
              <Card
                title="Wöchentlich / Tiefenreinigung"
                body="Reinigungstabs und Bürstensets, die Öle entfernen, ohne Oberflächen zu beschädigen."
                icon={<span className={cx("text-sm font-semibold", brand.accent)}>W</span>}
              />
            </Reveal>
            <Reveal from="auto" delay={180}>
              <Card
                title="Monatlich / Schutz"
                body="Entkalkung und Filterstrategie zum Schutz der Innentechnik und Temperaturstabilität."
                icon={<span className={cx("text-sm font-semibold", brand.accent)}>M</span>}
              />
            </Reveal>
          </div>
        </Section>
      </div>
      </div>{/* end relative z-[1] */}

      {/* ── INSIDE ─────────────────────────────────────────────── */}
      <SectionSeparator />
      <div className="py-14 md:py-20" id="inside">
        <Section
          kicker="EINBLICK IN DIE MASCHINE"
          title="Jedes Bauteil belohnt regelmäßige Pflege."
          body="Wir übersetzen die Maschine in eine einfache Checkliste: Durchfluss schützen, Wärme schützen, Wasser schützen. Für Home-Baristas, denen Extraktionskonsistenz wichtig ist."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <Reveal from="auto" delay={0} className="md:col-span-6">
              <div className="card-interactive h-full rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                <div className="text-sm font-semibold">Brühgruppe</div>
                <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                  Ölansammlungen beeinträchtigen die Durchflusskonsistenz. Regelmäßige Reinigung erhält die Extraktionspräzision.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Pill>Rückspültabs</Pill>
                  <Pill>Bürstenset</Pill>
                  <Pill>Duschsieb</Pill>
                </div>
              </div>
            </Reveal>

            <Reveal from="auto" delay={90} className="md:col-span-6">
              <div className="card-interactive h-full rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                <div className="text-sm font-semibold">Kesselsystem</div>
                <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                  Kalk reduziert die Wärmeeffizienz und beschädigt Bauteile. Regelmäßiges Entkalken sichert die Langlebigkeit.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Pill>Entkalker</Pill>
                  <Pill>Intervalle</Pill>
                  <Pill>Wasserhärte</Pill>
                </div>
              </div>
            </Reveal>

            <Reveal from="auto" delay={0} className="md:col-span-12">
              <div className="card-interactive rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-7">
                    <div className="text-sm font-semibold">Wasserfiltration</div>
                    <p className="mt-2 text-sm text-neutral-600 leading-relaxed">
                      Stabile Wasserchemie ist der versteckte Hebel: Geschmacksstabilität,
                      Kalkvermeidung und gleichmäßiger Druck.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Pill>Filter</Pill>
                      <Pill>Kartuschen</Pill>
                      <Pill>Teststreifen</Pill>
                    </div>
                  </div>
                  <div className="md:col-span-5">
                    <Reveal from="auto" invert delay={120}>
                      <div className={cx("rounded-2xl border border-neutral-200 p-4", brand.accentSoft)}>
                        <div className="text-xs tracking-[0.22em] uppercase text-neutral-500">
                          Geführte Routine
                        </div>
                        <div className="mt-2 text-sm font-semibold">Wir sagen dir, was zu tun ist — und wann.</div>
                        <div className="mt-1 text-sm text-neutral-600">
                          Ein einfacher Plan, abgestimmt auf deine Maschine und Nutzung.
                        </div>
                      </div>
                    </Reveal>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </Section>
      </div>

      {/* ── KITS ───────────────────────────────────────────────── */}
      <SectionSeparator />
      <div className="py-14 md:py-20" id="kits">
        <Section
          kicker="PRODUKTLINIE"
          title="Wartungskits, die premium aussehen — und so performen."
          body="Minimale Verpackung, Espresso-braune Akzente, Edelstahl-Fotografie. Für Baristas, denen Extraktion, Sauberkeit und Langlebigkeit wichtig sind."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="card-interactive md:col-span-7 rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs tracking-[0.22em] uppercase text-neutral-400">Kern</div>
                  <div className="mt-2 text-lg font-semibold">Pflege-Grundausstattung</div>
                  <p className="mt-2 text-sm text-neutral-600 max-w-lg">
                    Tabs, Entkalker, Filter — zu einer Routine zusammengestellt, die die Leistung
                    stabil und die Maschine geschützt hält.
                  </p>
                </div>
                <div className={cx("h-12 w-12 rounded-2xl flex items-center justify-center shrink-0", brand.accentSoft)}>
                  <span className={cx("text-sm font-semibold", brand.accent)}>P</span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[
                  { label: "Reinigungstabs", sub: "Ölentfernung" },
                  { label: "Entkalker", sub: "Kalkkontrolle" },
                  { label: "Wasserfilter", sub: "Geschmacksstabilität" },
                ].map(({ label, sub }) => (
                  <div key={label} className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                    <div className="text-xs text-neutral-400">{label}</div>
                    <div className="mt-2 text-sm font-semibold">{sub}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card-interactive md:col-span-5 rounded-3xl border border-neutral-200 bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
              <div className="text-xs tracking-[0.22em] uppercase text-neutral-400">Abo</div>
              <div className="mt-2 text-lg font-semibold">Nie ausgehen lassen</div>
              <p className="mt-2 text-sm text-neutral-600">
                Nachfüllzyklen abgestimmt auf den Verbrauch. Erinnerungen, Nachfüllungen und
                sauberer Workflow — automatisch.
              </p>

              <div className="mt-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
                <div className="text-sm font-semibold">Pflegeplan (Vorstart)</div>
                <div className="mt-1 text-xs text-neutral-400">
                  Tabs • Filter • Entkalken • Ersatzteile mit Priorität
                </div>
                <button
                  className={cx(
                    "btn-accent mt-4 w-full rounded-2xl px-4 py-3 text-sm text-white",
                    brand.accentBg
                  )}
                >
                  Frühen Zugang sichern
                </button>
              </div>
            </div>
          </div>
        </Section>
      </div>

      {/* ── B2B ────────────────────────────────────────────────── */}
      <SectionSeparator />
      <div className="py-14 md:py-20" id="b2b">
        <Section
          kicker="B2B"
          title="Bürokaffee-Setups — professionell gewartet."
          body="Geplante Wartungskits, Erinnerungen und Verbrauchsverwaltung für Büros und kleine Studios. Konstant guter Kaffee ohne Ausfallzeiten."
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <button className="btn-ghost rounded-2xl border border-neutral-200 bg-white px-5 py-3 text-sm text-neutral-800">
              B2B-Info anfragen
            </button>
            <button
              className={cx(
                "btn-accent rounded-2xl px-5 py-3 text-sm text-white",
                brand.accentBg
              )}
            >
              Zur Warteliste
            </button>
          </div>
        </Section>
      </div>

      <Footer />
    </div>
  );
}
