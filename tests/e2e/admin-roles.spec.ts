import { test, expect, type BrowserContext } from "@playwright/test";

/**
 * Admin role boundaries (master plan Section 5.1, T3.6 AC "an editor cannot
 * open admin-only pages").
 *
 * Opt-in: needs `pnpm emulators` (Auth emulator, project demo-jlm) and the app
 * running against it. Set E2E_AUTH_EMULATOR_HOST (e.g. 127.0.0.1:9099);
 * otherwise this is skipped. Users are created directly in the emulator.
 */
const authHost = process.env.E2E_AUTH_EMULATOR_HOST;
const projectId = process.env.E2E_FIREBASE_PROJECT_ID ?? "demo-jlm";
const idt = `http://${authHost}/identitytoolkit.googleapis.com/v1`;

async function postJson(url: string, body: unknown, headers = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  return (await res.json()) as { localId?: string; idToken?: string };
}

/** Signs a user with `role` into the admin and stores the session cookie. */
async function signIn(
  context: BrowserContext,
  baseURL: string,
  role: "admin" | "editor",
) {
  const email = `e2e-${role}@test.local`;
  const password = "e2e-password-123";
  const creds = { email, password, returnSecureToken: true };

  let user = await postJson(`${idt}/accounts:signUp?key=fake`, creds);
  if (!user.localId) {
    user = await postJson(`${idt}/accounts:signInWithPassword?key=fake`, creds);
  }
  await postJson(
    `${idt}/projects/${projectId}/accounts:update`,
    { localId: user.localId, customAttributes: JSON.stringify({ role }) },
    { Authorization: "Bearer owner" },
  );
  // Sign in again so the ID token carries the new role claim.
  const { idToken } = await postJson(
    `${idt}/accounts:signInWithPassword?key=fake`,
    creds,
  );

  const res = await context.request.post(`${baseURL}/api/admin/session`, {
    data: { idToken },
  });
  expect(res.ok()).toBe(true);
}

const adminOnly = [
  "/admin/settings",
  "/admin/pledges",
  "/admin/campaigns",
  "/admin/campaigns/new",
];
const editorPages = ["/admin/posts", "/admin/projects", "/admin/platforms"];

test.describe("Admin roles", () => {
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

  test("a signed-out visitor is sent to the login page", async ({ page }) => {
    await page.goto("/admin/settings");
    await expect(page).toHaveURL(/\/admin\/login$/);
  });
});
