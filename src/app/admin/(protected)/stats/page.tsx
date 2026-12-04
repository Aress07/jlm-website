import { getAdminDb } from "@/lib/firebase/admin";
import { statItemSchema } from "@/lib/validation/schemas";
import { CUMULATIVE_SUFFIX } from "@/lib/admin/stat-key";
import { Card } from "@/components/ui/Card";
import { AdminLinkButton } from "@/components/admin/AdminLinkButton";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { deleteStat } from "./actions";

export default async function AdminStatsPage() {
  const snapshot = await getAdminDb().collection("stats").get();
  const stats = snapshot.docs
    .map((doc) => statItemSchema.safeParse(doc.data()))
    .filter((r) => r.success)
    .map((r) => r.data);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Chiffres d&apos;impact</h1>
        <AdminLinkButton href="/admin/stats/new" size="sm">
          Nouveau chiffre
        </AdminLinkButton>
      </div>
      <p className="text-muted mb-6 text-sm">
        Affichés sur l&apos;accueil, la page Impact et la carte d&apos;identité.
        Chaque chiffre cite sa source.
      </p>

      <Card className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead>
            <tr className="border-b border-black/10">
              <th className="p-2 text-start">Valeur</th>
              <th className="p-2 text-start">Libellé</th>
              <th className="p-2 text-start">Type</th>
              <th className="p-2 text-start">Source</th>
              <th className="p-2 text-start">Actions</th>
            </tr>
          </thead>
          <tbody>
            {stats.map((stat) => (
              <tr key={stat.key} className="border-b border-black/5">
                <td className="p-2">
                  <bdi dir="ltr">{stat.value}</bdi>
                </td>
                <td className="p-2">{stat.label.fr}</td>
                <td className="p-2">
                  {stat.key.endsWith(CUMULATIVE_SUFFIX)
                    ? "Cumul depuis 2014"
                    : "Année"}
                </td>
                <td className="p-2">
                  {stat.source} ({stat.asOf})
                </td>
                <td className="p-2">
                  <div className="flex flex-wrap gap-2">
                    <AdminLinkButton
                      href={`/admin/stats/${stat.key}`}
                      size="sm"
                      variant="secondary"
                    >
                      Modifier
                    </AdminLinkButton>
                    <form action={deleteStat.bind(null, stat.key)}>
                      <ConfirmSubmitButton
                        confirmText={`Supprimer le chiffre "${stat.label.fr}" ?`}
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
        {stats.length === 0 && (
          <p className="text-muted p-4">Aucun chiffre pour le moment.</p>
        )}
      </Card>
    </div>
  );
}
