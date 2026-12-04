import { test, expect, type Page } from "@playwright/test";
import { authHost, signIn } from "./helpers/admin-auth";

/**
 * Admin areas added in Phase 4: impact figures, flagship actions, partners
 * and users. Each test creates an item, checks the public page, then deletes
 * it. Ids carry a run suffix so a failed run never blocks the next one.
 *
 * Opt-in: needs `pnpm emulators`, `pnpm seed` and the app running against
 * them. Set E2E_AUTH_EMULATOR_HOST (e.g. 127.0.0.1:9099).
 */
test.describe.configure({ mode: "serial" });

const run = Date.now().toString(36);

async function submit(page: Page, name: string, listPath: string) {
  await page.getByRole("button", { name }).click();
  await expect(page).toHaveURL(new RegExp(`${listPath}$`));
}

/** Clicks the row's delete button and accepts the confirm() dialog. */
async function deleteRow(page: Page, rowText: string) {
  page.once("dialog", (dialog) => dialog.accept());
  await page
    .getByRole("row", { name: new RegExp(rowText) })
    .getByRole("button", { name: /Supprimer/ })
    .click();
  await expect(
    page.getByRole("row", { name: new RegExp(rowText) }),
  ).toHaveCount(0);
}

test.describe("Admin content areas", () => {
  test.skip(!authHost, "Set E2E_AUTH_EMULATOR_HOST to run");
  test.skip(
    ({ browserName, isMobile }) => browserName !== "chromium" || isMobile,
    "Edits shared emulator data: runs once, on desktop Chromium",
  );

  test.beforeEach(async ({ context, baseURL }) => {
    await signIn(context, baseURL!, "admin");
  });

  test("impact figure: rejects a bad id, then create, show, delete", async ({
    page,
  }) => {
    const label = `chiffre e2e ${run}`;
    await page.goto("/admin/stats/new");
    await page.getByLabel("Identifiant").fill("Mauvais Id");
    await page.getByLabel("Valeur").fill("77");
    await page.getByLabel("Libellé (ex : bénéficiaires) (FR)").fill(label);
    await page.getByLabel("Source").fill("Test e2e");
    await page.getByLabel("Date ou année du chiffre").fill("2026");
    await page.getByRole("button", { name: "Créer" }).click();
    await expect(page.getByText(/lettres minuscules/)).toBeVisible();

    await page.getByLabel("Identifiant").fill(`e2e-${run}`);
    await page.getByLabel("Libellé (ex : bénéficiaires) (FR)").fill(label);
    await page.getByLabel("Valeur").fill("77");
    await page.getByLabel("Source").fill("Test e2e");
    await page.getByLabel("Date ou année du chiffre").fill("2026");
    await submit(page, "Créer", "/admin/stats");

    await page.goto("/fr/impact");
    await expect(page.getByText(label)).toBeVisible();

    await page.goto("/admin/stats");
    await deleteRow(page, label);
    await page.goto("/fr/impact");
    await expect(page.getByText(label)).toHaveCount(0);
  });

  test("flagship action: create, show on Impact, delete", async ({ page }) => {
    const title = `Action e2e ${run}`;
    await page.goto("/admin/flagship-actions/new");
    await page.getByLabel("Slug").fill(`e2e-${run}`);
    await page.getByLabel("Titre (FR)").fill(title);
    await page.getByLabel("Année").fill("2026");
    await page.getByLabel("Résumé (FR)").fill("Résumé de test.");
    await submit(page, "Créer", "/admin/flagship-actions");

    await page.goto("/fr/impact");
    await expect(page.getByText(title)).toBeVisible();

    await page.goto("/admin/flagship-actions");
    await deleteRow(page, title);
  });

  test("partner: create published, show on Partners, delete", async ({
    page,
  }) => {
    const name = `Partenaire e2e ${run}`;
    await page.goto("/admin/partners/new");
    await page.getByLabel("Identifiant").fill(`e2e-${run}`);
    await page.getByLabel("Nom du partenaire").fill(name);
    await page.getByLabel(/^Logo/).fill("/images/brand/jlm-logo.png");
    await page.getByLabel("Publié").check();
    await submit(page, "Créer", "/admin/partners");

    await page.goto("/fr/partners");
    // Partners are shown as logos; the name is the image's alt text.
    await expect(page.getByRole("img", { name })).toBeVisible();

    await page.goto("/admin/partners");
    await deleteRow(page, name);
    await page.goto("/fr/partners");
    await expect(page.getByRole("img", { name })).toHaveCount(0);
  });

  test("user: create, change role, disable, delete; never self", async ({
    page,
  }) => {
    const email = `e2e-new-${run}@test.local`;
    await page.goto("/admin/users");
    // The signed-in admin cannot manage their own account.
    await expect(
      page
        .getByRole("row", { name: /e2e-admin@test\.local/ })
        .getByRole("link", { name: "Gérer" }),
    ).toHaveCount(0);

    await page.getByLabel("Email").fill(email);
    await page.getByRole("button", { name: "Créer le compte" }).click();
    await expect(page.getByText(/^Compte créé/)).toBeVisible();
    await expect(page.getByLabel("Lien à transmettre")).toHaveValue(
      /^https?:\/\//,
    );

    await page.reload();
    await page
      .getByRole("row", { name: new RegExp(email.replace(/\./g, "\\.")) })
      .getByRole("link", { name: "Gérer" })
      .click();
    await expect(page.getByText("Éditeur · Actif")).toBeVisible();

    await page.getByLabel("Rôle").selectOption("admin");
    await page.getByRole("button", { name: "Changer le rôle" }).click();
    await expect(page.getByText(/^Rôle mis à jour/)).toBeVisible();

    await page.getByRole("button", { name: "Désactiver le compte" }).click();
    await expect(page.getByText("Administrateur · Désactivé")).toBeVisible();

    page.once("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Supprimer le compte" }).click();
    await expect(page).toHaveURL(/\/admin\/users$/);
    await expect(page.getByText(email)).toHaveCount(0);
  });

  test("project logo: an https:// link renders instead of crashing", async ({
    page,
  }) => {
    const external = "https://example.org/jlm-e2e-logo.png";
    await page.goto("/admin/projects/iqraa");
    const logo = page.getByLabel("Logo (URL)");
    const original = await logo.inputValue();
    try {
      await logo.fill(external);
      await page.getByRole("button", { name: "Enregistrer" }).click();
      await expect(page).toHaveURL(/\/admin\/projects$/, { timeout: 15_000 });

      const res = await page.goto("/fr/projects/iqraa");
      expect(res?.status()).toBe(200);
      await expect(
        page.locator(`img[src="${external}"]`).first(),
      ).toBeAttached();
    } finally {
      await page.goto("/admin/projects/iqraa");
      await page.getByLabel("Logo (URL)").fill(original);
      await page.getByRole("button", { name: "Enregistrer" }).click();
      await expect(page).toHaveURL(/\/admin\/projects$/, { timeout: 15_000 });
    }
  });

  test("home: pinned announcement, latest posts and partners appear once published", async ({
    page,
  }) => {
    const pinnedTitle = `Annonce épinglée e2e ${run}`;
    const postTitle = `Actualité e2e ${run}`;
    const partnerName = `Partenaire accueil e2e ${run}`;

    async function createPost(slug: string, title: string, pinned: boolean) {
      await page.goto("/admin/posts/new");
      const restore = page.getByRole("button", { name: "Ignorer" });
      if (await restore.isVisible()) await restore.click();
      await page.getByLabel("Slug", { exact: true }).fill(slug);
      await page
        .getByLabel("Type")
        .selectOption(pinned ? "announcement" : "news");
      await page.getByLabel("Titre (FR)").fill(title);
      await page.getByLabel("Extrait (FR)").fill("Extrait de test.");
      await page.getByLabel(/^Contenu.*\(FR\)$/).fill("<p>Corps.</p>");
      if (pinned) await page.getByLabel("Épingler en haut de liste").check();
      await page.getByLabel("Publié").check();
      await submit(page, "Créer", "/admin/posts");
    }

    await createPost(`annonce-e2e-${run}`, pinnedTitle, true);
    await createPost(`actu-e2e-${run}`, postTitle, false);
    await page.goto("/admin/partners/new");
    await page.getByLabel("Identifiant").fill(`accueil-e2e-${run}`);
    await page.getByLabel("Nom du partenaire").fill(partnerName);
    await page.getByLabel(/^Logo/).fill("/images/brand/jlm-logo.png");
    await page.getByLabel("Publié").check();
    await submit(page, "Créer", "/admin/partners");

    try {
      await page.goto("/fr");
      const news = page.locator("section[aria-labelledby='latest-news-title']");
      await expect(
        news.getByRole("heading", { name: pinnedTitle }),
      ).toBeVisible();
      await expect(
        news.getByRole("heading", { name: postTitle }),
      ).toBeVisible();
      // The pinned announcement comes first.
      await expect(news.getByRole("heading", { level: 3 }).first()).toHaveText(
        pinnedTitle,
      );
      const partners = page.locator(
        "section[aria-labelledby='partners-strip-title']",
      );
      // Lazy-loaded below the fold: scroll to it as a visitor would.
      const logo = partners.getByRole("img", { name: partnerName });
      await logo.scrollIntoViewIfNeeded();
      await expect(logo).toBeVisible();
    } finally {
      await page.goto("/admin/posts");
      await deleteRow(page, pinnedTitle);
      await deleteRow(page, postTitle);
      await page.goto("/admin/partners");
      await deleteRow(page, partnerName);
    }
  });
});
