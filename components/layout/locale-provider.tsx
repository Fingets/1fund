/**
 * Locale Provider
 *
 * Client-side locale state for the whole app, mirroring how auth works in
 * this MVP: the choice persists in localStorage (no server/cookie involved),
 * pages stay statically rendered, and the catalog swaps in place on toggle.
 * localStorage is treated as an external store (useSyncExternalStore), so
 * server/static HTML renders the default locale and the stored choice is
 * applied on hydration without a mismatch; changes sync across tabs.
 */

"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { NextIntlClientProvider } from "next-intl";
import {
  DEFAULT_LOCALE,
  getMessageCatalog,
  isLocale,
  type Locale,
  type Messages,
} from "@/messages";

const LOCALE_STORAGE_KEY = "locale";
const LOCALE_CHANGE_EVENT = "1fund:locale-change";

function subscribe(onStoreChange: () => void): () => void {
  // "storage" fires for other tabs; the custom event covers this tab
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(LOCALE_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(LOCALE_CHANGE_EVENT, onStoreChange);
  };
}

function getSnapshot(): Locale {
  const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
  return isLocale(stored) ? stored : DEFAULT_LOCALE;
}

function getServerSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

function setStoredLocale(next: Locale): void {
  localStorage.setItem(LOCALE_STORAGE_KEY, next);
  window.dispatchEvent(new Event(LOCALE_CHANGE_EVENT));
}

/** Current locale + setter for the language toggle */
export function useLocaleSelection(): {
  locale: Locale;
  setLocale: (locale: Locale) => void;
} {
  const locale = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  return { locale, setLocale: setStoredLocale };
}

// The RU catalog is code-split (messages/ru-catalog.ts) so the default
// bundle ships only EN + UZ. Cached at module level: one fetch per session.
let ruCatalogCache: Messages | null = null;

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const { locale } = useLocaleSelection();
  const [ruCatalog, setRuCatalog] = useState<Messages | null>(ruCatalogCache);

  // Keep <html lang> in sync for accessibility / screen readers
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  useEffect(() => {
    if (locale !== "ru" || ruCatalog) return;
    let cancelled = false;
    void import("@/messages/ru-catalog").then((mod) => {
      ruCatalogCache = mod.ruCatalog;
      if (!cancelled) setRuCatalog(mod.ruCatalog);
    });
    return () => {
      cancelled = true;
    };
  }, [locale, ruCatalog]);

  // While the RU chunk loads (one short fetch, once), render the default-
  // locale catalog — the same accepted brief-flash tradeoff the stored-locale
  // hydration already makes.
  const messages =
    locale === "ru"
      ? (ruCatalog ?? getMessageCatalog(DEFAULT_LOCALE))
      : getMessageCatalog(locale);

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={messages}
      timeZone="Asia/Tashkent"
    >
      {children}
    </NextIntlClientProvider>
  );
}
