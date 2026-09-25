import { test, expect } from "@playwright/test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

test("paused KYC endpoints return 404 without opening a data or storage connection", async ({
  request,
}) => {
  for (const route of ["/api/kyc", "/api/storage/kyc"]) {
    const response = await request.post(route, { data: { action: "upload" } });
    expect(response.status()).toBe(404);
    expect(response.headers()["cache-control"]).toContain("no-store");
  }
  expect((await request.get("/api/kyc")).status()).toBe(404);
});

/**
 * Phase 4 (server-side route protection) evidence. These specs are
 * dummy-backend-env-safe like tests/e2e/smoke.spec.ts (CI builds against a
 * placeholder project, so no authenticated-session fixtures are available
 * here — that coverage is unit-tested directly in
 * tests/unit/require-role.test.ts, mocking each persona: no session, wrong
 * role, suspended, and correct role).
 *
 * What these specs prove that the unit tests cannot: the redirect for an
 * unauthenticated request to a protected role route happens at the HTTP
 * layer, before any HTML/JS ships — i.e. there is no "flash" of protected
 * content while a client-side check runs. `maxRedirects: 0` disables
 * following, so a server redirect surfaces as a 307 with a Location header
 * instead of silently resolving to the final page.
 */
for (const [route, role] of [
  ["/founder/dashboard", "founder"],
  ["/supporter/dashboard", "supporter"],
  ["/admin/dashboard", "admin"],
] as const) {
  test(`unauthenticated ${role} dashboard request redirects to /login at the HTTP layer (no flash)`, async ({
    request,
  }) => {
    const response = await request.get(route, { maxRedirects: 0 });
    expect([307, 308]).toContain(response.status());
    const location = response.headers()["location"];
    expect(location).toBeTruthy();
    expect(new URL(location!, "http://localhost:3000").pathname).toBe("/login");
  });
}

test("browser bundle contains no service-role secret or admin-client utility", async () => {
  // Application-only server identifiers must not reach client bundles.
  // The official Blob/Better Auth browser SDKs include generic environment
  // lookup names in shared code, so those two names alone are not a leak.
  // Scan configured secret VALUES too; CI supplies harmless build canaries.
  const chunkDir = join(process.cwd(), ".next", "static", "chunks");
  const forbidden = [
    "SUPABASE_SERVICE_ROLE_KEY",
    "createAdminClient",
    "DATA_API_PRIVATE_JWK",
    "KYC_S3_SECRET_ACCESS_KEY",
    "DATABASE_URL",
  ];
  const secrets = [
    "DATA_API_PRIVATE_JWK",
    "BETTER_AUTH_SECRET",
    "BLOB_READ_WRITE_TOKEN",
    "KYC_S3_SECRET_ACCESS_KEY",
    "DATABASE_URL",
  ].flatMap((name) => {
    const value = process.env[name];
    return value && value.length >= 20 ? [{ name, value }] : [];
  });
  const offenders: string[] = [];

  function scan(dir: string) {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry);
      const stat = statSync(full);
      if (stat.isDirectory()) {
        scan(full);
      } else if (entry.endsWith(".js")) {
        const contents = readFileSync(full, "utf8");
        for (const needle of forbidden) {
          if (contents.includes(needle)) {
            offenders.push(`${full} contains "${needle}"`);
          }
        }
        for (const { name, value } of secrets) {
          if (contents.includes(value))
            offenders.push(`${full} contains the value of ${name}`);
        }
      }
    }
  }

  scan(chunkDir);
  expect(offenders).toEqual([]);
});
