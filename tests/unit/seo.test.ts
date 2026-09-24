import { describe, expect, it } from "vitest";
import {
  buildSitemap,
  canonicalHostRedirect,
  searchEngineVerification,
} from "@/utils/seo";

const SITE = "https://1fund.uz";

describe("canonicalHostRedirect", () => {
  const base = {
    host: "1fund-chi.vercel.app",
    pathname: "/campaigns/greenmobility",
    search: "?utm_source=telegram",
    method: "GET",
    vercelEnv: "production",
    adminHost: null,
    siteUrl: SITE,
  };

  it("sends a production *.vercel.app request to the canonical domain, keeping path and query", () => {
    expect(canonicalHostRedirect(base)).toBe(
      "https://1fund.uz/campaigns/greenmobility?utm_source=telegram",
    );
  });

  it("treats HEAD like GET (crawlers use both)", () => {
    expect(canonicalHostRedirect({ ...base, method: "HEAD" })).toBe(
      "https://1fund.uz/campaigns/greenmobility?utm_source=telegram",
    );
  });

  it("matches the host case-insensitively and ignores a port", () => {
    expect(
      canonicalHostRedirect({ ...base, host: "1FUND-CHI.Vercel.App:443" }),
    ).toBe("https://1fund.uz/campaigns/greenmobility?utm_source=telegram");
  });

  it("leaves the canonical host itself alone", () => {
    expect(canonicalHostRedirect({ ...base, host: "1fund.uz" })).toBeNull();
  });

  it("leaves www to the Vercel domain settings (a code redirect would loop against Vercel's apex→www rule)", () => {
    expect(canonicalHostRedirect({ ...base, host: "www.1fund.uz" })).toBeNull();
  });

  it("does nothing outside production (preview deployments, local next start)", () => {
    expect(canonicalHostRedirect({ ...base, vercelEnv: "preview" })).toBeNull();
    expect(canonicalHostRedirect({ ...base, vercelEnv: undefined })).toBeNull();
    expect(
      canonicalHostRedirect({ ...base, host: "localhost:3000" }),
    ).toBeNull();
  });

  it("never redirects API routes (bank callbacks must not be bounced)", () => {
    expect(
      canonicalHostRedirect({ ...base, pathname: "/api/payments/xazna" }),
    ).toBeNull();
  });

  it("never redirects auth pages (their flow cookies live on the original host)", () => {
    expect(
      canonicalHostRedirect({ ...base, pathname: "/auth/confirm" }),
    ).toBeNull();
  });

  it("never redirects non-GET/HEAD requests", () => {
    expect(canonicalHostRedirect({ ...base, method: "POST" })).toBeNull();
  });

  it("never redirects the dedicated admin host", () => {
    expect(
      canonicalHostRedirect({
        ...base,
        host: "1fund-admin.vercel.app",
        adminHost: "1fund-admin.vercel.app",
      }),
    ).toBeNull();
  });
});

describe("searchEngineVerification", () => {
  it("returns undefined when no verification token is configured", () => {
    expect(searchEngineVerification({})).toBeUndefined();
    expect(
      searchEngineVerification({ GOOGLE_SITE_VERIFICATION: "   " }),
    ).toBeUndefined();
  });

  it("maps each configured token to its engine's meta tag", () => {
    expect(
      searchEngineVerification({
        GOOGLE_SITE_VERIFICATION: "g-token",
        YANDEX_VERIFICATION: "y-token",
        BING_SITE_VERIFICATION: "b-token",
      }),
    ).toEqual({
      google: "g-token",
      yandex: "y-token",
      other: { "msvalidate.01": "b-token" },
    });
  });

  it("emits only the engines that are configured, trimmed", () => {
    expect(
      searchEngineVerification({ YANDEX_VERIFICATION: "  y-token \n" }),
    ).toEqual({ yandex: "y-token" });
  });
});

describe("buildSitemap", () => {
  const urls = (entries: ReturnType<typeof buildSitemap>) =>
    entries.map((e) => e.url);

  it("lists public pages and leaves out auth pages", () => {
    const entries = buildSitemap([], SITE);
    expect(urls(entries)).toEqual([
      "https://1fund.uz",
      "https://1fund.uz/campaigns",
      "https://1fund.uz/terms-conditions",
      "https://1fund.uz/privacy-policy",
      "https://1fund.uz/code-of-conduct",
    ]);
    expect(urls(entries).some((u) => /\/(login|register)$/.test(u))).toBe(
      false,
    );
  });

  it("never claims a page changed 'now': no campaigns means no lastModified", () => {
    for (const entry of buildSitemap([], SITE)) {
      expect(entry.lastModified).toBeUndefined();
    }
  });

  it("dates each campaign by its own updated_at", () => {
    const entries = buildSitemap(
      [
        { slug: "greenmobility", updatedAt: "2026-09-01T10:00:00+00:00" },
        { slug: "quantumsecure", updatedAt: "2026-09-20T08:30:00+00:00" },
      ],
      SITE,
    );
    const green = entries.find((e) => e.url.endsWith("/greenmobility"));
    const quantum = entries.find((e) => e.url.endsWith("/quantumsecure"));
    expect(green?.lastModified).toEqual(new Date("2026-09-01T10:00:00Z"));
    expect(quantum?.lastModified).toEqual(new Date("2026-09-20T08:30:00Z"));
  });

  it("dates the landing page and catalogue by the newest campaign change", () => {
    const entries = buildSitemap(
      [
        { slug: "a", updatedAt: "2026-09-01T10:00:00+00:00" },
        { slug: "b", updatedAt: "2026-09-20T08:30:00+00:00" },
      ],
      SITE,
    );
    const newest = new Date("2026-09-20T08:30:00Z");
    expect(entries.find((e) => e.url === SITE)?.lastModified).toEqual(newest);
    expect(
      entries.find((e) => e.url === `${SITE}/campaigns`)?.lastModified,
    ).toEqual(newest);
    expect(
      entries.find((e) => e.url === `${SITE}/privacy-policy`)?.lastModified,
    ).toBeUndefined();
  });
});
