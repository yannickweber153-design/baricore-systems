"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { de } from "./messages/de";
import { en } from "./messages/en";
import type { Locale, Messages } from "./types";

// ── Constants ──────────────────────────────────────────────────
const MESSAGES: Record<Locale, Messages> = { de, en };
const COOKIE_NAME = "locale";

// ── Context ────────────────────────────────────────────────────
interface I18nContextValue {
  locale: Locale;
  /** Dot-notation key lookup, e.g. t("hero.ctaPrimary") */
  t: (key: string) => string;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

// ── Dot-notation resolver ──────────────────────────────────────
function resolve(obj: Record<string, unknown>, key: string): string | undefined {
  const parts = key.split(".");
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur == null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[p];
  }
  return typeof cur === "string" ? cur : undefined;
}

// ── Provider ───────────────────────────────────────────────────
export function I18nProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    // Persist across sessions
    document.cookie = `${COOKIE_NAME}=${next};path=/;max-age=31536000;SameSite=Lax`;
    try {
      localStorage.setItem(COOKIE_NAME, next);
    } catch {
      // storage may be blocked — ignore
    }
  }, []);

  // Keep <html lang="…"> in sync when user switches
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const t = useCallback(
    (key: string): string => {
      const msgs = MESSAGES[locale] as unknown as Record<string, unknown>;
      const val = resolve(msgs, key);
      if (val !== undefined) return val;

      // Dev warning + German fallback
      if (process.env.NODE_ENV !== "production") {
        console.warn(`[i18n] Missing key "${key}" for locale "${locale}"`);
      }
      const fallback = resolve(
        MESSAGES["de"] as unknown as Record<string, unknown>,
        key
      );
      return fallback ?? key;
    },
    [locale]
  );

  const value = useMemo(
    () => ({ locale, t, setLocale }),
    [locale, t, setLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// ── Hook ───────────────────────────────────────────────────────
export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within <I18nProvider>");
  return ctx;
}
