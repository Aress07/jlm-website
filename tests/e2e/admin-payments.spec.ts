import { test, expect } from "@playwright/test";
import { authHost, signIn } from "./helpers/admin-auth";

/**
 * /admin/payments: card payment settings managed from the admin panel.
 * Keys are write-only (masked when shown), live keys are refused, and
 * deleting the settings falls back to the STRIPE_* environment variables.
 *
 * Opt-in: needs `pnpm emulators`, `pnpm seed` and the app running against
 * them. Set E2E_AUTH_EMULATOR_HOST (e.g. 127.0.0.1:9099).
 */
test.describe.configure({ mode: "serial" });

// Format fixtures only, not credentials. Built from parts so no complete
// key-shaped string is committed (GitHub push protection flags them).
const FAKE_BODY = ["E2EFAKE", "0".repeat(14), "wxyz"].join("");
const FAKE_TEST_KEY = ["sk", "test", FAKE_BODY].join("_");
const FAKE_LIVE_KEY = ["sk", "live", FAKE_BODY].join("_");

test.describe("Admin payments", () => {
  test.skip(!authHost, "Set E2E_AUTH_EMULATOR_HOST to run");
  test.skip(
    ({ browserName, isMobile }) => browserName !== "chromium" || isMobile,
    "Edits shared emulator data: runs once, on desktop Chromium",
  );

  test.beforeEach(async ({ context, baseURL }) => {
    await signIn(context, baseURL!, "admin");
  });

  test("refuses a live key", async ({ page }) => {
    await page.goto("/admin/payments");
    await page.getByLabel(/Clé secrète de test/).fill(FAKE_LIVE_KEY);
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(
      page.getByText(/seules les clés de test Stripe/),
    ).toBeVisible();
  });

  test("saves a test key without ever showing it back", async ({ page }) => {
    await page.goto("/admin/payments");
    await page
      .getByLabel("Proposer le paiement par carte aux donateurs")
      .check();
    await page.getByLabel("Prestataire").selectOption("stripe");
    await page.getByLabel(/Clé secrète de test/).fill(FAKE_TEST_KEY);
    await page.getByLabel(/Secret du webhook/).fill("whsec_E2EFAKE1234");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(
      page.getByText("Réglages de paiement enregistrés."),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByText("Actif sur le site")).toBeVisible();
    await expect(page.getByText("cette page", { exact: true })).toBeVisible();
    await expect(page.getByText("sk_test_…wxyz").first()).toBeVisible();
    // The full secrets are never sent to the browser.
    const html = await page.content();
    expect(html).not.toContain(FAKE_TEST_KEY);
    expect(html).not.toContain("whsec_E2EFAKE1234");
  });

  test("a blank key field keeps the saved key; provider off disables cards", async ({
    page,
  }) => {
    await page.goto("/admin/payments");
    await page.getByLabel("Prestataire").selectOption("none");
    await page.getByRole("button", { name: "Enregistrer" }).click();
    await expect(
      page.getByText("Réglages de paiement enregistrés."),
    ).toBeVisible();
    await page.reload();
    await expect(page.getByText("Désactivé", { exact: true })).toBeVisible();
    await expect(page.getByText("sk_test_…wxyz").first()).toBeVisible();
  });

  test("deleting the settings falls back to the environment", async ({
    page,
  }) => {
    await page.goto("/admin/payments");
    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Supprimer les réglages" }).click();
    await expect(
      page.getByText("variables d'environnement de l'hébergeur"),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Supprimer les réglages" }),
    ).toHaveCount(0);
  });
});
