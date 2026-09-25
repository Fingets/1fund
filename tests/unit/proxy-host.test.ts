import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";

vi.mock("@/utils/backend/middleware", () => ({
  updateSession: vi.fn(() => NextResponse.next()),
}));
import { proxy } from "@/proxy";

afterEach(() => vi.unstubAllEnvs());

describe("public and dedicated admin host routing", () => {
  it("keeps registration and campaigns accessible when roles share a preview origin", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://preview.example.test");
    vi.stubEnv("NEXT_PUBLIC_ADMIN_URL", "https://preview.example.test");
    for (const path of ["/register", "/campaigns", "/admin/dashboard"]) {
      const response = await proxy(
        new NextRequest(`https://preview.example.test${path}`),
      );
      expect(response.headers.get("location")).toBeNull();
      expect(response.headers.get("x-middleware-rewrite")).toBeNull();
      expect(response.headers.get("x-middleware-next")).toBe("1");
    }
  });
  it("retains isolation when a distinct admin host is configured", async () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://www.example.test");
    vi.stubEnv("NEXT_PUBLIC_ADMIN_URL", "https://admin.example.test");
    const hidden = await proxy(
      new NextRequest("https://www.example.test/admin/dashboard"),
    );
    expect(hidden.headers.get("x-middleware-rewrite")).toBe(
      "https://www.example.test/_admin-host-404",
    );
    const redirect = await proxy(
      new NextRequest("https://admin.example.test/register"),
    );
    expect(redirect.headers.get("location")).toBe(
      "https://admin.example.test/admin/dashboard",
    );
    const robots = await proxy(
      new NextRequest("https://admin.example.test/robots.txt"),
    );
    expect(await robots.text()).toBe("User-agent: *\nDisallow: /\n");
    for (const path of ["/api/kyc", "/api/storage/kyc"]) {
      const response = await proxy(
        new NextRequest(`https://admin.example.test${path}`),
      );
      expect(response.headers.get("location")).toBeNull();
      expect(response.headers.get("x-middleware-next")).toBe("1");
    }
  });
});
