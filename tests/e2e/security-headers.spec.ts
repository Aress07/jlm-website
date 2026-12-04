import { test, expect } from "@playwright/test";

/** Security headers (T4.4) and a CSP that does not break the site. */
for (const path of ["/fr", "/ar/contact", "/admin/login"]) {
  test(`security headers on ${path}`, async ({ request }) => {
    const res = await request.get(path);
    const headers = res.headers();
    expect(headers["content-security-policy"]).toContain(
      "frame-ancestors 'none'",
    );
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
  });
}

for (const path of [
  "/fr",
  "/fr/contact",
  "/fr/projects/iqraa",
  "/admin/login",
]) {
  test(`no Content-Security-Policy violations on ${path}`, async ({ page }) => {
    const violations: string[] = [];
    page.on("console", (msg) => {
      if (/Content[- ]Security[- ]Policy|CSP/i.test(msg.text())) {
        violations.push(msg.text());
      }
    });
    await page.goto(path, { waitUntil: "networkidle" });
    expect(violations).toEqual([]);
  });
}
