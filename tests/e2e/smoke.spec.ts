import { test, expect } from "@playwright/test";

/**
 * Production-build smoke tests for the core PUBLIC story of the no-payment
 * launch. Every assertion here must hold BOTH against a seeded local DB AND
 * against an empty / dummy-Supabase-env DB (CI) — so nothing asserts on
 * campaign names or other DB-backed content.
 *
 * Locale determinism: the default locale is UZ and the static HTML renders
 * Uzbek; the stored choice (localStorage key "locale", read by
 * components/layout/locale-provider.tsx via useSyncExternalStore) applies on
 * hydration. Each test pre-seeds `locale=en` via addInitScript so the
 * English catalog swaps in deterministically and copy assertions are in EN.
 */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.setItem("locale", "en");
  });
});

test("landing page tells the reserve-interest story", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle(/1fund/i);

  // Hero heading — AnimatedText splits words into spans joined by &nbsp;,
  // so match with \s+ (which covers U+00A0) instead of literal spaces.
  await expect(page.locator("h1").first()).toContainText(
    /back\s+local\s+ideas/i,
  );

  // Browse-campaigns CTA (hero <a href="#campaigns">).
  await expect(
    page.getByRole("link", { name: /browse campaigns/i }).first(),
  ).toBeVisible();

  // Reserve-interest copy must be present ("free, with no payment taken").
  await expect(page.locator("body")).toContainText(/no payment/i);

  // No payment rails may be promised in the page's own copy: the partners
  // marquee (Payme/Uzcard/Humo) is deliberately removed from the landing
  // composition for the no-payment launch. DB-backed testimonial quotes are
  // user content, not platform copy — the seeded demo DB contains one that
  // mentions Payme — so the scan excludes the testimonial marquee rows
  // (.animate-scroll-right/.animate-scroll-left) and <script> tags (the RSC
  // flight payload duplicates that DB data).
  const platformCopy = await page.evaluate(() => {
    const clone = document.body.cloneNode(true) as HTMLElement;
    clone
      .querySelectorAll(
        "script, style, .animate-scroll-right, .animate-scroll-left",
      )
      .forEach((el) => el.remove());
    return clone.textContent ?? "";
  });
  expect(platformCopy).not.toContain("Payme");
  expect(platformCopy).not.toContain("Uzcard");
});

test("security headers are set on the document response", async ({
  request,
}) => {
  const response = await request.get("/");
  expect(response.status()).toBe(200);
  const headers = response.headers();
  expect(headers["content-security-policy"]).toBeTruthy();
  expect(headers["strict-transport-security"]).toBeTruthy();
});

test("login page renders the credential form", async ({ page }) => {
  const response = await page.goto("/login");
  expect(response?.status()).toBe(200);

  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('input[type="password"]')).toBeVisible();
  await expect(page.locator('form button[type="submit"]')).toBeVisible();
  await expect(page.locator('a[href="/forgot-password"]')).toBeVisible();
});

test("register page shows the password-requirements checklist", async ({
  page,
}) => {
  const response = await page.goto("/register");
  expect(response?.status()).toBe(200);

  // The checklist (components/ui/password-strength.tsx) renders only once
  // the first password field is non-empty.
  const passwordField = page.locator('input[type="password"]').first();
  await passwordField.fill("abc");

  await expect(page.getByText("8+ characters")).toBeVisible();
  await expect(page.getByText("Uppercase")).toBeVisible();
  await expect(page.getByText("Lowercase")).toBeVisible();
  await expect(page.getByText("Number", { exact: true })).toBeVisible();
});

test("forgot-password page renders an email form", async ({ page }) => {
  const response = await page.goto("/forgot-password");
  expect(response?.status()).toBe(200);

  await expect(page.locator('input[type="email"]')).toBeVisible();
  await expect(page.locator('form button[type="submit"]')).toBeVisible();
});

test("privacy policy responds 200", async ({ page }) => {
  const response = await page.goto("/privacy-policy");
  expect(response?.status()).toBe(200);
});

test("sitemap.xml responds with XML", async ({ request }) => {
  const response = await request.get("/sitemap.xml");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"] ?? "").toMatch(/xml/i);
});

test("admin pledges surface is unreachable while payments are off", async ({
  page,
}) => {
  // NOT PAY-001 EVIDENCE. Two layers hide this legacy money surface: proxy.ts
  // redirects any unauthenticated /admin/* request to /login, and the page
  // itself calls notFound() while PAYMENTS_ENABLED is false. A fresh
  // (unauthenticated) context only ever reaches the first layer, so this spec
  // passes identically with the payments flag ON — it proves the auth gate,
  // not the payments gate. Isolating the notFound() branch needs an
  // authenticated admin session; that belongs with the DB fixtures in
  // PR 1D / Phase 7. Kept because the redirect itself is worth asserting.
  const response = await page.goto("/admin/pledges");
  expect(response?.status()).toBe(200); // final response after the redirect
  expect(new URL(page.url()).pathname).toBe("/login");
  await expect(page.locator('input[type="email"]')).toBeVisible();
});

test("xazna merchant API refuses to act while payments are off", async ({
  request,
}) => {
  // PAY-007 evidence (the "unconfigured endpoint fails safely" half). The
  // bank-facing endpoint must never process a callback in a deployment that
  // has payments disabled (or no Xazna credentials): it answers with the
  // documented "merchant temporarily unavailable" code (-3) and touches no
  // payment state. Unauthenticated on purpose — the gate is checked before
  // credentials, so no valid Basic header is needed to observe it.
  //
  // This is the only spec here that isolates a payment gate, because the
  // route short-circuits before auth. With XAZNA_* credentials absent (CI) it
  // exercises the `!cfg.ok` branch; the `!PAYMENTS_ON()` branch is the same
  // early return.
  const response = await request.post("/api/payments/xazna", {
    data: {
      jsonrpc: "2.0",
      method: "pay",
      id: "smoke-1",
      params: {
        invoice: "INV00000000000000000000000000smoke",
        amount: 100000,
        xaznaTransactionId: "00000000-0000-4000-8000-000000000000",
      },
    },
  });

  expect(response.status()).toBe(503);
  const body = await response.json();
  expect(body.error?.code).toBe(-3);
  expect(body.result).toBeNull();
});

test("xazna checkout route is not reachable while payments are off", async ({
  page,
}) => {
  // NOT PAY-001 EVIDENCE — same limitation as the /admin/pledges spec above.
  // The review page redirects back to the campaign when PAYMENTS_ENABLED is
  // false, but proxy.ts gates /supporter/* first, so an unauthenticated request
  // lands on /login with the flag either way. Distinguishing the two needs a
  // supporter session (PR 1D / Phase 7).
  const response = await page.goto(
    "/supporter/projects/any-campaign/checkout?amount=1000",
  );
  expect(response?.status()).toBe(200);
  expect(new URL(page.url()).pathname).not.toContain("/checkout");
});

test("supporter reservation history is unreachable without a session", async ({
  page,
}) => {
  // proxy.ts gates /supporter/* — an unauthenticated visitor to the
  // reservation-history page (where cancelled/active reservations would be
  // listed) must land on /login, never see any supporter's data.
  const response = await page.goto("/supporter/history");
  expect(response?.status()).toBe(200); // final response after the redirect
  expect(new URL(page.url()).pathname).toBe("/login");
  await expect(page.locator('input[type="email"]')).toBeVisible();
});

test("FAQ states no payment is collected and describes a missed goal accurately", async ({
  page,
}) => {
  // PAY-005 evidence: the FAQ answer must not claim reservations "lapse"
  // automatically — no expiry/settlement job exists yet (0036), so that
  // claim would be false. It must also keep stating plainly that reserving
  // is free and nothing is ever charged without confirmation.
  await page.goto("/");
  await page.getByRole("button", { name: /reach\s+its\s+goal/i }).click();

  const faq = page.locator("#faq");
  await expect(faq).toContainText(/never\s+charged/i);
  await expect(faq).not.toContainText(/lapses/i);

  await page
    .getByRole("button", { name: /pay\s+anything\s+when\s+I\s+support/i })
    .click();
  await expect(faq).toContainText(/no\s+money\s+is\s+collected/i);
});
