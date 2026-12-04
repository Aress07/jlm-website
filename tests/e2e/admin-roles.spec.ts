import { test, expect } from "@playwright/test";
import { authHost, signIn } from "./helpers/admin-auth";

/**
 * Admin role boundaries (master plan Section 5.1, T3.6 AC "an editor cannot
 * open admin-only pages").
 *
 * Opt-in: needs `pnpm emulators` (Auth emulator, project demo-jlm) and the app
 * running against it. Set E2E_AUTH_EMULATOR_HOST (e.g. 127.0.0.1:9099);
 * otherwise this is skipped. Users are created in the emulator
 * (tests/e2e/helpers/admin-auth.ts).
 */
const adminOnly = [
  "/admin/settings",
  "/admin/pledges",
  "/admin/campaigns",
  "/admin/campaigns/new",
  "/admin/partners",
  "/admin/partners/new",
  "/admin/users",
  "/admin/payments",
];
const editorPages = [
  "/admin/posts",
  "/admin/projects",
  "/admin/platforms",
  "/admin/stats",
  "/admin/flagship-actions",
];

test.describe("Admin roles", () => {
  // Each test opens up to 12 admin pages in a row.
  test.describe.configure({ timeout: 90_000 });
  test.skip(!authHost, "Set E2E_AUTH_EMULATOR_HOST to run");

  test("an editor gets the 403 screen on admin-only pages", async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL!, "editor");
    for (const path of adminOnly) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(403);
      await expect(
        page.getByRole("heading", {
          name: "Accès réservé aux administrateurs",
        }),
      ).toBeVisible();
    }
    // The admin-only menu entries are hidden from editors.
    await expect(page.getByRole("link", { name: "Réglages" })).toHaveCount(0);
  });

  test("an editor can open the content pages", async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL!, "editor");
    for (const path of editorPages) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
    }
  });

  test("an admin can open every admin page", async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL!, "admin");
    for (const path of [...adminOnly, ...editorPages]) {
      const res = await page.goto(path);
      expect(res?.status(), path).toBe(200);
      await expect(
        page.getByRole("heading", {
          name: "Accès réservé aux administrateurs",
        }),
      ).toHaveCount(0);
    }
  });

  test("an admin signs in through the login page", async ({
    page,
    context,
    baseURL,
  }) => {
    // Makes sure the account exists, then signs in like a person would:
    // the browser talks to Firebase Auth, so this also checks the CSP.
    await signIn(context, baseURL!, "admin");
    await context.clearCookies();
    await page.goto("/admin/login");
    await page.getByLabel("Email").fill("e2e-admin@test.local");
    await page.getByLabel("Mot de passe").fill("e2e-password-123");
    await page.getByRole("button", { name: "Se connecter" }).click();
    await expect(
      page.getByRole("heading", { name: "Tableau de bord" }),
    ).toBeVisible({ timeout: 15_000 });
  });

  test("a signed-out visitor is sent to the login page", async ({ page }) => {
    await page.goto("/admin/settings");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
