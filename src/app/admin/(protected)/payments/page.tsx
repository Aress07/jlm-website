import { requireAdminPage } from "@/lib/security/require-role";
import {
  getPaymentConfig,
  readStoredPaymentSettings,
} from "@/lib/payments/config";
import { maskSecret } from "@/lib/payments/config-resolve";
import { absoluteUrl } from "@/lib/seo/site-url";
import { Card } from "@/components/ui/Card";
import { AdminForm } from "@/components/admin/AdminForm";
import { ConfirmSubmitButton } from "@/components/admin/ConfirmSubmitButton";
import { TextField } from "@/components/admin/TextField";
import {
  clearPaymentSettings,
  savePaymentSettings,
  testPaymentConnection,
} from "./actions";

const KEY_STATUS = {
  missing: "aucune",
  test: "clé de test",
  rejected: "refusée (pas une clé de test)",
} as const;

export default async function AdminPaymentsPage() {
  await requireAdminPage();
  const [config, stored] = await Promise.all([
    getPaymentConfig(),
    readStoredPaymentSettings(),
  ]);
  const webhookUrl = absoluteUrl("/api/webhooks/stripe");

  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="mb-2 text-2xl font-bold">Paiements par carte</h1>
        <p className="text-muted text-sm">
          Le paiement par carte passe par Stripe, en mode test uniquement :
          aucune vraie somme n&apos;est débitée. Le virement bancaire reste
          toujours proposé.
        </p>
      </div>

      <Card>
        <h2 className="mb-3 font-semibold">État actuel</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted">Paiement par carte</dt>
          <dd className="font-medium">
            {config.cardEnabled ? "Actif sur le site" : "Désactivé"}
          </dd>
          <dt className="text-muted">Prestataire</dt>
          <dd>{config.provider === "stripe" ? "Stripe" : "Aucun"}</dd>
          <dt className="text-muted">Clé secrète</dt>
          <dd>
            <bdi dir="ltr">{maskSecret(config.stripe.secretKey) ?? "—"}</bdi> (
            {KEY_STATUS[config.stripe.keyStatus]})
          </dd>
          <dt className="text-muted">Secret du webhook</dt>
          <dd>{config.stripe.webhookSecret ? "enregistré" : "manquant"}</dd>
          <dt className="text-muted">Devise</dt>
          <dd>{config.stripe.currency.toUpperCase()}</dd>
          <dt className="text-muted">Source</dt>
          <dd>
            {config.source === "admin"
              ? "cette page"
              : "variables d'environnement de l'hébergeur"}
          </dd>
        </dl>
        <div className="mt-4">
          <AdminForm
            action={testPaymentConnection}
            submitLabel="Tester la connexion"
          >
            {null}
          </AdminForm>
        </div>
      </Card>

      <Card>
        <h2 className="mb-1 font-semibold">Réglages</h2>
        <p className="text-muted mb-4 text-sm">
          Les clés se trouvent dans le tableau de bord Stripe, en mode test :
          Développeurs &gt; Clés API. Elles ne sont jamais réaffichées : laissez
          un champ vide pour garder la valeur enregistrée.
        </p>
        <AdminForm action={savePaymentSettings} submitLabel="Enregistrer">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="cardEnabled"
              defaultChecked={config.switchOn}
            />
            Proposer le paiement par carte aux donateurs
          </label>
          <div>
            <label
              className="mb-1 block text-sm font-medium"
              htmlFor="provider"
            >
              Prestataire
            </label>
            <select
              id="provider"
              name="provider"
              defaultValue={config.provider === "none" ? "none" : "stripe"}
              className="w-full rounded-md border border-black/10 p-3"
            >
              <option value="stripe">Stripe (mode test)</option>
              <option value="none">Aucun (virement uniquement)</option>
            </select>
          </div>
          <TextField
            name="secretKey"
            label="Clé secrète de test (sk_test_…)"
            type="password"
            ltr
            hint={
              stored?.stripe?.secretKey
                ? `Enregistrée : ${maskSecret(stored.stripe.secretKey)}. Laisser vide pour la garder.`
                : "Aucune clé enregistrée ici."
            }
          />
          <TextField
            name="webhookSecret"
            label="Secret du webhook (whsec_…)"
            type="password"
            ltr
            hint={`Dans Stripe > Développeurs > Webhooks, ajoutez l'adresse ${webhookUrl} avec l'événement checkout.session.completed, puis copiez son secret ici.`}
          />
          <TextField
            name="currency"
            label="Devise (code à 3 lettres)"
            defaultValue={config.stripe.currency}
            ltr
            hint="mad pour le dirham marocain."
          />
        </AdminForm>
      </Card>

      {stored && (
        <Card>
          <h2 className="mb-1 font-semibold">Supprimer ces réglages</h2>
          <p className="text-muted mb-3 text-sm">
            Efface les clés enregistrées ici. Les variables d&apos;environnement
            de l&apos;hébergeur s&apos;appliquent alors de nouveau.
          </p>
          <form action={clearPaymentSettings}>
            <ConfirmSubmitButton
              confirmText="Supprimer les réglages de paiement enregistrés ?"
              size="sm"
              variant="danger"
            >
              Supprimer les réglages
            </ConfirmSubmitButton>
          </form>
        </Card>
      )}
    </div>
  );
}
