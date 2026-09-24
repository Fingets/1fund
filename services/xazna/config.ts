/**
 * Xazna integration configuration — SERVER ONLY.
 *
 * Nothing here may ever reach the browser: it holds the merchant id and the
 * HTTP Basic credentials Xazna uses to call our merchant API. The module
 * throws if it is evaluated in a browser bundle.
 *
 * The integration is deliberately inert until every required value is present,
 * so a half-configured deployment can never send a real customer to a real
 * payment page. `getXaznaConfig()` reports what is missing instead of throwing,
 * which is what the UI gate and the callback route both branch on.
 */

import { isAmountUnit, type AmountUnit } from "./amount";

if (typeof window !== "undefined") {
  throw new Error("services/xazna/config is server-only");
}

/** Documented universal checkout endpoint (bank instruction, page 2). */
const DEFAULT_CHECKOUT_URL = "https://pay.xazna.uz/billing/universal";

/**
 * Unit defaults follow the bank instruction as written:
 *   checkout `amount` -> sums, `get.info`/`pay` `amount` -> tiyin.
 * Both are overridable so a written correction from the bank is an env change,
 * not a code change. See docs/XAZNA-INTEGRATION.md (open question #1).
 */
const DEFAULT_CHECKOUT_UNIT: AmountUnit = "UZS";
const DEFAULT_CALLBACK_UNIT: AmountUnit = "TIYIN";

/** How long a created invoice stays payable. */
const DEFAULT_TTL_MINUTES = 60;

export interface XaznaConfig {
  merchantId: string;
  /** HTTP Basic credentials Xazna presents when calling our merchant API. */
  apiUsername: string;
  apiPassword: string;
  checkoutUrl: string;
  checkoutAmountUnit: AmountUnit;
  callbackAmountUnit: AmountUnit;
  invoiceTtlMinutes: number;
  /** Canonical origin used to build returnURL. Never caller-supplied. */
  appUrl: string;
}

export type XaznaConfigResult =
  | { ok: true; config: XaznaConfig }
  | { ok: false; missing: string[]; invalid: string[] };

function readUnit(
  name: string,
  fallback: AmountUnit,
  invalid: string[],
): AmountUnit {
  const raw = process.env[name];
  if (raw === undefined || raw === "") return fallback;
  if (!isAmountUnit(raw)) {
    invalid.push(`${name} (expected "UZS" or "TIYIN", got "${raw}")`);
    return fallback;
  }
  return raw;
}

function readTtl(invalid: string[]): number {
  const raw = process.env.XAZNA_INVOICE_TTL_MINUTES;
  if (raw === undefined || raw === "") return DEFAULT_TTL_MINUTES;
  const n = Number(raw);
  if (!Number.isInteger(n) || n <= 0 || n > 1440) {
    invalid.push("XAZNA_INVOICE_TTL_MINUTES (expected 1..1440)");
    return DEFAULT_TTL_MINUTES;
  }
  return n;
}

function readUrl(
  name: string,
  value: string | undefined,
  invalid: string[],
): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.hostname !== "localhost") {
      invalid.push(`${name} (must be https)`);
      return null;
    }
    return url.toString().replace(/\/$/, "");
  } catch {
    invalid.push(`${name} (not a valid absolute URL)`);
    return null;
  }
}

/**
 * Resolve the integration config from the environment.
 * Returns `ok:false` (never throws) when the deployment is not provisioned —
 * callers must treat that as "payments unavailable", not as an error to retry.
 */
export function getXaznaConfig(): XaznaConfigResult {
  const missing: string[] = [];
  const invalid: string[] = [];

  const merchantId = process.env.XAZNA_MERCHANT_ID?.trim();
  const apiUsername = process.env.XAZNA_API_USERNAME;
  const apiPassword = process.env.XAZNA_API_PASSWORD;

  if (!merchantId) missing.push("XAZNA_MERCHANT_ID");
  if (!apiUsername) missing.push("XAZNA_API_USERNAME");
  if (!apiPassword) missing.push("XAZNA_API_PASSWORD");

  const checkoutUrl =
    readUrl(
      "XAZNA_CHECKOUT_URL",
      process.env.XAZNA_CHECKOUT_URL || DEFAULT_CHECKOUT_URL,
      invalid,
    ) ?? DEFAULT_CHECKOUT_URL;

  const appUrl = readUrl(
    "NEXT_PUBLIC_APP_URL",
    process.env.NEXT_PUBLIC_APP_URL,
    invalid,
  );
  if (!appUrl) missing.push("NEXT_PUBLIC_APP_URL");

  const checkoutAmountUnit = readUnit(
    "XAZNA_CHECKOUT_AMOUNT_UNIT",
    DEFAULT_CHECKOUT_UNIT,
    invalid,
  );
  const callbackAmountUnit = readUnit(
    "XAZNA_CALLBACK_AMOUNT_UNIT",
    DEFAULT_CALLBACK_UNIT,
    invalid,
  );
  const invoiceTtlMinutes = readTtl(invalid);

  if (missing.length || invalid.length) return { ok: false, missing, invalid };

  return {
    ok: true,
    config: {
      merchantId: merchantId as string,
      apiUsername: apiUsername as string,
      apiPassword: apiPassword as string,
      checkoutUrl,
      checkoutAmountUnit,
      callbackAmountUnit,
      invoiceTtlMinutes,
      appUrl: appUrl as string,
    },
  };
}

/** True when the deployment can actually talk to Xazna. */
export function isXaznaConfigured(): boolean {
  return getXaznaConfig().ok;
}

/**
 * Single source of truth for "may this deployment move real money?".
 * Reuses the existing PAYMENTS_ENABLED switch (constants/features.ts) rather
 * than introducing a second, conflicting flag — the extra condition is only
 * that credentials actually exist.
 */
export function isXaznaPaymentEnabled(): boolean {
  return (
    process.env.NEXT_PUBLIC_PAYMENTS_ENABLED !== "false" && isXaznaConfigured()
  );
}
