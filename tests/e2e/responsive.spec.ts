import { test, expect } from "@playwright/test";

for (const locale of ["en", "uz", "ru"]) {
  test(`landing sections fit phones, tablets and laptops in ${locale}`, async ({
    page,
  }) => {
    await page.addInitScript(
      (value) => localStorage.setItem("locale", value),
      locale,
    );
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: locale.toUpperCase(), exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    for (const width of [320, 375, 640, 768, 1024, 1366]) {
      await page.setViewportSize({ width, height: 900 });
      const headers = page.locator(".landing-section-heading");
      expect(await headers.count()).toBeGreaterThanOrEqual(4);
      for (const header of await headers.all()) {
        await header.scrollIntoViewIfNeeded();
        const layout = await header.evaluate((el) => {
          const label = el.children[0].getBoundingClientRect();
          const h2 = el.querySelector("h2")!;
          const heading = h2.getBoundingClientRect();
          return {
            label: {
              top: label.top,
              bottom: label.bottom,
              left: label.left,
              right: label.right,
            },
            heading: {
              top: heading.top,
              left: heading.left,
              right: heading.right,
            },
            container: el.getBoundingClientRect(),
            textAlign: getComputedStyle(h2).textAlign,
            overflow: el.scrollWidth - el.clientWidth,
          };
        });
        expect(
          layout.overflow,
          `${locale} section at ${width}px`,
        ).toBeLessThanOrEqual(1);
        if (width >= 640) {
          expect(layout.label.right).toBeLessThan(layout.heading.left);
          expect(Math.abs(layout.label.top - layout.heading.top)).toBeLessThan(
            24,
          );
          // Label hugs the left edge; the heading is right-aligned and ends
          // at the right edge instead of starting mid-row.
          expect(
            Math.abs(layout.label.left - layout.container.left),
          ).toBeLessThanOrEqual(1);
          expect(
            Math.abs(layout.heading.right - layout.container.right),
          ).toBeLessThanOrEqual(1);
          expect(layout.textAlign).toBe("right");
        } else {
          expect(layout.label.bottom).toBeLessThanOrEqual(layout.heading.top);
        }
      }
      await page.locator("footer").scrollIntoViewIfNeeded();
      // Inspect overflowing descendants as well as document width: clipped
      // wrappers must not conceal cut-off text or broken percentage columns.
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        ),
        `${locale} page at ${width}px`,
      ).toBeLessThanOrEqual(1);
      expect(
        await page
          .locator("#about")
          .evaluate((el) => el.scrollWidth - el.clientWidth),
      ).toBeLessThanOrEqual(1);
      if ([320, 768, 1366].includes(width)) {
        const section = headers.filter({
          hasText:
            locale === "en"
              ? "Why Choose Us"
              : locale === "uz"
                ? "Nega"
                : "Почему",
        });
        if (await section.count()) {
          await section.scrollIntoViewIfNeeded();
          await page.screenshot({
            path: `test-results/responsive-${locale}-${width}.png`,
            animations: "disabled",
          });
        }
      }
    }
  });
}

test("password focus uses one border around the field and reveal button", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("locale", "en"));
  await page.goto("/login");
  const password = page.getByLabel("Password*", { exact: true });
  const frame = password.locator("..");
  await password.focus();
  await expect(frame).toHaveCSS("border-color", "rgb(0, 0, 0)");
  await expect(frame).toHaveCSS("box-shadow", "none");
  await expect(password).toHaveCSS("outline-style", "none");
  await password.press("Tab");
  const reveal = page.getByRole("button", {
    name: "Show password",
    exact: true,
  });
  await expect(reveal).toBeFocused();
  await expect(reveal).toHaveCSS("outline-style", "none");
  await expect(frame).toHaveCSS("border-color", "rgb(0, 0, 0)");
  await reveal.press("Enter");
  await expect(
    page.getByRole("button", { name: "Hide password", exact: true }),
  ).toBeVisible();
  await expect(password).toHaveAttribute("type", "text");
});

test("browser policy permits direct Blob PUT uploads", async ({ page }) => {
  // The provider CDN and upload API use different hosts. A successful token
  // request alone missed this regression; exercise CSP in a real browser.
  const endpoint =
    "https://vercel.com/api/blob/?pathname=campaign-images/csp-check.png";
  await page.route(endpoint, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify({ uploaded: true }),
    }),
  );
  await page.goto("/login");
  const request = page.waitForRequest(
    (req) => req.url() === endpoint && req.method() === "PUT",
  );
  const result = await page.evaluate(async (url) => {
    const response = await fetch(url, {
      method: "PUT",
      body: new Uint8Array([1, 2, 3]),
    });
    return response.json();
  }, endpoint);
  await request;
  expect(result).toEqual({ uploaded: true });
});
