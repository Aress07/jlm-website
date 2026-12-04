import { Card } from "@/components/ui/Card";
import { FlagshipActionForm } from "@/components/admin/FlagshipActionForm";
import { createFlagshipAction } from "../actions";

export default function NewFlagshipActionPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Nouvelle action phare</h1>
      <Card className="max-w-2xl">
        <FlagshipActionForm action={createFlagshipAction} submitLabel="Créer" />
      </Card>
    </div>
  );
}
