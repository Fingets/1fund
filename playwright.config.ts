import { defineConfig, devices } from "@playwright/test";

/**
 * Playwright smoke-test config.
 *
 * Runs against the production build (`npm run start` serves the existing
 * `.next` output) — `npm run build` must have been run first. Locally the
 * server picks up `.env.local` (live Supabase); on CI dummy public Supabase
 * env is enough because the smoke specs never assert on DB-backed content.
 *
 * PW_PORT overrides the port (default 3000). `reuseExistingServer` means a
 * FOREIGN server already bound to the port gets tested instead of this app —
 * observed live when another session's dev server on 3000 failed 15/16 specs.
 * When port 3000 is taken, run: PW_PORT=3210 npm run test:e2e
 */
const port = process.env.PW_PORT ?? "3000";
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "tests/e2e",
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL,
    channel: process.env.PW_BROWSER_CHANNEL,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npm run start -- -p ${port}`,
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
