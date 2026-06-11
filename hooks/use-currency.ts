/**
 * Display-currency hook (6.1)
 *
 * Lets supporters view amounts in UZS (canonical) or an approximate USD,
 * persisted in localStorage like the locale choice. Backed by
 * useSyncExternalStore so every consumer re-renders on toggle and SSR/first
 * paint is stable (server snapshot = default), with no provider needed.
 *
 * `format(amountUZS)` always takes a canonical UZS amount and renders it in the
 * active display currency. USD is shown with a "≈" prefix to signal it is a
 * converted estimate, never the charged amount.
 */

"use client";

import { useSyncExternalStore } from "react";
import { formatCurrency } from "@/utils/format";
import {
  DEFAULT_CURRENCY,
  isDisplayCurrency,
  UZS_PER_USD,
  type DisplayCurrency,
} from "@/constants/currency";

const CURRENCY_STORAGE_KEY = "currency";
const CURRENCY_CHANGE_EVENT = "1fund:currency-change";

function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CURRENCY_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CURRENCY_CHANGE_EVENT, onStoreChange);
  };
}

function getSnapshot(): DisplayCurrency {
  const stored = localStorage.getItem(CURRENCY_STORAGE_KEY);
  return isDisplayCurrency(stored) ? stored : DEFAULT_CURRENCY;
}

function getServerSnapshot(): DisplayCurrency {
  return DEFAULT_CURRENCY;
}

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Renders a canonical UZS amount in the given display currency. */
export function formatInCurrency(
  amountUZS: number,
  currency: DisplayCurrency,
): string {
  if (currency === "USD") {
    return `≈ ${usdFormatter.format(amountUZS / UZS_PER_USD)}`;
  }
  return formatCurrency(amountUZS);
}

export function useCurrency(): {
  currency: DisplayCurrency;
  setCurrency: (currency: DisplayCurrency) => void;
  format: (amountUZS: number) => string;
} {
  const currency = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setCurrency = (next: DisplayCurrency) => {
    localStorage.setItem(CURRENCY_STORAGE_KEY, next);
    window.dispatchEvent(new Event(CURRENCY_CHANGE_EVENT));
  };

  return {
    currency,
    setCurrency,
    format: (amountUZS: number) => formatInCurrency(amountUZS, currency),
  };
}
