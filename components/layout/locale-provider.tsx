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

import { useEffect, useSyncExternalStore } from "react";
import { NextIntlClientProvider } from "next-intl";
import {
  DEFAULT_LOCALE,
  getMessageCatalog,
  isLocale,
  type Locale,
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

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const { locale } = useLocaleSelection();

  // Keep <html lang> in sync for accessibility / screen readers
  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <NextIntlClientProvider
      locale={locale}
      messages={getMessageCatalog(locale)}
      timeZone="Asia/Tashkent"
    >
      {children}
    </NextIntlClientProvider>
  );
}
