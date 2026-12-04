import { getLocale, getTranslations } from "next-intl/server";
import { getPlatforms } from "@/lib/content/platforms";
import { resolveLocalized, type AppLocale } from "@/lib/content/locale";
import { Container } from "@/components/ui/Container";
import { Link } from "@/lib/i18n/navigation";

/**
 * Home blueprint #8 (master plan 7.7): the platforms and prototypes, each
 * linking to the hub where its status and outbound link are shown.
 */
export async function PlatformsTeaser() {
  const platforms = await getPlatforms();
  if (platforms.length === 0) return null;
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("home");
  const common = await getTranslations("common");

  return (
    <section
      aria-labelledby="platforms-teaser-title"
      className="bg-surface py-16"
    >
      <Container>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2
            id="platforms-teaser-title"
            className="max-w-2xl text-3xl sm:text-4xl"
          >
            {t("platformsTitle")}
          </h2>
          <Link
            href="/platforms"
            className="text-primary font-medium underline"
          >
            {common("seeAll")}
          </Link>
        </div>
        <ul className="flex flex-wrap gap-2">
          {platforms.map((platform) => (
            <li key={platform.id}>
              <Link
                href="/platforms"
                className="bg-bg inline-flex min-h-11 items-center rounded-full px-4 text-sm font-medium shadow-sm hover:shadow-md"
              >
                {resolveLocalized(platform.name, locale).text}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
