import { requireAdminPage } from "@/lib/security/require-role";
import { Card } from "@/components/ui/Card";
import { CampaignForm } from "@/components/admin/CampaignForm";
import { createCampaign } from "../actions";

export default async function NewCampaignPage() {
  await requireAdminPage();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Nouvelle campagne</h1>
      <Card className="max-w-2xl">
        <CampaignForm action={createCampaign} submitLabel="Créer" />
      </Card>
    </div>
  );
}
