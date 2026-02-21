import { useEffect, useRef, useState } from "react";

type ScrollDirection = "up" | "down";

/**
 * Returns the current scroll direction, updated via rAF.
 * - Ignores deltas < 2px to suppress jitter.
 * - Keeps the last known direction stable between micro-movements.
 * - SSR-safe (guards for window).
 */
export function useScrollDirection(): ScrollDirection {
  const [direction, setDirection] = useState<ScrollDirection>("down");
  const lastY   = useRef(0);
  const rafId   = useRef<number>(0);
  const pending = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    lastY.current = window.scrollY;

    const onScroll = () => {
      if (pending.current) return;
      pending.current = true;
      rafId.current = requestAnimationFrame(() => {
        const y     = window.scrollY;
        const delta = y - lastY.current;
        if (Math.abs(delta) >= 2) {
          setDirection(delta > 0 ? "down" : "up");
          lastY.current = y;
        }
        pending.current = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(rafId.current);
    };
  }, []);

  return direction;
}
