import { describe, expect, it } from "vitest";

import { buildXaznaCheckoutUrl } from "@/services/xazna/invoice";
import type { XaznaConfig } from "@/services/xazna/config";

const config: XaznaConfig = {
  merchantId: "3f1c9d0e-1111-4222-8333-444455556666",
  apiUsername: "user",
  apiPassword: "secret-password",
  checkoutUrl: "https://pay.xazna.uz/billing/universal",
  checkoutAmountUnit: "UZS",
  callbackAmountUnit: "TIYIN",
  invoiceTtlMinutes: 60,
  appUrl: "https://1fund.uz",
};

const INVOICE = "INV0123456789abcdef0123456789abcd";

describe("buildXaznaCheckoutUrl", () => {
  it("builds the documented universal URL with exactly the four parameters", () => {
    const url = new URL(
      buildXaznaCheckoutUrl(config, { invoice: INVOICE, amountMinor: 100_000 }),
    );

    expect(url.origin + url.pathname).toBe(
      "https://pay.xazna.uz/billing/universal",
    );
    expect([...url.searchParams.keys()].sort()).toEqual([
      "amount",
      "invoice",
      "merchantId",
      "returnURL",
    ]);
    expect(url.searchParams.get("merchantId")).toBe(config.merchantId);
    expect(url.searchParams.get("invoice")).toBe(INVOICE);
  });

  it("sends the checkout amount in the configured unit (sums by default)", () => {
    const uzs = new URL(
      buildXaznaCheckoutUrl(config, { invoice: INVOICE, amountMinor: 100_000 }),
    );
    expect(uzs.searchParams.get("amount")).toBe("1000");

    const tiyin = new URL(
      buildXaznaCheckoutUrl(
        { ...config, checkoutAmountUnit: "TIYIN" },
        { invoice: INVOICE, amountMinor: 100_000 },
      ),
    );
    expect(tiyin.searchParams.get("amount")).toBe("100000");
  });

  it("always derives returnURL from our own origin", () => {
    const url = new URL(
      buildXaznaCheckoutUrl(config, { invoice: INVOICE, amountMinor: 100_000 }),
    );
    const ret = new URL(url.searchParams.get("returnURL") as string);

    expect(ret.origin).toBe("https://1fund.uz");
    expect(ret.pathname).toBe("/supporter/payments/return");
    expect(ret.searchParams.get("invoice")).toBe(INVOICE);
  });

  it("encodes the returnURL exactly once (no double-encoding, no manual concat)", () => {
    const raw = buildXaznaCheckoutUrl(config, {
      invoice: INVOICE,
      amountMinor: 100_000,
    });
    // A double-encoded return target would contain %253A rather than %3A.
    expect(raw).not.toContain("%253A");
    const parsed = new URL(raw);
    expect(parsed.searchParams.get("returnURL")).toBe(
      `https://1fund.uz/supporter/payments/return?invoice=${INVOICE}`,
    );
  });

  it("never leaks credentials into the URL", () => {
    const raw = buildXaznaCheckoutUrl(config, {
      invoice: INVOICE,
      amountMinor: 100_000,
    });
    expect(raw).not.toContain(config.apiPassword);
    expect(raw).not.toContain(config.apiUsername);
  });

  it("uses the documented HTTPS universal link, not a custom scheme", () => {
    const raw = buildXaznaCheckoutUrl(config, {
      invoice: INVOICE,
      amountMinor: 100_000,
    });
    expect(raw.startsWith("https://")).toBe(true);
    expect(raw).not.toContain("xazna://");
    expect(raw).not.toContain("intent://");
  });

  it("rejects a malformed invoice reference", () => {
    expect(() =>
      buildXaznaCheckoutUrl(config, { invoice: "short", amountMinor: 100_000 }),
    ).toThrow();
    expect(() =>
      buildXaznaCheckoutUrl(config, {
        invoice: "bad invoice/../etc",
        amountMinor: 100_000,
      }),
    ).toThrow();
  });

  it("rejects an invalid amount before any URL is produced", () => {
    expect(() =>
      buildXaznaCheckoutUrl(config, { invoice: INVOICE, amountMinor: 0 }),
    ).toThrow();
    expect(() =>
      buildXaznaCheckoutUrl(config, { invoice: INVOICE, amountMinor: 10.5 }),
    ).toThrow();
  });
});
