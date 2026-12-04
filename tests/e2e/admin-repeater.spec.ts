import { test, expect, type Locator, type Page } from "@playwright/test";
import { authHost, signIn } from "./helpers/admin-auth";

/**
 * Row editors that replaced the raw JSON textareas: project figures and
 * campaign budget breakdown. Each test adds a row, checks the public page,
 * then removes the row again so the seeded data is left as it was.
 *
 * Opt-in: needs `pnpm emulators`, `pnpm seed` and the app running against
 * them. Set E2E_AUTH_EMULATOR_HOST (e.g. 127.0.0.1:9099).
 */
test.describe.configure({ mode: "serial" });

async function save(page: Page, listPath: string) {
  await page.getByRole("button", { name: "Enregistrer" }).click();
  // Saving revalidates every public page: allow for a loaded machine.
  await expect(page).toHaveURL(new RegExp(`${listPath}$`), {
    timeout: 15_000,
  });
}

/**
 * Removes rows an interrupted earlier run left behind (their inputs still
 * carry the test text), then saves. Returns true if anything was removed.
 */
async function removeLeftovers(
  page: Page,
  group: Locator,
  testText: string,
  listPath: string,
): Promise<boolean> {
  const leftovers = group.locator(`fieldset:has(input[value="${testText}"])`);
  const count = await leftovers.count();
  if (count === 0) return false;
  for (let i = 0; i < count; i++) {
    await leftovers
      .first()
      .getByRole("button", { name: /^Supprimer/ })
      .click();
  }
  await save(page, listPath);
  return true;
}

test.describe("Admin row editors", () => {
  test.skip(!authHost, "Set E2E_AUTH_EMULATOR_HOST to run");
  // These tests edit shared emulator data: run them in one browser only.
  test.skip(
    ({ browserName, isMobile }) => browserName !== "chromium" || isMobile,
    "Runs once, on desktop Chromium",
  );

  test("project figures: add a row, see it on the site, remove it", async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL!, "admin");
    await page.goto("/admin/projects/iqraa");

    const figures = page.getByRole("group", { name: /Chiffres du projet/ });
    if (
      await removeLeftovers(
        page,
        figures,
        "chiffre de test e2e",
        "/admin/projects",
      )
    ) {
      await page.goto("/admin/projects/iqraa");
    }
    const rows = figures.getByRole("group", { name: /^Chiffre \d+$/ });
    const before = await rows.count();
    expect(before).toBeGreaterThan(0);

    await figures.getByRole("button", { name: "Ajouter un chiffre" }).click();
    const added = figures.getByRole("group", { name: `Chiffre ${before + 1}` });
    await added.getByLabel("Valeur").fill("42");
    await added
      .getByRole("textbox", { name: /Libellé.*\(FR\)/ })
      .fill("chiffre de test e2e");
    await save(page, "/admin/projects");

    await page.goto("/fr/projects/iqraa");
    await expect(page.getByText("chiffre de test e2e")).toBeVisible();
    // Existing seeded figures survived the round trip through the form.
    await expect(page.getByText("livres dans la bibliothèque")).toBeVisible();

    await page.goto("/admin/projects/iqraa");
    await expect(rows).toHaveCount(before + 1);
    await figures
      .getByRole("button", { name: `Supprimer : Chiffre ${before + 1}` })
      .click();
    await expect(rows).toHaveCount(before);
    await save(page, "/admin/projects");

    await page.goto("/fr/projects/iqraa");
    await expect(page.getByText("chiffre de test e2e")).toHaveCount(0);
  });

  test("campaign budget: add a line, see it on the site, remove it", async ({
    page,
    context,
    baseURL,
  }) => {
    await signIn(context, baseURL!, "admin");
    await page.goto("/admin/campaigns/ramadan-2027");

    const budget = page.getByRole("group", { name: /Répartition du budget/ });
    if (
      await removeLeftovers(
        page,
        budget,
        "poste de test e2e",
        "/admin/campaigns",
      )
    ) {
      await page.goto("/admin/campaigns/ramadan-2027");
    }
    const rows = budget.getByRole("group", { name: /^Poste \d+$/ });
    const before = await rows.count();

    await budget.getByRole("button", { name: "Ajouter un poste" }).click();
    const added = budget.getByRole("group", { name: `Poste ${before + 1}` });
    await added
      .getByRole("textbox", { name: /Poste.*\(FR\)/ })
      .fill("poste de test e2e");
    await added.getByLabel("Montant (MAD)").fill("1234");
    await save(page, "/admin/campaigns");

    await page.goto("/fr/donate/ramadan-2027");
    await expect(page.getByText("poste de test e2e")).toBeVisible();
    await expect(page.getByText("1234 MAD")).toBeVisible();

    await page.goto("/admin/campaigns/ramadan-2027");
    await budget
      .getByRole("button", { name: `Supprimer : Poste ${before + 1}` })
      .click();
    await save(page, "/admin/campaigns");

    await page.goto("/fr/donate/ramadan-2027");
    await expect(page.getByText("poste de test e2e")).toHaveCount(0);
  });
});
