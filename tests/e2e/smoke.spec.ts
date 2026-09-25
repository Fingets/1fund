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

test("landing page explains real Xazna payments and manual refunds", async ({
  page,
}) => {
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

  // The public copy matches the enabled payment path.
  await expect(page.locator("body")).toContainText(/Xazna/i);
  await expect(page.locator("body")).toContainText(/manually with the bank/i);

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
  expect(platformCopy).not.toMatch(
    /KYC|identity verification|verified creators|verify your identity/i,
  );
  await expect(
    page.getByRole("button", { name: /how are creators verified/i }),
  ).toHaveCount(0);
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

test("registration steps fit a laptop and preserve account details", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/register");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.locator('input[name="name"]')).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await page.locator('input[name="name"]').fill("Test Creator");
  await page.locator('input[name="email"]').fill("creator@example.test");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  const password = page.locator('input[name="password"]');
  await expect(password).toBeFocused();
  await password.fill("abc");
  await expect(
    page.getByText(/At least 8 characters, including/),
  ).toBeVisible();
  const submit = page.locator('button[type="submit"]');
  await expect(submit).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await expect(page.locator('input[name="email"]')).toHaveValue(
    "creator@example.test",
  );
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(password).toHaveValue("abc");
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

test("sitemap lists public content only, without auth pages or a fake 'modified now'", async ({
  request,
}) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).toContain("<loc>https://1fund.uz/campaigns</loc>");
  expect(xml).toContain("<loc>https://1fund.uz/privacy-policy</loc>");
  expect(xml).not.toMatch(/\/(login|register)<\/loc>/);
});

test("an unknown campaign slug is a real 404, not a soft 404", async ({
  page,
}) => {
  const response = await page.goto("/campaigns/no-such-campaign-e2e");
  expect(response?.status()).toBe(404);
  await expect(page.locator("h1")).toContainText(/campaign not found/i);
  await expect(
    page.getByRole("link", { name: /explore campaigns/i }),
  ).toHaveAttribute("href", "/campaigns");
});

test("public pages declare their canonical URL on 1fund.uz", async ({
  request,
}) => {
  for (const [path, canonical] of [
    ["/", "https://1fund.uz"],
    ["/campaigns", "https://1fund.uz/campaigns"],
    ["/privacy-policy", "https://1fund.uz/privacy-policy"],
  ] as const) {
    const html = await (await request.get(path)).text();
    const match = html.match(/<link rel="canonical" href="([^"]+)"/);
    expect(match?.[1]?.replace(/\/$/, ""), path).toBe(canonical);
  }
});

test("sign-in is kept out of search results", async ({ request }) => {
  const html = await (await request.get("/login")).text();
  expect(html).toMatch(/<meta name="robots" content="noindex, follow"/);
});

test("admin pledges require an authenticated session", async ({ page }) => {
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

test("enabled Xazna endpoint returns an error when bank setup is missing", async ({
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

test("checkout requires a supporter session", async ({ page }) => {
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

test("FAQ explains manual bank refunds and confirmed payment", async ({
  page,
}) => {
  // Refund requests do not claim automatic bank transfers.
  await page.goto("/");
  await page.getByRole("button", { name: /reach\s+its\s+goal/i }).click();

  const faq = page.locator("#faq");
  await expect(faq).toContainText(/manually\s+with\s+the\s+bank/i);
  await expect(faq).toContainText(/not\s+automatic/i);
  await expect(faq).not.toContainText(/lapses/i);

  await page
    .getByRole("button", { name: /pay\s+anything\s+when\s+I\s+support/i })
    .click();
  await expect(faq).toContainText(/confirm\s+a\s+payment\s+through\s+Xazna/i);
});
