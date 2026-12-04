import { notFound } from "next/navigation";
import { getAdminDb } from "@/lib/firebase/admin";
import { flagshipActionSchema } from "@/lib/validation/schemas";
import { Card } from "@/components/ui/Card";
import { FlagshipActionForm } from "@/components/admin/FlagshipActionForm";
import { updateFlagshipAction } from "../actions";

export default async function EditFlagshipActionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = await getAdminDb().collection("flagshipActions").doc(slug).get();
  if (!doc.exists) notFound();
  const parsed = flagshipActionSchema.safeParse(doc.data());
  if (!parsed.success) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Modifier l&apos;action phare</h1>
      <Card className="max-w-2xl">
        <FlagshipActionForm
          action={updateFlagshipAction.bind(null, slug)}
          flagshipAction={parsed.data}
          submitLabel="Enregistrer"
        />
      </Card>
    </div>
  );
}
