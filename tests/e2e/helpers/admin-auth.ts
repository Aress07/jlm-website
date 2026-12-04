import { expect, type BrowserContext } from "@playwright/test";

/**
 * Admin sign-in for opt-in e2e specs that run against the Firebase Auth
 * emulator (`pnpm emulators`, project demo-jlm). Set E2E_AUTH_EMULATOR_HOST
 * (e.g. 127.0.0.1:9099) to enable those specs.
 */
export const authHost = process.env.E2E_AUTH_EMULATOR_HOST;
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
export async function signIn(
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
