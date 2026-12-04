import { Card } from "@/components/ui/Card";
import { AdminLinkButton } from "@/components/admin/AdminLinkButton";

/**
 * 403 screen for admin-only pages (campaigns, pledges, settings), rendered
 * inside the protected layout so the admin menu stays visible. Triggered by
 * `requireAdminPage()` in src/lib/security/require-role.ts.
 */
export default function AdminForbidden() {
  return (
    <Card className="max-w-lg">
      <p className="text-muted mb-2 text-sm font-semibold">Erreur 403</p>
      <h1 className="mb-3 text-2xl font-bold">
        Accès réservé aux administrateurs
      </h1>
      <p className="mb-6">
        Votre compte a le rôle éditeur. Les campagnes, les promesses de don et
        les réglages sont gérés par les administrateurs. Si vous avez besoin de
        cet accès, demandez-le à un administrateur du bureau.
      </p>
      <AdminLinkButton href="/admin" size="sm">
        Retour au tableau de bord
      </AdminLinkButton>
    </Card>
  );
}
