import { notFound } from "next/navigation";
import { getAdminDb } from "@/lib/firebase/admin";
import { postSchema } from "@/lib/validation/schemas";
import { Card } from "@/components/ui/Card";
import { PostForm } from "@/components/admin/PostForm";
import { AdminLinkButton } from "@/components/admin/AdminLinkButton";
import { updatePost } from "../actions";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = await getAdminDb().collection("posts").doc(slug).get();
  if (!doc.exists) notFound();
  const parsed = postSchema.safeParse(doc.data());
  if (!parsed.success) notFound();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Modifier le post</h1>
        <AdminLinkButton
          href={`/admin/posts/${slug}/preview`}
          size="sm"
          variant="secondary"
        >
          Aperçu de la version enregistrée
        </AdminLinkButton>
      </div>
      <Card className="max-w-2xl">
        <PostForm
          action={updatePost.bind(null, slug)}
          post={parsed.data}
          submitLabel="Enregistrer"
        />
      </Card>
    </div>
  );
}
