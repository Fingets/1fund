import { describe, expect, it } from "vitest";

import {
  PASSWORD_MIN_LENGTH,
  PASSWORD_POLICY_ERROR_KEYS,
  PASSWORD_POLICY_REQUIREMENT_KEYS,
  PASSWORD_REQUIREMENTS,
  validatePassword,
} from "@/utils/password";

describe("validatePassword", () => {
  it("accepts a password meeting every rule (exactly at the length boundary)", () => {
    const result = validatePassword("Abcdef12"); // 8 chars, upper, lower, digit
    expect(result.valid).toBe(true);
    expect(result.failed).toEqual([]);
    expect(result.checks).toEqual({
      minLength: true,
      uppercase: true,
      lowercase: true,
      digit: true,
    });
  });

  it("rejects 7 characters even when all character classes are present", () => {
    const result = validatePassword("Abcde12"); // 7 chars
    expect(result.valid).toBe(false);
    expect(result.failed).toEqual(["minLength"]);
    expect(result.checks.minLength).toBe(false);
    expect(result.checks.uppercase).toBe(true);
    expect(result.checks.lowercase).toBe(true);
    expect(result.checks.digit).toBe(true);
  });

  it("rejects a password with no uppercase letter", () => {
    const result = validatePassword("abcdefg1");
    expect(result.valid).toBe(false);
    expect(result.failed).toEqual(["uppercase"]);
    expect(result.checks.uppercase).toBe(false);
  });

  it("rejects a password with no lowercase letter", () => {
    const result = validatePassword("ABCDEFG1");
    expect(result.valid).toBe(false);
    expect(result.failed).toEqual(["lowercase"]);
    expect(result.checks.lowercase).toBe(false);
  });

  it("rejects a password with no digit", () => {
    const result = validatePassword("Abcdefgh");
    expect(result.valid).toBe(false);
    expect(result.failed).toEqual(["digit"]);
    expect(result.checks.digit).toBe(false);
  });

  it("fails every rule for the empty string, in display order", () => {
    const result = validatePassword("");
    expect(result.valid).toBe(false);
    expect(result.failed).toEqual([
      "minLength",
      "uppercase",
      "lowercase",
      "digit",
    ]);
    expect(result.checks).toEqual({
      minLength: false,
      uppercase: false,
      lowercase: false,
      digit: false,
    });
  });

  it("lists multiple failures in PASSWORD_REQUIREMENTS display order", () => {
    // Missing uppercase AND digit — order must follow the display list,
    // not e.g. alphabetical or insertion order of the checks object.
    const result = validatePassword("abcdefgh");
    expect(result.failed).toEqual(["uppercase", "digit"]);
  });

  it("returns the documented structured shape", () => {
    const result = validatePassword("whatever");
    expect(Object.keys(result).sort()).toEqual(["checks", "failed", "valid"]);
    expect(typeof result.valid).toBe("boolean");
    expect(Array.isArray(result.failed)).toBe(true);
    for (const req of PASSWORD_REQUIREMENTS) {
      expect(typeof result.checks[req]).toBe("boolean");
    }
  });

  it("does not accept non-ASCII letters/digits for the character-class rules", () => {
    // Cyrillic upper/lower and Arabic-Indic digit: /[A-Z]/, /[a-z]/ are
    // ASCII-only; /\d/ without the u-flag Unicode sets matches ASCII 0-9 only.
    const result = validatePassword("Ббвгдежз٠");
    expect(result.checks.uppercase).toBe(false);
    expect(result.checks.lowercase).toBe(false);
    expect(result.checks.digit).toBe(false);
    expect(result.checks.minLength).toBe(true); // 9 code units
  });
});

describe("password policy constants", () => {
  it("PASSWORD_MIN_LENGTH is 8", () => {
    expect(PASSWORD_MIN_LENGTH).toBe(8);
  });

  it("every requirement has an error key and a requirement key", () => {
    for (const req of PASSWORD_REQUIREMENTS) {
      expect(PASSWORD_POLICY_ERROR_KEYS[req]).toBe(`errors.${req}`);
      expect(PASSWORD_POLICY_REQUIREMENT_KEYS[req]).toBe(`requirements.${req}`);
    }
  });
});
