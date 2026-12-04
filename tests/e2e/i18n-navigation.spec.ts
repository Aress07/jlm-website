import { test, expect } from "@playwright/test";

/**
 * Locale-aware navigation without NextIntlClientProvider in the browser
 * (src/lib/i18n/navigation.tsx): links keep the current locale, the locale
 * switcher keeps the current page, and client forms render their labels.
 */
test.describe("Locale-aware navigation", () => {
  test("header links keep the current locale", async ({ page, isMobile }) => {
    test.skip(isMobile, "Header links are in the mobile menu on phones");
    await page.goto("/ar");
    const projects = page
      .getByRole("banner")
      .getByRole("link", { name: "المشاريع" });
    await expect(projects).toHaveAttribute("href", "/ar/projects");
    await projects.click();
    // Client-side navigation; slower on a loaded machine (WebKit).
    await expect(page).toHaveURL(/\/ar\/projects$/, { timeout: 15_000 });
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("the locale switcher keeps the current page", async ({ page }) => {
    await page.goto("/fr/projects/iqraa");
    const switcher = page.getByRole("navigation", { name: /langue/i });
    await expect(
      switcher.getByRole("link", { name: "العربية" }),
    ).toHaveAttribute("href", "/ar/projects/iqraa");
    await expect(
      switcher.getByRole("link", { name: "Français" }),
    ).toHaveAttribute("aria-current", "true");
  });

  test("client forms render their labels in each locale", async ({ page }) => {
    await page.goto("/ar/contact");
    // Without a database or email set up, the page shows the contact
    // address instead of a form (src/lib/forms/availability.ts).
    test.skip(
      (await page.locator('input[type="email"]').count()) === 0,
      "Contact form not offered in this environment",
    );
    await expect(page.getByLabel("الاسم")).toBeVisible();
    await expect(page.getByRole("button", { name: "إرسال" })).toBeVisible();
    await page.goto("/fr/contact");
    await expect(page.getByLabel("Nom")).toBeVisible();
    await expect(page.getByRole("button", { name: "Envoyer" })).toBeVisible();
  });

  test("the 404 page renders in the URL's locale", async ({ page }) => {
    const res = await page.goto("/ar/projects/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(
      page.getByRole("link").filter({ hasText: /./ }).first(),
    ).toBeVisible();
  });
});
