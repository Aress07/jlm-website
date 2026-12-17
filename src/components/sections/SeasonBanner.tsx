import { getLocale, getTranslations } from "next-intl/server";
import { getFeaturedCampaign } from "@/lib/content/campaigns";
import { resolveLocalized, type AppLocale } from "@/lib/content/locale";
import { Container } from "@/components/ui/Container";
import { LinkButton } from "@/components/ui/Button";
import { ProgressBar } from "@/components/donate/ProgressBar";
import { fallbackAttrs } from "@/components/ui/fallbackAttrs";

/**
 * Home blueprint #2 (master plan 7.7): the active campaign, its progress and
 * a Donate button. Renders nothing when no campaign is running.
 */
export async function SeasonBanner() {
  const campaign = await getFeaturedCampaign();
  if (!campaign) return null;
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("donate");
  const title = resolveLocalized(campaign.title, locale);
  const summary = resolveLocalized(campaign.summary, locale);

  return (
    <section aria-labelledby="season-banner-title" className="py-8">
      <Container>
        <div className="bg-tint-mint flex flex-col gap-5 rounded-3xl p-6 sm:p-8 md:flex-row md:items-center md:gap-10">
          <div className="flex-1">
            <p className="text-sm font-medium">{t("activeCampaigns")}</p>
            <h2
              id="season-banner-title"
              className="mt-1 text-2xl sm:text-3xl"
              {...fallbackAttrs(title.isFallback)}
            >
              {title.text}
            </h2>
            <p
              className="text-muted mt-2 max-w-prose"
              {...fallbackAttrs(summary.isFallback)}
            >
              {summary.text}
            </p>
          </div>
          <div className="flex w-full flex-col gap-4 md:max-w-sm">
            <ProgressBar
              label={t("progressLabel")}
              receivedMAD={campaign.receivedMAD}
              goalMAD={campaign.goalMAD}
            />
            <LinkButton
              href={`/donate/${campaign.slug}`}
              className="self-start"
            >
              {t("donateNow")}
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
