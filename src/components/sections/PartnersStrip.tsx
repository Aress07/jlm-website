import { getTranslations } from "next-intl/server";
import { getPartners } from "@/lib/content/partners";
import { isImageSrc } from "@/lib/content/image-src";
import { Container } from "@/components/ui/Container";
import { Link } from "@/lib/i18n/navigation";

/**
 * Home blueprint #9 (master plan 7.7): published partners' logos. Renders
 * nothing until the board publishes a partner from the admin panel.
 */
export async function PartnersStrip() {
  const partners = (await getPartners()).filter((p) => isImageSrc(p.logo));
  if (partners.length === 0) return null;
  const t = await getTranslations("home");
  const common = await getTranslations("common");

  return (
    <section aria-labelledby="partners-strip-title" className="py-16">
      <Container>
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2
            id="partners-strip-title"
            className="max-w-2xl text-3xl sm:text-4xl"
          >
            {t("partnersTitle")}
          </h2>
          <Link href="/partners" className="text-primary font-medium underline">
            {common("seeAll")}
          </Link>
        </div>
        <ul className="flex flex-wrap items-center gap-8">
          {partners.map((partner) => (
            <li key={partner.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- admin-entered logo links, as on the Partners page */}
              <img
                src={partner.logo}
                alt={partner.name}
                loading="lazy"
                className="h-12 w-auto object-contain"
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
