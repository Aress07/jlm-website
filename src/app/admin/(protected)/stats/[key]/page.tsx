import { notFound } from "next/navigation";
import { getAdminDb } from "@/lib/firebase/admin";
import { statItemSchema } from "@/lib/validation/schemas";
import { Card } from "@/components/ui/Card";
import { StatForm } from "@/components/admin/StatForm";
import { updateStat } from "../actions";

export default async function EditStatPage({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  const doc = await getAdminDb().collection("stats").doc(key).get();
  if (!doc.exists) notFound();
  const parsed = statItemSchema.safeParse(doc.data());
  if (!parsed.success) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Modifier le chiffre</h1>
      <Card className="max-w-2xl">
        <StatForm
          action={updateStat.bind(null, key)}
          stat={parsed.data}
          submitLabel="Enregistrer"
        />
      </Card>
    </div>
  );
}
