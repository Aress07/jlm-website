import { Card } from "@/components/ui/Card";
import { StatForm } from "@/components/admin/StatForm";
import { createStat } from "../actions";

export default function NewStatPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Nouveau chiffre d&apos;impact</h1>
      <Card className="max-w-2xl">
        <StatForm action={createStat} submitLabel="Créer" />
      </Card>
    </div>
  );
}
