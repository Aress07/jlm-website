import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/lib/i18n/request.ts");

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
      {
        source: "/admin/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
