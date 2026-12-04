import { notFound } from "next/navigation";
import { getAdminDb } from "@/lib/firebase/admin";
import { postSchema } from "@/lib/validation/schemas";
import { sanitizePostBody } from "@/lib/content/sanitize";
import { POST_BODY_CLASSES } from "@/lib/content/post-body-classes";
import { isImageSrc } from "@/lib/content/image-src";
import { cn } from "@/lib/utils/cn";
import { Card } from "@/components/ui/Card";
import { AdminLinkButton } from "@/components/admin/AdminLinkButton";

const LANGS = [
  { code: "fr", label: "Français", dir: "ltr" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "en", label: "English", dir: "ltr" },
] as const;
type Lang = (typeof LANGS)[number]["code"];

function statusLine(published: boolean, publishAt: Date, expiresAt?: Date) {
  const now = new Date();
  const fmt = (d: Date) =>
    d.toLocaleString("fr-FR", { dateStyle: "long", timeStyle: "short" });
  if (!published) return "Brouillon : pas visible sur le site.";
  if (publishAt > now)
    return `Programmé : visible à partir du ${fmt(publishAt)}.`;
  if (expiresAt && expiresAt <= now)
    return `Expiré le ${fmt(expiresAt)} : plus visible.`;
  return "Publié : visible sur le site.";
}

/**
 * Admin-only preview of a post as the public page renders it, in any
 * language, whether or not it is published. Workflow for the board: save
 * with "Publié" unticked, check the preview, then publish.
 */
export default async function PostPreviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string }>;
}) {
  const { slug } = await params;
  const { lang: langParam } = await searchParams;
  const lang: Lang =
    langParam === "ar" || langParam === "en" ? langParam : "fr";
  const dir = LANGS.find((l) => l.code === lang)!.dir;

  const doc = await getAdminDb().collection("posts").doc(slug).get();
  if (!doc.exists) notFound();
  const parsed = postSchema.safeParse(doc.data());
  if (!parsed.success) notFound();
  const post = parsed.data;

  const pick = (value: { fr: string; ar?: string; en?: string }) => {
    const text = value[lang];
    return text && text.trim() !== ""
      ? { text, fallback: false }
      : { text: value.fr, fallback: lang !== "fr" };
  };
  const title = pick(post.title);
  const excerpt = pick(post.excerpt);
  const body = pick(post.body);
  const usesFallback = title.fallback || excerpt.fallback || body.fallback;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Aperçu</h1>
        <AdminLinkButton
          href={`/admin/posts/${slug}`}
          size="sm"
          variant="secondary"
        >
          Retour à l&apos;édition
        </AdminLinkButton>
      </div>

      <Card className="flex flex-col gap-3 text-sm">
        <p>{statusLine(post.published, post.publishAt, post.expiresAt)}</p>
        <nav aria-label="Langue de l'aperçu" className="flex flex-wrap gap-2">
          {LANGS.map((l) => (
            <AdminLinkButton
              key={l.code}
              href={`/admin/posts/${slug}/preview?lang=${l.code}`}
              size="sm"
              variant={l.code === lang ? "primary" : "secondary"}
              aria-current={l.code === lang ? "page" : undefined}
            >
              {l.label}
            </AdminLinkButton>
          ))}
        </nav>
        {usesFallback && (
          <p className="text-muted">
            Une partie du texte n&apos;est pas traduite : le site affichera le
            français avec la mention « Traduction en cours ».
          </p>
        )}
      </Card>

      <article
        lang={lang}
        dir={dir}
        className="rounded-3xl border border-black/[0.07] bg-white p-6 sm:p-10"
      >
        <h2 className="max-w-3xl text-4xl sm:text-5xl">{title.text}</h2>
        <p className="text-muted mt-3 max-w-prose text-lg">{excerpt.text}</p>
        {isImageSrc(post.cover) && (
          // eslint-disable-next-line @next/next/no-img-element -- admin-entered image link, as on the public page
          <img
            src={post.cover}
            alt=""
            className="mt-8 aspect-[16/9] w-full max-w-3xl rounded-3xl object-cover"
          />
        )}
        <div
          className={cn("mt-8", POST_BODY_CLASSES)}
          dangerouslySetInnerHTML={{ __html: sanitizePostBody(body.text) }}
        />
      </article>
    </div>
  );
}
