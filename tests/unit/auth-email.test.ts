import { afterEach, describe, expect, it, vi } from "vitest";
import {
  authEmailContent,
  CONFIRMED_CALLBACK,
  sendAuthEmail,
  withConfirmationCallback,
} from "@/lib/auth/email";
import { sendOperationalEmail } from "@/services/email-service";

const LINK =
  "https://1fund.uz/api/auth/verify-email?token=abc.def&callbackURL=%2Flogin%3Fconfirmed%3D1";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("auth email content", () => {
  it.each(["verify", "reset"] as const)(
    "%s email has trilingual HTML and text bodies carrying the link",
    (kind) => {
      const { subject, html, text } = authEmailContent(kind, LINK);
      expect(subject).toContain("1Fund");
      // The href is HTML-escaped; the plain-text body carries the raw link.
      expect(html).toContain(`href="${LINK.replace(/&/g, "&amp;")}"`);
      expect(text).toContain(LINK);
      // Uzbek, Russian and English copy in both bodies.
      for (const body of [html, text]) {
        expect(body).toMatch(/[ʻ’]/); // Uzbek apostrophes
        expect(body).toMatch(/[а-яё]/i);
        expect(body).toMatch(/1 hour/);
      }
    },
  );

  it("escapes markup in a hostile link", () => {
    const { html } = authEmailContent(
      "reset",
      'https://1fund.uz/x?a="><script>alert(1)</script>',
    );
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
});

describe("confirmation callback", () => {
  it.each([
    "https://1fund.uz/api/auth/verify-email?token=t&callbackURL=%2F",
    "https://1fund.uz/api/auth/verify-email?token=t",
  ])("sends a default-callback link back to sign-in: %s", (url) => {
    const link = new URL(withConfirmationCallback(url));
    expect(link.searchParams.get("callbackURL")).toBe(CONFIRMED_CALLBACK);
    expect(link.searchParams.get("token")).toBe("t");
  });

  it("keeps an explicit callback", () => {
    const url =
      "https://1fund.uz/api/auth/verify-email?token=t&callbackURL=%2Fsupporter%2Fsettings";
    expect(
      new URL(withConfirmationCallback(url)).searchParams.get("callbackURL"),
    ).toBe("/supporter/settings");
  });
});

describe("sendAuthEmail", () => {
  it("fails closed without configuration", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("EMAIL_FROM", "");
    vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      sendAuthEmail("a@example.test", "verify", LINK),
    ).rejects.toThrow("not configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("posts HTML and text from EMAIL_FROM", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("EMAIL_FROM", "1Fund <no-reply@auth.1fund.uz>");
    const fetchMock = vi.fn(async () => Response.json({ id: "1" }));
    vi.stubGlobal("fetch", fetchMock);
    await sendAuthEmail("a@example.test", "verify", LINK);
    const [, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    const body = JSON.parse(String(init.body));
    expect(body.from).toBe("1Fund <no-reply@auth.1fund.uz>");
    expect(body.to).toBe("a@example.test");
    expect(body.html).toContain("<a href=");
    expect(body.text).toContain(LINK);
  });

  it("logs the provider status without the token link or recipient", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("EMAIL_FROM", "1Fund <no-reply@auth.1fund.uz>");
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response('{"message":"domain"}', { status: 403 })),
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(
      sendAuthEmail("secret@example.test", "reset", LINK),
    ).rejects.toThrow("delivery failed");
    const logged = log.mock.calls.flat().join(" ");
    expect(logged).toContain("403");
    expect(logged).not.toContain("abc.def");
    expect(logged).not.toContain("secret@example.test");
  });
});

describe("operational email sender", () => {
  it("falls back to EMAIL_FROM when RESEND_FROM is unset", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("RESEND_FROM", "");
    vi.stubEnv("EMAIL_FROM", "1Fund <no-reply@auth.1fund.uz>");
    const fetchMock = vi.fn(async () => Response.json({ id: "42" }));
    vi.stubGlobal("fetch", fetchMock);
    const result = await sendOperationalEmail({
      to: "founder@example.test",
      subject: "Approved",
      html: "<p>ok</p>",
    });
    expect(result).toEqual({ sent: true, id: "42" });
    const [, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(JSON.parse(String(init.body)).from).toBe(
      "1Fund <no-reply@auth.1fund.uz>",
    );
  });

  it("still no-ops when no sender is configured", async () => {
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("RESEND_FROM", "");
    vi.stubEnv("EMAIL_FROM", "");
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    const result = await sendOperationalEmail({
      to: "founder@example.test",
      subject: "Approved",
    });
    expect(result.sent).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
