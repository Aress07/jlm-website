import { afterEach, describe, expect, it, vi } from "vitest";

// next-intl's middleware only handles the public site; admin paths never
// reach it, and it does not load outside Next's bundler.
vi.mock("next-intl/middleware", () => ({ default: () => () => null }));
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

const DB_VARS = [
  "FIRESTORE_EMULATOR_HOST",
  "FIREBASE_ADMIN_PROJECT_ID",
  "FIREBASE_ADMIN_CLIENT_EMAIL",
  "FIREBASE_ADMIN_PRIVATE_KEY",
] as const;
const saved = Object.fromEntries(DB_VARS.map((k) => [k, process.env[k]]));

function withoutDatabase() {
  for (const k of DB_VARS) delete process.env[k];
}

afterEach(() => {
  for (const k of DB_VARS) {
    if (saved[k] === undefined) delete process.env[k];
    else process.env[k] = saved[k];
  }
});

const req = (path: string) => new NextRequest(`http://localhost:3000${path}`);

describe("proxy, admin without a database", () => {
  it("rewrites every admin page to the inert placeholder", () => {
    withoutDatabase();
    for (const path of ["/admin", "/admin/posts", "/admin/users/abc"]) {
      const res = proxy(req(path));
      expect(res.headers.get("x-middleware-rewrite")).toBe(
        "http://localhost:3000/admin/unavailable",
      );
    }
  });

  it("serves the placeholder itself", () => {
    withoutDatabase();
    const res = proxy(req("/admin/unavailable"));
    expect(res.headers.get("x-middleware-rewrite")).toBeNull();
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });
});

describe("proxy, admin with a database", () => {
  it("lets admin pages through and sends the placeholder to the dashboard", () => {
    process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8081";
    expect(proxy(req("/admin/posts")).headers.get("x-middleware-next")).toBe(
      "1",
    );
    const res = proxy(req("/admin/unavailable"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost:3000/admin");
  });
});
