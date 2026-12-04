import { notFound } from "next/navigation";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/security/require-role";
import { partnerSchema } from "@/lib/validation/schemas";
import { Card } from "@/components/ui/Card";
import { PartnerForm } from "@/components/admin/PartnerForm";
import { updatePartner } from "../actions";

export default async function EditPartnerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdminPage();
  const { id } = await params;
  const doc = await getAdminDb().collection("partners").doc(id).get();
  if (!doc.exists) notFound();
  const parsed = partnerSchema.safeParse(doc.data());
  if (!parsed.success) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Modifier le partenaire</h1>
      <Card className="max-w-2xl">
        <PartnerForm
          action={updatePartner.bind(null, id)}
          partner={parsed.data}
          submitLabel="Enregistrer"
        />
      </Card>
    </div>
  );
}
