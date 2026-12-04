import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

/**
 * Security headers (T4.4). The CSP allows only what the site uses:
 * - scripts: own bundles + Next's inline bootstrap and JSON-LD
 *   ('unsafe-inline', as Next emits inline scripts without nonces on
 *   statically rendered pages) + Cloudflare Turnstile;
 * - images: any https host, because admins paste image links;
 * - connections: own API + Turnstile + Firebase Auth for the admin sign-in
 *   (and the local Auth emulator when one is configured);
 * - frames: Turnstile only; the site itself cannot be framed.
 * Stripe Checkout is a full-page navigation, which CSP does not restrict.
 */
const authEmulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self' data:",
  [
    "connect-src 'self' https://challenges.cloudflare.com",
    "https://identitytoolkit.googleapis.com https://securetoken.googleapis.com",
    authEmulator ? `http://${authEmulator}` : "",
  ]
    .join(" ")
    .trim(),
  "frame-src https://challenges.cloudflare.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
];

const nextConfig: NextConfig = {
  // Lets src/app/global-not-found.tsx render a designed 404 for URLs that
  // match no route at all (multiple root layouts + a [locale] segment mean
  // there is no single layout to compose one from). Experimental in
  // Next 16 — see docs/DECISIONS.md.
  // authInterrupts enables forbidden() + forbidden.tsx: an editor opening an
  // admin-only page gets a real 403 screen instead of a silent redirect.
  experimental: {
    globalNotFound: true,
    authInterrupts: true,
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
