import { getAdminAuth } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/security/require-role";
import { ROLE_LABELS, toAdminUserRow } from "@/lib/admin/users";
import { Card } from "@/components/ui/Card";
import { AdminForm } from "@/components/admin/AdminForm";
import { AdminLinkButton } from "@/components/admin/AdminLinkButton";
import { TextField } from "@/components/admin/TextField";
import { createUser } from "./actions";

export default async function AdminUsersPage() {
  const session = await requireAdminPage();
  const { users } = await getAdminAuth().listUsers(1000);
  const rows = users
    .map(toAdminUserRow)
    .sort((a, b) => a.email.localeCompare(b.email));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="mb-2 text-2xl font-bold">Utilisateurs</h1>
        <p className="text-muted mb-6 text-sm">
          Un compte par personne, jamais partagé. Retirez l&apos;accès dès
          qu&apos;une personne quitte le bureau ou l&apos;équipe.
        </p>

        <Card className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead>
              <tr className="border-b border-black/10">
                <th className="p-2 text-start">Email</th>
                <th className="p-2 text-start">Rôle</th>
                <th className="p-2 text-start">Statut</th>
                <th className="p-2 text-start">Dernière connexion</th>
                <th className="p-2 text-start">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((user) => (
                <tr key={user.uid} className="border-b border-black/5">
                  <td className="p-2">
                    <bdi dir="ltr">{user.email}</bdi>
                    {user.uid === session.uid && (
                      <span className="text-muted ms-2 text-xs">(vous)</span>
                    )}
                  </td>
                  <td className="p-2">
                    {user.role ? ROLE_LABELS[user.role] : "Aucun accès"}
                  </td>
                  <td className="p-2">
                    {user.disabled ? "Désactivé" : "Actif"}
                  </td>
                  <td className="p-2">
                    <bdi dir="ltr">
                      {user.lastSignIn
                        ? new Date(user.lastSignIn).toLocaleDateString("fr-FR")
                        : "Jamais"}
                    </bdi>
                  </td>
                  <td className="p-2">
                    {user.uid !== session.uid && (
                      <AdminLinkButton
                        href={`/admin/users/${user.uid}`}
                        size="sm"
                        variant="secondary"
                      >
                        Gérer
                      </AdminLinkButton>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <div>
        <h2 className="mb-4 text-xl font-bold">Ajouter un utilisateur</h2>
        <Card className="max-w-2xl">
          <AdminForm action={createUser} submitLabel="Créer le compte">
            <TextField name="email" label="Email" type="email" required ltr />
            <div>
              <label className="mb-1 block text-sm font-medium" htmlFor="role">
                Rôle
              </label>
              <select
                id="role"
                name="role"
                defaultValue="editor"
                className="w-full rounded-md border border-black/10 p-3"
              >
                <option value="editor">
                  Éditeur : actualités, projets, plateformes, chiffres
                </option>
                <option value="admin">
                  Administrateur : tout, y compris dons, réglages et comptes
                </option>
              </select>
            </div>
            <p className="text-muted text-sm">
              La personne reçoit un lien pour choisir son mot de passe. Personne
              d&apos;autre ne le connaît.
            </p>
          </AdminForm>
        </Card>
      </div>
    </div>
  );
}
