"use client";

import NextLink from "next/link";
import {
  useParams,
  usePathname as useNextPathname,
  useRouter as useNextRouter,
} from "next/navigation";
import { useMemo, type ComponentProps } from "react";
import { DEFAULT_LOCALE, LOCALES, type AppLocale } from "@/lib/content/locale";

/**
 * Locale-aware navigation built on next/link and next/navigation.
 *
 * Replaces next-intl's `createNavigation`: its Link and hooks read the
 * locale from NextIntlClientProvider, so every page had to ship that
 * provider and, with it, next-intl's message formatter (~12 KB gz), which
 * kept pages over the 150 KB JS budget (master plan 7.11). The locale is
 * already in the URL (`localePrefix: "always"`), so it is read from the
 * `[locale]` route segment instead.
 */

function isLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && LOCALES.includes(value as AppLocale);
}

/** The current locale, from the `[locale]` segment of the URL. */
export function useLocale(): AppLocale {
  const params = useParams<{ locale?: string }>();
  return isLocale(params?.locale) ? params.locale : DEFAULT_LOCALE;
}

/** `/projects` -> `/fr/projects`; external, hash and prefixed links unchanged. */
export function localizeHref(href: string, locale: AppLocale): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;
  const first = href.split(/[/?#]/)[1];
  if (isLocale(first)) return href;
  return href === "/" ? `/${locale}` : `/${locale}${href}`;
}

type LinkProps = Omit<ComponentProps<typeof NextLink>, "href"> & {
  href: string;
};

/** next/link that prefixes app paths with the current locale. */
export function Link({ href, ...props }: LinkProps) {
  const locale = useLocale();
  return <NextLink href={localizeHref(href, locale)} {...props} />;
}

/** The current path without its locale prefix, e.g. `/projects/iqraa`. */
export function usePathname(): string {
  const pathname = useNextPathname() ?? "/";
  const locale = useLocale();
  const stripped = pathname.replace(new RegExp(`^/${locale}(?=/|$)`), "");
  return stripped === "" ? "/" : stripped;
}

/** next/navigation's router, with locale-prefixed push/replace/prefetch. */
export function useRouter() {
  const router = useNextRouter();
  const locale = useLocale();
  return useMemo(
    () => ({
      ...router,
      push: (href: string, options?: Parameters<typeof router.push>[1]) =>
        router.push(localizeHref(href, locale), options),
      replace: (href: string, options?: Parameters<typeof router.replace>[1]) =>
        router.replace(localizeHref(href, locale), options),
      prefetch: (href: string) => router.prefetch(localizeHref(href, locale)),
    }),
    [router, locale],
  );
}
