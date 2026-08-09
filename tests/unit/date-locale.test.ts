import { describe, expect, it } from "vitest";
import {
  formatDateShort,
  formatDateLong,
  formatMonthYear,
  formatMonthYearShort,
  formatMonthShort,
} from "@/utils/date-locale";

// A fixed instant well inside the day in every relevant timezone.
const AUG = "2026-08-08T12:00:00Z";
const OCT = "2026-10-01T12:00:00Z";

describe("date-locale", () => {
  it("renders Uzbek dates from the hand-rolled tables (browser ICU for `uz` is unreliable)", () => {
    expect(formatDateShort(AUG, "uz")).toBe("8-avg, 2026");
    expect(formatDateLong(AUG, "uz")).toBe("8-avgust, 2026");
    expect(formatMonthYear(OCT, "uz")).toBe("Oktabr 2026");
    expect(formatMonthYearShort(OCT, "uz")).toBe("okt 2026");
    expect(formatMonthShort(AUG, "uz")).toBe("avg");
  });

  it("never emits the CLDR-root fallback pattern for any locale", () => {
    for (const locale of ["uz", "ru", "en"] as const) {
      expect(formatDateShort(AUG, locale)).not.toMatch(/M\d{2}/);
    }
  });

  it("renders Russian via Intl with Cyrillic month names", () => {
    expect(formatDateShort(AUG, "ru")).toMatch(/авг/);
    expect(formatDateShort(AUG, "ru")).toContain("2026");
    expect(formatMonthYear(OCT, "ru")).toMatch(/^О/); // capitalized standalone
  });

  it("renders English via Intl", () => {
    expect(formatDateShort(AUG, "en")).toBe("Aug 8, 2026");
    expect(formatMonthYear(OCT, "en")).toBe("October 2026");
    expect(formatMonthShort(AUG, "en")).toBe("Aug");
  });

  it("returns empty string for missing or invalid input", () => {
    expect(formatDateShort(null, "uz")).toBe("");
    expect(formatDateShort(undefined, "ru")).toBe("");
    expect(formatDateShort("not-a-date", "en")).toBe("");
  });

  it("accepts Date instances", () => {
    expect(formatMonthShort(new Date(AUG), "uz")).toBe("avg");
  });
});
