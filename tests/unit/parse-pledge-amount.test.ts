import { describe, expect, it } from "vitest";

import { parsePledgeAmount } from "@/app/supporter/projects/[id]/_utils/parse-pledge-amount";

describe("parsePledgeAmount", () => {
  describe("valid inputs", () => {
    it("parses plain digits", () => {
      expect(parsePledgeAmount("400000")).toBe(400000);
    });

    it("parses comma thousand separators", () => {
      expect(parsePledgeAmount("400,000")).toBe(400000);
      expect(parsePledgeAmount("1,000,000")).toBe(1000000);
    });

    it("parses space thousand separators", () => {
      expect(parsePledgeAmount("500 000")).toBe(500000);
    });

    it("parses non-breaking-space (U+00A0) separators", () => {
      expect(parsePledgeAmount("500\u00a0000")).toBe(500000);
    });

    it("parses apostrophe separators", () => {
      expect(parsePledgeAmount("1'000'000")).toBe(1000000);
    });

    it("parses decimal amounts", () => {
      expect(parsePledgeAmount("1500.5")).toBe(1500.5);
    });

    it("trims surrounding whitespace", () => {
      expect(parsePledgeAmount("  250000  ")).toBe(250000);
    });
  });

  describe("invalid inputs return null", () => {
    it.each([
      ["empty string", ""],
      ["whitespace only", "   "],
      ["letters", "abc"],
      ["trailing letters (the parseFloat-truncation trap)", "400,000abc"],
      ["leading letters", "abc400"],
      ["negative sign", "-500"],
      ["plus sign", "+500"],
      ["multiple dots", "1.2.3"],
      ["lone dot", "."],
      ["trailing dot", "500."],
      ["leading dot", ".5"],
      ["scientific notation", "1e6"],
      ["currency suffix", "500 soʻm"],
    ])("%s → null", (_label, input) => {
      expect(parsePledgeAmount(input)).toBeNull();
    });
  });

  describe("zero and negative handling", () => {
    it("rejects zero", () => {
      expect(parsePledgeAmount("0")).toBeNull();
      expect(parsePledgeAmount("000")).toBeNull();
      expect(parsePledgeAmount("0.0")).toBeNull();
    });

    it("rejects negative amounts (sign never survives the strict regex)", () => {
      expect(parsePledgeAmount("-1")).toBeNull();
      expect(parsePledgeAmount("- 1 000")).toBeNull();
    });

    it("accepts sub-1 positive decimals (regex allows 0.x; the >0 guard keeps it)", () => {
      expect(parsePledgeAmount("0.5")).toBe(0.5);
    });
  });
});
