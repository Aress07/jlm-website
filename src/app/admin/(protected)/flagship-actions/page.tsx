import { getAdminDb } from "@/lib/firebase/admin";
import { flagshipActionSchema } from "@/lib/validation/schemas";
import { Card } from "@/components/ui/Card";
import { AdminLinkButton } from "@/components/admin/AdminLinkButton";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { deleteFlagshipAction } from "./actions";

export default async function AdminFlagshipActionsPage() {
  const snapshot = await getAdminDb().collection("flagshipActions").get();
  const actions = snapshot.docs
    .map((doc) => flagshipActionSchema.safeParse(doc.data()))
    .filter((r) => r.success)
    .map((r) => r.data)
    .sort((a, b) => b.year - a.year);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Actions phares</h1>
        <AdminLinkButton href="/admin/flagship-actions/new" size="sm">
          Nouvelle action
        </AdminLinkButton>
      </div>
      <p className="text-muted mb-6 text-sm">
        Affichées sur l&apos;accueil et la page Impact, de la plus récente à la
        plus ancienne.
      </p>

      <Card className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead>
            <tr className="border-b border-black/10">
              <th className="p-2 text-start">Titre</th>
              <th className="p-2 text-start">Année</th>
              <th className="p-2 text-start">Investi (MAD)</th>
              <th className="p-2 text-start">Actions</th>
            </tr>
          </thead>
          <tbody>
            {actions.map((item) => (
              <tr key={item.slug} className="border-b border-black/5">
                <td className="p-2">{item.title.fr}</td>
                <td className="p-2">
                  <bdi dir="ltr">{item.year}</bdi>
                </td>
                <td className="p-2">
                  <bdi dir="ltr">{item.investedMAD ?? "—"}</bdi>
                </td>
                <td className="p-2">
                  <div className="flex flex-wrap gap-2">
                    <AdminLinkButton
                      href={`/admin/flagship-actions/${item.slug}`}
                      size="sm"
                      variant="secondary"
                    >
                      Modifier
                    </AdminLinkButton>
                    <form action={deleteFlagshipAction.bind(null, item.slug)}>
                      <ConfirmSubmitButton
                        confirmText={`Supprimer l'action "${item.title.fr}" ?`}
                        size="sm"
                        variant="danger"
                      >
                        Supprimer
                      </ConfirmSubmitButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {actions.length === 0 && (
          <p className="text-muted p-4">Aucune action pour le moment.</p>
        )}
      </Card>
    </div>
  );
}
