"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

// ── Constants ──────────────────────────────────────────────────
const EASING = "cubic-bezier(0.2, 0.8, 0.2, 1)";
/** ms each annotation stays active before auto-advancing */
const CYCLE_MS = 3200;
/** CSS transition duration for spotlight and line fade */
const FADE_MS = 480;
/** CSS transition duration for the leader-line draw */
const LINE_MS = 600;

// ── Types ──────────────────────────────────────────────────────
type Side = "left" | "right";

export interface Annotation {
  id: string;
  label: string;
  /** Spotlight center as % of container (0–100). Tune to match your PNG. */
  spotX: number;
  spotY: number;
  /** Which edge the text label sits on */
  labelSide: Side;
  /** Label vertical position as % of container height (0–100) */
  labelY: number;
  /**
   * SVG leader-line endpoints in 0–100 user-unit space.
   * Set x1 on the label-edge side, x2 toward the image content.
   * Right-side lines: x1 > x2  (draws right → left, i.e. from label inward)
   * Left-side  lines: x1 < x2  (draws left → right, i.e. from label inward)
   */
  lineX1: number;
  lineX2: number;
}

export interface ExplodedHeroProps {
  src: string;
  alt: string;
  maxHeight?: number;
  /** Override the default annotation set */
  annotations?: Annotation[];
  /**
   * Override only the label strings, preserving all positional data.
   * Must match the length of the annotations array (default: 4).
   */
  annotationLabels?: string[];
}

// ── Default annotations ────────────────────────────────────────
// yPct / spotX / spotY are rough defaults — adjust to match your PNG.
const DEFAULT_ANNOTATIONS: Annotation[] = [
  {
    id: "boiler",
    label: "Kessel",
    spotX: 52, spotY: 32,
    labelSide: "left",  labelY: 30,
    lineX1: 3,  lineX2: 30,
  },
  {
    id: "group-head",
    label: "Brühgruppe",
    spotX: 55, spotY: 50,
    labelSide: "right", labelY: 50,
    lineX1: 97, lineX2: 70,
  },
  {
    id: "pump",
    label: "Pumpe",
    spotX: 50, spotY: 64,
    labelSide: "left",  labelY: 63,
    lineX1: 3,  lineX2: 30,
  },
  {
    id: "base-frame",
    label: "Rahmen",
    spotX: 50, spotY: 82,
    labelSide: "right", labelY: 81,
    lineX1: 97, lineX2: 70,
  },
];

// Line length in SVG user units — must equal |lineX2 − lineX1|.
const LINE_LEN = 27;

// ── Reduced-motion helper ──────────────────────────────────────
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

// ── Component ──────────────────────────────────────────────────
export function ExplodedHero({
  src,
  alt,
  maxHeight = 680,
  annotations = DEFAULT_ANNOTATIONS,
  annotationLabels,
}: ExplodedHeroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused]       = useState(false);
  const reduced                   = useReducedMotion();
  const intervalRef               = useRef<ReturnType<typeof setInterval> | null>(null);

  // Overlay translated labels if provided, preserving all positional data
  const resolvedAnnotations = useMemo(
    () =>
      annotationLabels
        ? annotations.map((ann, i) => ({
            ...ann,
            label: annotationLabels[i] ?? ann.label,
          }))
        : annotations,
    [annotations, annotationLabels]
  );

  // ── Auto-cycle ─────────────────────────────────────────────
  useEffect(() => {
    if (paused || reduced) return;
    intervalRef.current = setInterval(() => {
      setActiveIdx((i) => (i + 1) % resolvedAnnotations.length);
    }, CYCLE_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [paused, reduced, resolvedAnnotations.length]);

  // ── Hover handlers ─────────────────────────────────────────
  const onContainerEnter = useCallback(() => setPaused(true),  []);
  const onContainerLeave = useCallback(() => setPaused(false), []);
  // Label hover sets active annotation; container is already paused
  const onLabelEnter = useCallback((idx: number) => setActiveIdx(idx), []);

  // ── Render ─────────────────────────────────────────────────
  return (
    <div
      className="relative select-none"
      onMouseEnter={onContainerEnter}
      onMouseLeave={onContainerLeave}
    >
      <div className="relative w-full" style={{ overflow: "visible" }}>

        {/* ── Full image — no slicing ───────────────────── */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          className="w-full h-auto object-contain block"
          style={{ maxHeight }}
        />

        {/* ── Spotlights ────────────────────────────────── */}
        {/*
          One per annotation. Only the active one is visible.
          The gradient center is tuned to the part's approximate position.
          Reduced motion: all shown at once, no transition.
        */}
        {resolvedAnnotations.map((ann, i) => {
          const active = reduced || i === activeIdx;
          return (
            <div
              key={`spot-${ann.id}`}
              aria-hidden="true"
              className="absolute pointer-events-none"
              style={{
                top:       `${ann.spotY}%`,
                left:      `${ann.spotX}%`,
                transform: "translate(-50%, -50%)",
                width:  "48%",
                height: "30%",
                background:
                  "radial-gradient(ellipse at center, " +
                  "rgba(74,47,36,0.13) 0%, " +
                  "rgba(74,47,36,0.04) 40%, " +
                  "transparent 70%)",
                opacity:    active ? 1 : 0,
                transition: reduced ? "none" : `opacity ${FADE_MS}ms ease`,
              }}
            />
          );
        })}

        {/* ── SVG leader lines ──────────────────────────── */}
        {/*
          stroke-dashoffset animates via CSS transition when active changes.
          x1 is always on the label side — so the line draws "inward"
          from the label toward the image content as dashoffset → 0.
          vectorEffect keeps 1px stroke regardless of SVG scale.
        */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{ overflow: "visible" }}
        >
          {resolvedAnnotations.map((ann, i) => {
            const active = reduced || i === activeIdx;
            // Shift line 2 units below label center so it doesn't cross the text
            const ly = ann.labelY + 2;
            return (
              <g key={`line-${ann.id}`}>
                <line
                  x1={ann.lineX1} y1={ly}
                  x2={ann.lineX2} y2={ly}
                  stroke="#4a2f24"
                  strokeWidth="0.45"
                  vectorEffect="non-scaling-stroke"
                  style={{
                    strokeDasharray:  LINE_LEN,
                    strokeDashoffset: active ? 0 : LINE_LEN,
                    opacity:          active ? 0.32 : 0,
                    transition: reduced
                      ? "none"
                      : active
                        ? `stroke-dashoffset ${LINE_MS}ms ${EASING}, opacity ${LINE_MS}ms ease`
                        : `opacity ${FADE_MS * 0.5}ms ease`,
                  }}
                />
                {/* Terminal dot at the machine-side endpoint */}
                <circle
                  cx={ann.lineX2} cy={ly} r="0.9"
                  fill="#4a2f24"
                  vectorEffect="non-scaling-stroke"
                  style={{
                    opacity:    active ? 0.5 : 0,
                    transition: reduced ? "none" : `opacity ${FADE_MS}ms ease`,
                  }}
                />
              </g>
            );
          })}
        </svg>

        {/* ── Labels ────────────────────────────────────── */}
        {/*
          Outer div: always in DOM (provides hover target), dim when inactive.
          Inner span: keyed by activeIdx — React remounts it whenever this
          annotation becomes newly active, which restarts the fadeUp CSS
          animation (blur → sharp, translateY → 0). No extra state needed.
        */}
        {resolvedAnnotations.map((ann, i) => {
          const active = i === activeIdx;
          return (
            <div
              key={`label-${ann.id}`}
              className="absolute pointer-events-auto whitespace-nowrap"
              style={{
                top:       `${ann.labelY}%`,
                marginTop: "-0.6em",
                ...(ann.labelSide === "left"
                  ? { left: "2%",  textAlign: "left"  as const }
                  : { right: "2%", textAlign: "right" as const }),
                // Inactive: dim but still hoverable
                opacity:    reduced || active ? 1   : 0.18,
                cursor:     "default",
                transition: reduced ? "none" : `opacity ${FADE_MS}ms ease`,
              }}
              onMouseEnter={() => onLabelEnter(i)}
            >
              {(reduced || active) ? (
                /*
                  key={activeIdx} forces a remount each time THIS annotation
                  becomes the active one, restarting the fadeUp animation.
                  Works correctly because the span is absent when inactive.
                */
                <span
                  key={activeIdx}
                  className="block text-[8.5px] font-medium tracking-[0.18em] uppercase"
                  style={{
                    color:     "#4a2f24",
                    animation: reduced
                      ? "none"
                      : `fadeUp 480ms ${EASING} both`,
                  }}
                >
                  {ann.label}
                </span>
              ) : (
                /* Inactive: plain dim text, no animation */
                <span
                  className="block text-[8.5px] font-medium tracking-[0.18em] uppercase"
                  style={{ color: "#c4a898" }}
                >
                  {ann.label}
                </span>
              )}
            </div>
          );
        })}

        {/* ── Ambient shadow ────────────────────────────── */}
        <div
          aria-hidden="true"
          className="absolute pointer-events-none"
          style={{
            bottom:    "-14px",
            left:      "50%",
            transform: "translateX(-50%)",
            width:     "55%",
            height:    "32px",
            background:
              "radial-gradient(ellipse at center, rgba(74,47,36,0.22) 0%, transparent 70%)",
            filter: "blur(16px)",
          }}
        />
      </div>
    </div>
  );
}
