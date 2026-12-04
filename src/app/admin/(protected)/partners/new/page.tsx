import { requireAdminPage } from "@/lib/security/require-role";
import { Card } from "@/components/ui/Card";
import { PartnerForm } from "@/components/admin/PartnerForm";
import { createPartner } from "../actions";

export default async function NewPartnerPage() {
  await requireAdminPage();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Nouveau partenaire</h1>
      <Card className="max-w-2xl">
        <PartnerForm action={createPartner} submitLabel="Créer" />
      </Card>
    </div>
  );
}
