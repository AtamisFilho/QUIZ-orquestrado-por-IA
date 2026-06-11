"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  useState,
} from "react";
import ptBR, { type Translations } from "./translations/pt-BR";
import enUS from "./translations/en-US";
import esES from "./translations/es-ES";

// ---------------------------------------------------------------------------
// Locale configuration
// ---------------------------------------------------------------------------

export type Locale = "pt-BR" | "en-US" | "es-ES";

export const defaultLocale: Locale = "pt-BR";

export const availableLocales: Locale[] = ["pt-BR", "en-US", "es-ES"];

/** Human-readable labels for the locale selector */
export const localeLabels: Record<Locale, string> = {
  "pt-BR": "Português",
  "en-US": "English",
  "es-ES": "Español",
};

/** RTL support – currently none of our locales are RTL but the structure
 *  allows adding RTL locales (e.g. ar, he) in the future. */
export const rtlLocales: Locale[] = [];

export function isRTL(locale: Locale): boolean {
  return rtlLocales.includes(locale);
}

// ---------------------------------------------------------------------------
// Translation map & resolution
// ---------------------------------------------------------------------------

const translationMap: Record<Locale, Translations> = {
  "pt-BR": ptBR,
  "en-US": enUS,
  "es-ES": esES,
};

/**
 * Resolve a nested key like "app.title" or "landing.features.step1"
 * from a translations object.
 */
function resolve(obj: Record<string, unknown>, path: string): string | undefined {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== "object") {
      return undefined;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === "string" ? current : undefined;
}

/**
 * Interpolate parameters like `{name}` in a translation string.
 */
function interpolate(
  template: string,
  params?: Record<string, string>,
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (_, key) => params[key] ?? `{${key}}`);
}

// ---------------------------------------------------------------------------
// Detect initial locale
// ---------------------------------------------------------------------------

const STORAGE_KEY = "quiz-ai-locale";

function detectLocale(): Locale {
  // 1. Check localStorage for a saved preference
  if (typeof window !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && availableLocales.includes(saved as Locale)) {
        return saved as Locale;
      }
    } catch {
      // localStorage might be unavailable (e.g. private browsing)
    }

    // 2. Detect from navigator.languages / Accept-Language header equivalent
    const browserLangs = navigator.languages ?? [navigator.language];
    for (const lang of browserLangs) {
      // Exact match (e.g. "pt-BR")
      if (availableLocales.includes(lang as Locale)) {
        return lang as Locale;
      }
      // Prefix match (e.g. "pt" → "pt-BR", "en" → "en-US", "es" → "es-ES")
      const prefix = lang.split("-")[0];
      const match = availableLocales.find((l) => l.startsWith(prefix));
      if (match) return match;
    }
  }

  return defaultLocale;
}

// ---------------------------------------------------------------------------
// Client mount detection (avoids setState in useEffect)
// ---------------------------------------------------------------------------

const emptySubscribe = () => () => {};
const getIsClient = () => true;
const getIsServer = () => false;

function useIsMounted(): boolean {
  return useSyncExternalStore(emptySubscribe, getIsClient, getIsServer);
}

// ---------------------------------------------------------------------------
// Translation key type
// ---------------------------------------------------------------------------

/**
 * Recursively gather all dot-separated key paths from the Translations type.
 * e.g. "app.title" | "landing.features.step1" | ...
 */
type Paths<T, Prefix extends string = ""> = T extends string
  ? Prefix
  : T extends object
    ? {
        [K in keyof T & string]: Paths<T[K], Prefix extends "" ? K : `${Prefix}.${K}`>;
      }[keyof T & string]
    : never;

export type TranslationKey = Paths<Translations>;

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: TranslationKey, params?: Record<string, string>) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

// ---------------------------------------------------------------------------
// Provider
// ---------------------------------------------------------------------------

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const mounted = useIsMounted();

  // Use lazy initializer to detect locale on the client during first render.
  // On the server it falls back to defaultLocale, but since we render `null`
  // until mounted, there's no hydration mismatch.
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window !== "undefined") {
      return detectLocale();
    }
    return defaultLocale;
  });

  const setLocale = useCallback((newLocale: Locale) => {
    if (!availableLocales.includes(newLocale)) return;
    setLocaleState(newLocale);
    try {
      localStorage.setItem(STORAGE_KEY, newLocale);
    } catch {
      // Silently fail if localStorage is unavailable
    }
    // Set document direction for potential RTL support
    if (typeof document !== "undefined") {
      document.documentElement.dir = isRTL(newLocale) ? "rtl" : "ltr";
      document.documentElement.lang = newLocale;
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string>): string => {
      const translations = translationMap[locale] ?? translationMap[defaultLocale];
      const template = resolve(translations as unknown as Record<string, unknown>, key);
      if (template === undefined) {
        // Fallback: try default locale, then return the key itself
        const fallback = resolve(
          translationMap[defaultLocale] as unknown as Record<string, unknown>,
          key,
        );
        if (fallback !== undefined) return interpolate(fallback, params);
        console.warn(`[i18n] Missing translation key: ${key}`);
        return key;
      }
      return interpolate(template, params);
    },
    [locale],
  );

  const value = useMemo(
    () => ({ locale, setLocale, t }),
    [locale, setLocale, t],
  );

  // Prevent flash of wrong locale: render nothing until we've detected the
  // correct locale from localStorage / navigator on the client.
  // Always render children - the locale detection happens on mount
  // and the context value updates reactively

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useTranslation() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useTranslation must be used within an <I18nProvider>");
  }
  return ctx;
}

// ---------------------------------------------------------------------------
// Standalone t function (for use outside React components)
// ---------------------------------------------------------------------------

let _currentLocale: Locale = defaultLocale;

export function setLanguage(lang: Locale) {
  if (!availableLocales.includes(lang)) return;
  _currentLocale = lang;
}

export function t(key: TranslationKey, params?: Record<string, string>): string {
  const translations = translationMap[_currentLocale] ?? translationMap[defaultLocale];
  const template = resolve(translations as unknown as Record<string, unknown>, key);
  if (template === undefined) {
    const fallback = resolve(
      translationMap[defaultLocale] as unknown as Record<string, unknown>,
      key,
    );
    if (fallback !== undefined) return interpolate(fallback, params);
    return key;
  }
  return interpolate(template, params);
}
