import { NextResponse, type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/lib/i18n/routing";
import { hasDatabase } from "@/lib/firebase/mode";

// Next.js 16 renamed `middleware.ts` to `proxy.ts` (exports `proxy`, not
// `middleware`). next-intl's handler is a plain (request) => response
// function, so it is called from here unchanged for the public site.
const intlMiddleware = createMiddleware(routing);

const ADMIN_UNAVAILABLE = "/admin/unavailable";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    // No-database mode (src/lib/firebase/mode.ts): no admin page may run,
    // since each one reads Firestore. The admin root layout renders before
    // its pages finish, but Next renders pages in parallel, so a page's
    // Firestore error still failed the request (500 on the live prototype).
    // Rewriting here means no admin page code runs at all.
    if (!hasDatabase()) {
      return pathname === ADMIN_UNAVAILABLE
        ? NextResponse.next()
        : NextResponse.rewrite(new URL(ADMIN_UNAVAILABLE, request.url));
    }
    // With a database the placeholder route has no purpose.
    if (pathname === ADMIN_UNAVAILABLE) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.next();
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
