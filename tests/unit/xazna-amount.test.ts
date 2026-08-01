import { describe, expect, it } from "vitest";

import {
  AmountError,
  MAX_AMOUNT_MINOR,
  TIYIN_PER_UZS,
  assertValidMinor,
  fromWireAmount,
  isAmountUnit,
  minorToUzs,
  toWireAmount,
  uzsToMinor,
} from "@/services/xazna/amount";

/**
 * The bank's instruction states the checkout amount is in sums while
 * get.info/pay amounts are in tiyin ("100000, // 1000.00 so'm"). A wrong unit
 * is a silent 100x error in real money, so the conversion is pinned here.
 */
describe("xazna amount conversion", () => {
  it("uses 100 tiyin per sum", () => {
    expect(TIYIN_PER_UZS).toBe(100);
  });

  it("matches the bank's worked example: 100000 tiyin === 1000 UZS", () => {
    expect(minorToUzs(100_000)).toBe(1000);
    expect(uzsToMinor(1000)).toBe(100_000);
  });

  it("round-trips whole sums without drift", () => {
    for (const uzs of [1, 7, 1000, 50_000, 7_200_000]) {
      expect(minorToUzs(uzsToMinor(uzs))).toBe(uzs);
    }
  });

  it("rejects fractional sums (the checkout URL is integer-only)", () => {
    expect(() => uzsToMinor(10.5)).toThrow(AmountError);
    expect(() => uzsToMinor(0.01)).toThrow(AmountError);
  });

  it("rejects zero and negative amounts", () => {
    expect(() => uzsToMinor(0)).toThrow(AmountError);
    expect(() => uzsToMinor(-5)).toThrow(AmountError);
    expect(() => assertValidMinor(0)).toThrow(AmountError);
    expect(() => assertValidMinor(-1)).toThrow(AmountError);
  });

  it("rejects non-finite and unsafe values instead of coercing", () => {
    expect(() => assertValidMinor(Number.NaN)).toThrow(AmountError);
    expect(() => assertValidMinor(Number.POSITIVE_INFINITY)).toThrow(
      AmountError,
    );
    expect(() => assertValidMinor(Number.MAX_SAFE_INTEGER + 2)).toThrow(
      AmountError,
    );
  });

  it("caps absurd amounts before they reach the bank", () => {
    expect(() => assertValidMinor(MAX_AMOUNT_MINOR + 1)).toThrow(AmountError);
    expect(() => assertValidMinor(MAX_AMOUNT_MINOR)).not.toThrow();
  });

  it("refuses to silently drop tiyin when converting down", () => {
    // 1000.55 UZS expressed in tiyin cannot be sent on a sums-only leg.
    expect(() => minorToUzs(100_055)).toThrow(AmountError);
  });

  describe("wire encoding per leg", () => {
    it("sends sums on a UZS leg and tiyin on a TIYIN leg", () => {
      expect(toWireAmount(100_000, "UZS")).toBe(1000);
      expect(toWireAmount(100_000, "TIYIN")).toBe(100_000);
    });

    it("parses an inbound amount according to the configured unit", () => {
      expect(fromWireAmount(100_000, "TIYIN")).toBe(100_000);
      expect(fromWireAmount(1000, "UZS")).toBe(100_000);
    });

    it("rejects non-numeric, fractional, or non-positive inbound amounts", () => {
      expect(() => fromWireAmount("100000", "TIYIN")).toThrow(AmountError);
      expect(() => fromWireAmount(null, "TIYIN")).toThrow(AmountError);
      expect(() => fromWireAmount(10.5, "TIYIN")).toThrow(AmountError);
      expect(() => fromWireAmount(0, "TIYIN")).toThrow(AmountError);
      expect(() => fromWireAmount(-100, "TIYIN")).toThrow(AmountError);
    });

    it("treats the two units as genuinely different (guards the 100x bug)", () => {
      expect(fromWireAmount(1000, "UZS")).not.toBe(
        fromWireAmount(1000, "TIYIN"),
      );
    });
  });

  describe("unit validation", () => {
    it("accepts only the two documented units", () => {
      expect(isAmountUnit("UZS")).toBe(true);
      expect(isAmountUnit("TIYIN")).toBe(true);
      expect(isAmountUnit("usd")).toBe(false);
      expect(isAmountUnit(undefined)).toBe(false);
    });
  });
});
