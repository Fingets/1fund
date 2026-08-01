import { describe, expect, it } from "vitest";

import {
  daysLeftUntil,
  formatCurrency,
  formatDate,
  formatDelivery,
  formatNumber,
  formatPercentage,
} from "@/utils/format";

// formatCurrency groups with NBSP (U+00A0) and uses "soʻm" (ʻ = U+02BB) —
// byte-identical on server and client, so assert the exact code points.
const NBSP = "\u00a0";
const SOM = "so\u02bbm";

describe("formatCurrency", () => {
  it("groups thousands with non-breaking spaces and appends soʻm", () => {
    expect(formatCurrency(7200000)).toBe(`7${NBSP}200${NBSP}000${NBSP}${SOM}`);
  });

  it("leaves numbers under 1000 ungrouped", () => {
    expect(formatCurrency(0)).toBe(`0${NBSP}${SOM}`);
    expect(formatCurrency(999)).toBe(`999${NBSP}${SOM}`);
  });

  it("groups at exactly 1000", () => {
    expect(formatCurrency(1000)).toBe(`1${NBSP}000${NBSP}${SOM}`);
  });

  it("rounds fractional amounts (UZS has no fractional unit)", () => {
    expect(formatCurrency(1234.6)).toBe(`1${NBSP}235${NBSP}${SOM}`);
    expect(formatCurrency(1234.4)).toBe(`1${NBSP}234${NBSP}${SOM}`);
  });
});

describe("formatNumber", () => {
  it("formats with en-US thousand separators", () => {
    expect(formatNumber(1000000)).toBe("1,000,000");
    expect(formatNumber(999)).toBe("999");
  });
});

describe("formatPercentage", () => {
  it("defaults to 0 decimals", () => {
    expect(formatPercentage(75)).toBe("75%");
    expect(formatPercentage(33.6)).toBe("34%");
  });

  it("respects the decimals argument", () => {
    expect(formatPercentage(33.333, 1)).toBe("33.3%");
    expect(formatPercentage(50, 2)).toBe("50.00%");
  });
});

describe("formatDelivery", () => {
  it("renders an ISO date as an en-US month + year", () => {
    expect(formatDelivery("2026-10-01")).toBe("October 2026");
  });

  it("returns the raw string when unparseable", () => {
    expect(formatDelivery("TBD")).toBe("TBD");
    expect(formatDelivery("")).toBe("");
  });
});

describe("formatDate", () => {
  it("renders D Month YYYY from UTC parts", () => {
    expect(formatDate("2026-06-05T12:00:00Z")).toBe("5 June 2026");
  });

  it("uses UTC, not local time (date-only ISO strings are UTC midnight)", () => {
    // 23:59 UTC on Dec 31 must stay Dec 31 regardless of the runner's TZ.
    expect(formatDate("2025-12-31T23:59:00Z")).toBe("31 December 2025");
  });

  it("returns the raw string when unparseable", () => {
    expect(formatDate("not-a-date")).toBe("not-a-date");
  });
});

describe("daysLeftUntil", () => {
  const now = Date.UTC(2026, 6, 7, 12, 0, 0); // fixed reference point

  it("returns 0 for an undefined deadline", () => {
    expect(daysLeftUntil(undefined, now)).toBe(0);
  });

  it("returns 0 when the deadline has passed (clamped, never negative)", () => {
    expect(daysLeftUntil("2026-07-01T00:00:00Z", now)).toBe(0);
  });

  it("returns 0 when the deadline is exactly now", () => {
    expect(daysLeftUntil(new Date(now).toISOString(), now)).toBe(0);
  });

  it("rounds partial days up", () => {
    const in36Hours = new Date(now + 36 * 60 * 60 * 1000).toISOString();
    expect(daysLeftUntil(in36Hours, now)).toBe(2);

    const in1Ms = new Date(now + 1).toISOString();
    expect(daysLeftUntil(in1Ms, now)).toBe(1);
  });

  it("returns whole days for exact multiples", () => {
    const in3Days = new Date(now + 3 * 24 * 60 * 60 * 1000).toISOString();
    expect(daysLeftUntil(in3Days, now)).toBe(3);
  });
});
