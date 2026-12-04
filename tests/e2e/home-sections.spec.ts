import { test, expect } from "@playwright/test";

/**
 * Home blueprint sections (master plan 7.7) that render from seed content:
 * the active-campaign banner (#2) and the platforms teaser (#8). The news
 * (#7) and partners (#9) sections only render once something is published;
 * admin-content.spec.ts covers them.
 */
for (const locale of ["fr", "ar"] as const) {
  test.describe(`Home sections (${locale})`, () => {
    test("shows the active campaign with progress and a donate link", async ({
      page,
    }) => {
      await page.goto(`/${locale}`);
      const banner = page.locator(
        "section[aria-labelledby='season-banner-title']",
      );
      await expect(banner).toBeVisible();
      await expect(banner.getByRole("progressbar")).toBeVisible();
      await expect(
        banner.getByRole("link", {
          name: locale === "fr" ? "Faire un don" : /./,
        }),
      ).toHaveAttribute("href", new RegExp(`^/${locale}/donate/[a-z0-9-]+$`));
    });

    test("teases the platforms and links to the hub", async ({ page }) => {
      await page.goto(`/${locale}`);
      const teaser = page.locator(
        "section[aria-labelledby='platforms-teaser-title']",
      );
      await expect(teaser.getByRole("listitem").first()).toBeVisible();
      await expect(teaser.getByRole("link").first()).toHaveAttribute(
        "href",
        `/${locale}/platforms`,
      );
    });
  });
}
