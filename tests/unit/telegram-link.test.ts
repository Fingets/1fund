/**
 * Telegram invite-link validation (utils/telegram-link.ts).
 *
 * This mirrors the database's `is_valid_telegram_invite()` check, so the cases
 * that matter are the ones an attacker would try: a lookalike host, the host
 * appearing in a path segment, and a non-https scheme.
 */

import { describe, expect, it } from "vitest";
import {
  isValidTelegramInvite,
  normalizeTelegramInvite,
  TELEGRAM_INVITE_MAX_LENGTH,
} from "@/utils/telegram-link";

describe("isValidTelegramInvite", () => {
  it("accepts the real invite-link shapes Telegram issues", () => {
    for (const link of [
      "https://t.me/+AaBbCcDdEeFf01",
      "https://t.me/joinchat/AAAAAEHbHc0",
      "https://t.me/onefund_channel",
      "https://telegram.me/+AaBbCcDdEeFf01",
    ]) {
      expect(isValidTelegramInvite(link), link).toBe(true);
    }
  });

  it("rejects lookalike hosts and host-in-path spoofs", () => {
    for (const link of [
      "https://t.me.evil.com/+lookalike",
      "https://evil.com/t.me/+path",
      "https://nott.me/+prefixed",
      "https://evil.com/?next=https://t.me/+query",
      "https://t.me.co/+suffixed",
    ]) {
      expect(isValidTelegramInvite(link), link).toBe(false);
    }
  });

  it("rejects non-https schemes", () => {
    for (const link of [
      "http://t.me/+plainHttp",
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "//t.me/+schemeless",
      "t.me/+bare",
    ]) {
      expect(isValidTelegramInvite(link), link).toBe(false);
    }
  });

  it("rejects an empty path, empty input, and an over-long link", () => {
    expect(isValidTelegramInvite("https://t.me/")).toBe(false);
    expect(isValidTelegramInvite("")).toBe(false);
    expect(isValidTelegramInvite(null)).toBe(false);
    expect(isValidTelegramInvite(undefined)).toBe(false);
    expect(
      isValidTelegramInvite(
        `https://t.me/${"a".repeat(TELEGRAM_INVITE_MAX_LENGTH)}`,
      ),
    ).toBe(false);
  });
});

describe("normalizeTelegramInvite", () => {
  it("upgrades a bare host or http link to https", () => {
    expect(normalizeTelegramInvite("t.me/+AaBbCc")).toBe(
      "https://t.me/+AaBbCc",
    );
    expect(normalizeTelegramInvite("http://t.me/+AaBbCc")).toBe(
      "https://t.me/+AaBbCc",
    );
  });

  it("trims surrounding whitespace and a trailing slash", () => {
    expect(normalizeTelegramInvite("  https://t.me/+AaBbCc/  ")).toBe(
      "https://t.me/+AaBbCc",
    );
  });

  it("does not rescue an invalid link by prefixing https", () => {
    // The bare-host branch must not turn a hostile string into a valid one.
    expect(normalizeTelegramInvite("evil.com/t.me/+path")).toBeNull();
    expect(normalizeTelegramInvite("t.me.evil.com/+lookalike")).toBeNull();
    expect(normalizeTelegramInvite("javascript:alert(1)")).toBeNull();
    expect(normalizeTelegramInvite("")).toBeNull();
    expect(normalizeTelegramInvite(null)).toBeNull();
  });
});
