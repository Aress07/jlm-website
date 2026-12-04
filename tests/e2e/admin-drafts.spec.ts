import { test, expect } from "@playwright/test";
import { authHost, signIn } from "./helpers/admin-auth";

/**
 * Admin form safety: typed values survive a validation error, local drafts
 * are offered back, and a post can be previewed before it is published.
 *
 * Opt-in: needs `pnpm emulators`, `pnpm seed` and the app running against
 * them. Set E2E_AUTH_EMULATOR_HOST (e.g. 127.0.0.1:9099).
 */
test.describe.configure({ mode: "serial" });

const run = Date.now().toString(36);

test.describe("Admin drafts and preview", () => {
  test.skip(!authHost, "Set E2E_AUTH_EMULATOR_HOST to run");
  test.skip(
    ({ browserName, isMobile }) => browserName !== "chromium" || isMobile,
    "Edits shared emulator data: runs once, on desktop Chromium",
  );

  test.beforeEach(async ({ context, baseURL }) => {
    await signIn(context, baseURL!, "admin");
  });

  test("a validation error keeps what was typed", async ({ page }) => {
    await page.goto("/admin/stats/new");
    await page.getByLabel("Identifiant").fill("Bad Id");
    await page.getByLabel("Valeur").fill("77");
    await page
      .getByLabel("Libellé (ex : bénéficiaires) (FR)")
      .fill("libellé tapé");
    await page.getByLabel("Source").fill("ma source");
    await page.getByLabel("Date ou année du chiffre").fill("2026");
    await page.getByRole("button", { name: "Créer" }).click();

    await expect(page.getByText(/lettres minuscules/)).toBeVisible();
    await expect(page.getByLabel("Identifiant")).toHaveValue("Bad Id");
    await expect(
      page.getByLabel("Libellé (ex : bénéficiaires) (FR)"),
    ).toHaveValue("libellé tapé");
    await expect(page.getByLabel("Source")).toHaveValue("ma source");
  });

  test("an unsaved post is offered back after reloading", async ({ page }) => {
    await page.goto("/admin/posts/new");
    await page.getByLabel("Titre (FR)").fill(`Brouillon e2e ${run}`);
    await page.getByLabel("Épingler en haut de liste").check();
    await expect(
      page.getByText(/Brouillon enregistré sur cet appareil/),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByLabel("Titre (FR)")).toHaveValue("");
    await page.getByRole("button", { name: "Restaurer le brouillon" }).click();
    await expect(page.getByLabel("Titre (FR)")).toHaveValue(
      `Brouillon e2e ${run}`,
    );
    await expect(page.getByLabel("Épingler en haut de liste")).toBeChecked();

    await page.reload();
    await page.getByRole("button", { name: "Ignorer" }).click();
    await page.reload();
    await expect(
      page.getByRole("button", { name: "Restaurer le brouillon" }),
    ).toHaveCount(0);
  });

  test("a draft post can be previewed before publishing", async ({ page }) => {
    const slug = `apercu-e2e-${run}`;
    const title = `Aperçu e2e ${run}`;
    await page.goto("/admin/posts/new");
    await page.getByLabel("Slug", { exact: true }).fill(slug);
    await page.getByLabel("Titre (FR)").fill(title);
    await page.getByLabel("Extrait (FR)").fill("Un extrait.");
    await page
      .getByLabel(/^Contenu.*\(FR\)$/)
      .fill("<p>Corps du <strong>post</strong>.</p><script>alert(1)</script>");
    await page.getByRole("button", { name: "Créer" }).click();
    await expect(page).toHaveURL(/\/admin\/posts$/, { timeout: 15_000 });

    // Not published: the public page does not exist yet.
    const publicRes = await page.goto(`/fr/news/${slug}`);
    expect(publicRes?.status()).toBe(404);

    await page.goto("/admin/posts");
    await page
      .getByRole("row", { name: new RegExp(title) })
      .getByRole("link", { name: "Aperçu" })
      .click();
    await expect(page.getByText(/^Brouillon : pas visible/)).toBeVisible();
    const article = page.locator("article");
    await expect(article.getByRole("heading", { name: title })).toBeVisible();
    await expect(article.locator("strong")).toHaveText("post");
    await expect(article.locator("script")).toHaveCount(0);

    await page.getByRole("link", { name: "العربية" }).click();
    await expect(article).toHaveAttribute("dir", "rtl");
    await expect(page.getByText(/n'est pas traduite/)).toBeVisible();

    await page.goto("/admin/posts");
    page.once("dialog", (dialog) => dialog.accept());
    await page
      .getByRole("row", { name: new RegExp(title) })
      .getByRole("button", { name: "Supprimer" })
      .click();
    await expect(
      page.getByRole("row", { name: new RegExp(title) }),
    ).toHaveCount(0);
  });
});
