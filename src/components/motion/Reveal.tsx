"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView } from "@/hooks/useInView";
import { useScrollDirection } from "@/hooks/useScrollDirection";

const EASING = "cubic-bezier(0.2, 0.8, 0.2, 1)";
const TX   = 18; // px — horizontal travel
const TY   = 10; // px — vertical travel
const BLUR =  8; // px — entry blur

// ── Reduced-motion ─────────────────────────────────────────────
function useReducedMotion(): boolean {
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

// ── Props ──────────────────────────────────────────────────────
export interface RevealProps {
  children: React.ReactNode;
  /**
   * 'auto'  — direction chosen at entry time from scroll direction
   * 'left'  — always enter from the left
   * 'right' — always enter from the right
   */
  from?: "auto" | "left" | "right";
  /** Flip the auto direction (down→left, up→right). */
  invert?: boolean;
  /** Stay visible after first entry (default: true). */
  once?: boolean;
  /** IntersectionObserver threshold (default: 0.2). */
  amount?: number;
  /** Delay in ms before the transition starts (default: 0). */
  delay?: number;
  className?: string;
}

// ── Component ──────────────────────────────────────────────────
export function Reveal({
  children,
  from    = "auto",
  invert  = false,
  once    = true,
  amount  = 0.2,
  delay   = 0,
  className,
}: RevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>({ threshold: amount, once });
  const scrollDir = useScrollDirection();
  const reduced   = useReducedMotion();

  // Lock the enter-direction the moment the element first becomes visible.
  // Subsequent scroll-direction changes must not move the element again.
  const lockedDir = useRef<"left" | "right" | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!inView || visible) return;

    if (from !== "auto") {
      lockedDir.current = from;
    } else {
      // scroll down → enter from right; scroll up → enter from left
      let d: "left" | "right" = scrollDir === "down" ? "right" : "left";
      if (invert) d = d === "right" ? "left" : "right";
      lockedDir.current = d;
    }
    setVisible(true);
  }, [inView]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Build inline style ────────────────────────────────────
  const dir     = lockedDir.current ?? "right";
  const xOffset = dir === "right" ? TX : -TX;

  let style: React.CSSProperties;

  if (reduced) {
    style = {
      opacity:    visible ? 1 : 0,
      transition: `opacity 250ms ease ${delay}ms`,
    };
  } else if (visible) {
    style = {
      opacity:    1,
      transform:  "translate3d(0, 0, 0)",
      filter:     "blur(0px)",
      transition: [
        `opacity   600ms ${EASING} ${delay}ms`,
        `transform 600ms ${EASING} ${delay}ms`,
        `filter    600ms ${EASING} ${delay}ms`,
      ].join(", "),
      willChange: "auto",
    };
  } else {
    style = {
      opacity:    0,
      transform:  `translate3d(${xOffset}px, ${TY}px, 0)`,
      filter:     `blur(${BLUR}px)`,
      willChange: "transform, opacity",
    };
  }

  return (
    <div ref={ref} className={className} style={style}>
      {children}
    </div>
  );
}
