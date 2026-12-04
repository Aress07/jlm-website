import type { Metadata } from "next";
import { Figtree, Cairo } from "next/font/google";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/lib/i18n/routing";
import { SkipLink } from "@/components/layout/SkipLink";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import "@/styles/globals.css";
import { getSiteUrl } from "@/lib/seo/site-url";

// One friendly sans for Latin (Figtree, the closest free match to the
// custom sans on alan.com that inspired the 2026-11-20 redesign) and Cairo
// for Arabic — see docs/DECISIONS.md.
const latin = Figtree({
  subsets: ["latin"],
  variable: "--font-latin",
  display: "swap",
});
// "optional", not "swap": Cairo's glyphs differ enough from the system
// fallback that swapping it in late re-flowed the whole Arabic page (CLS
// 0.99 on Lighthouse mobile, budget 0.05). With "optional" a slow first
// visit keeps the fallback for that view; later views use the cached font.
// The latin subset too: with arabic only, digits and Latin words on Arabic
// pages fell back to Figtree, whose late swap still shifted the footer.
const arabic = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-arabic",
  display: "optional",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

// ISR floor so a Firestore edit shows up within a minute even without an
// on-demand revalidatePath/revalidateTag call (master plan Section 8.3).
// Applies to every page under [locale] unless a page sets its own.
export const revalidate = 60;

// Staging must stay out of search results (risk #11): set SITE_NOINDEX=true
// there. robots.ts reads the same flag.
const noindex = process.env.SITE_NOINDEX === "true";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  // Every page sets its own translated title (src/lib/seo); this adds the
  // site name. The home page is in this same segment, so the template does
  // not apply to it and it keeps its own full title.
  title: {
    default: "JLM ENSAM Casablanca",
    template: "%s · JLM ENSAM Casablanca",
  },
  ...(noindex && { robots: { index: false, follow: false } }),
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  // Lets next-intl read the locale without request headers, so pages can be
  // statically rendered and cached (ISR) instead of rendered per request.
  setRequestLocale(locale);

  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${latin.variable} ${arabic.variable}`}
    >
      <body>
        {/* No NextIntlClientProvider here: it ships next-intl's message
            formatter with every page. Links and the locale switcher read the
            locale from the URL (src/lib/i18n/navigation.tsx); forms get their
            labels from the server as props (getFormLabels). */}
        <SkipLink />
        <Header />
        <main id="main-content">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
