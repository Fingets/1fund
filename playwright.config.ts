import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright smoke-test config.
 *
 * Runs against the production build (`npm run start` serves the existing
 * `.next` output) — `npm run build` must have been run first. Locally the
 * server picks up `.env.local` (live Supabase); on CI dummy public Supabase
 * env is enough because the smoke specs never assert on DB-backed content.
 */
export default defineConfig({
  testDir: "tests/e2e",
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3000",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
