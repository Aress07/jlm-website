import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/security/require-role";
import { partnerSchema } from "@/lib/validation/schemas";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AdminLinkButton } from "@/components/admin/AdminLinkButton";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { deletePartner, setPartnerPublished } from "./actions";

const TIER_LABELS = {
  institutional: "Institutionnel",
  sponsor: "Sponsor",
  supplier: "Fournisseur",
} as const;

export default async function AdminPartnersPage() {
  await requireAdminPage();
  const snapshot = await getAdminDb()
    .collection("partners")
    .orderBy("order", "asc")
    .get();
  const partners = snapshot.docs
    .map((doc) => partnerSchema.safeParse(doc.data()))
    .filter((r) => r.success)
    .map((r) => r.data);

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Partenaires</h1>
        <AdminLinkButton href="/admin/partners/new" size="sm">
          Nouveau partenaire
        </AdminLinkButton>
      </div>
      <p className="text-muted mb-6 text-sm">
        Affichés sur la page Partenaires une fois publiés. N&apos;ajouter un
        partenaire qu&apos;avec son accord.
      </p>

      <Card className="overflow-x-auto">
        <table className="w-full text-start text-sm">
          <thead>
            <tr className="border-b border-black/10">
              <th className="p-2 text-start">Nom</th>
              <th className="p-2 text-start">Catégorie</th>
              <th className="p-2 text-start">Statut</th>
              <th className="p-2 text-start">Actions</th>
            </tr>
          </thead>
          <tbody>
            {partners.map((partner) => (
              <tr key={partner.id} className="border-b border-black/5">
                <td className="p-2">{partner.name}</td>
                <td className="p-2">{TIER_LABELS[partner.tier]}</td>
                <td className="p-2">
                  {partner.published ? "Publié" : "Brouillon"}
                </td>
                <td className="p-2">
                  <div className="flex flex-wrap gap-2">
                    <AdminLinkButton
                      href={`/admin/partners/${partner.id}`}
                      size="sm"
                      variant="secondary"
                    >
                      Modifier
                    </AdminLinkButton>
                    <form
                      action={setPartnerPublished.bind(
                        null,
                        partner.id,
                        !partner.published,
                      )}
                    >
                      <Button type="submit" size="sm" variant="secondary">
                        {partner.published ? "Dépublier" : "Publier"}
                      </Button>
                    </form>
                    <form action={deletePartner.bind(null, partner.id)}>
                      <ConfirmSubmitButton
                        confirmText={`Supprimer le partenaire "${partner.name}" ?`}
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
        {partners.length === 0 && (
          <p className="text-muted p-4">Aucun partenaire pour le moment.</p>
        )}
      </Card>
    </div>
  );
}
