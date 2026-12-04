import { notFound, redirect } from "next/navigation";
import { getAdminAuth } from "@/lib/firebase/admin";
import { requireAdminPage } from "@/lib/security/require-role";
import { ROLE_LABELS, toAdminUserRow } from "@/lib/admin/users";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { AdminForm } from "@/components/admin/AdminForm";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import {
  deleteUser,
  sendPasswordLink,
  setUserDisabled,
  setUserRole,
} from "../actions";

export default async function ManageUserPage({
  params,
}: {
  params: Promise<{ uid: string }>;
}) {
  const session = await requireAdminPage();
  const { uid } = await params;
  // Admins manage their own account through another admin (no self-lockout).
  if (uid === session.uid) redirect("/admin/users");

  let user;
  try {
    user = toAdminUserRow(await getAdminAuth().getUser(uid));
  } catch {
    notFound();
  }

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">
          <bdi dir="ltr">{user.email}</bdi>
        </h1>
        <p className="text-muted text-sm">
          {user.role ? ROLE_LABELS[user.role] : "Aucun accès"} ·{" "}
          {user.disabled ? "Désactivé" : "Actif"}
        </p>
      </div>

      <Card>
        <h2 className="mb-3 font-semibold">Rôle</h2>
        <AdminForm
          action={setUserRole.bind(null, uid)}
          submitLabel="Changer le rôle"
        >
          <label className="sr-only" htmlFor="role">
            Rôle
          </label>
          <select
            id="role"
            name="role"
            defaultValue={user.role ?? "none"}
            className="w-full rounded-md border border-black/10 p-3"
          >
            <option value="editor">Éditeur</option>
            <option value="admin">Administrateur</option>
            <option value="none">Aucun accès (le compte est conservé)</option>
          </select>
        </AdminForm>
      </Card>

      <Card>
        <h2 className="mb-1 font-semibold">Mot de passe</h2>
        <p className="text-muted mb-3 text-sm">
          Envoie un lien pour choisir un nouveau mot de passe.
        </p>
        <AdminForm
          action={sendPasswordLink.bind(null, uid)}
          submitLabel="Créer un lien de mot de passe"
        >
          {null}
        </AdminForm>
      </Card>

      <Card>
        <h2 className="mb-1 font-semibold">Accès</h2>
        <p className="text-muted mb-3 text-sm">
          Un compte désactivé ne peut plus se connecter ; il peut être réactivé
          plus tard.
        </p>
        <div className="flex flex-wrap gap-2">
          <form action={setUserDisabled.bind(null, uid, !user.disabled)}>
            <Button type="submit" size="sm" variant="secondary">
              {user.disabled ? "Réactiver le compte" : "Désactiver le compte"}
            </Button>
          </form>
          <form action={deleteUser.bind(null, uid)}>
            <ConfirmSubmitButton
              confirmText={`Supprimer définitivement le compte ${user.email} ?`}
              size="sm"
              variant="danger"
            >
              Supprimer le compte
            </ConfirmSubmitButton>
          </form>
        </div>
      </Card>
    </div>
  );
}
