import { getLocale, getTranslations } from "next-intl/server";
import { getPosts } from "@/lib/content/posts";
import type { AppLocale } from "@/lib/content/locale";
import { Container } from "@/components/ui/Container";
import { Link } from "@/lib/i18n/navigation";
import { PostCard } from "@/components/sections/PostCard";

/**
 * Home blueprint #7 (master plan 7.7): one pinned announcement, then the
 * three latest posts. Only public posts (published, scheduled time passed,
 * not expired). Renders nothing when there are none.
 */
export async function LatestNews() {
  const posts = await getPosts();
  if (posts.length === 0) return null;
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("home");
  const common = await getTranslations("common");

  const pinned = posts.find((p) => p.pinned);
  const latest = posts.filter((p) => p !== pinned).slice(0, 3);

  return (
    <section aria-labelledby="latest-news-title" className="py-16">
      <Container>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <h2 id="latest-news-title" className="max-w-2xl text-3xl sm:text-4xl">
            {t("newsTitle")}
          </h2>
          <Link href="/news" className="text-primary font-medium underline">
            {common("seeAll")}
          </Link>
        </div>
        {pinned && (
          <div className="mb-4">
            <PostCard post={pinned} locale={locale} headingLevel="h3" />
          </div>
        )}
        {latest.length > 0 && (
          <div className="grid gap-4 md:grid-cols-3">
            {latest.map((post) => (
              <PostCard
                key={post.slug}
                post={post}
                locale={locale}
                headingLevel="h3"
              />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
