import { getTranslations } from "next-intl/server";
import type { AppLocale } from "@/lib/content/locale";
import { breadcrumbList, jsonLd } from "@/lib/seo/metadata";

/**
 * BreadcrumbList structured data for a detail page. The trail always starts
 * at Home; pass the remaining levels, e.g. Projets > IQRAA.
 */
export async function BreadcrumbJsonLd({
  locale,
  items,
}: {
  locale: AppLocale;
  items: { name: string; path: string }[];
}) {
  const nav = await getTranslations("nav");
  const data = breadcrumbList(locale, [
    { name: nav("home"), path: "/" },
    ...items,
  ]);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd(data) }}
    />
  );
}
