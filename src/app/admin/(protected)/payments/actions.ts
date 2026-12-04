"use server";

import { revalidatePath } from "next/cache";
import { getAdminDb } from "@/lib/firebase/admin";
import { requireAdmin } from "@/lib/security/require-role";
import { paymentSettingsSchema } from "@/lib/validation/schemas";
import { adminFormError } from "@/lib/admin/form-errors";
import { formBoolean, formString } from "@/lib/admin/form-data";
import {
  PAYMENT_SETTINGS_DOC,
  getPaymentConfig,
  readStoredPaymentSettings,
} from "@/lib/payments/config";
import { stripeKeyStatus } from "@/lib/payments/stripe-key";
import { providerFor } from "@/lib/payments/providers";
import type { AdminFormState } from "@/components/admin/AdminForm";

function paymentsDoc() {
  return getAdminDb()
    .collection(PAYMENT_SETTINGS_DOC.collection)
    .doc(PAYMENT_SETTINGS_DOC.id);
}

/** Pages whose donate form or progress bar depends on these settings. */
function revalidatePayments() {
  revalidatePath("/admin/payments");
  revalidatePath("/[locale]/donate", "layout");
  revalidatePath("/[locale]", "page");
}

const LIVE_KEY_ERROR =
  "Clé secrète : seules les clés de test Stripe (sk_test_… ou rk_test_…) sont acceptées. Les paiements réels ne sont pas autorisés pour ce prototype.";

/**
 * Saves the card payment settings. Secrets are write-only: a blank field
 * keeps the saved value, and saved values are never sent back to the page.
 */
export async function savePaymentSettings(
  _prevState: AdminFormState,
  data: FormData,
): Promise<AdminFormState> {
  const session = await requireAdmin();
  const existing = await readStoredPaymentSettings();

  const newKey = formString(data, "secretKey");
  if (newKey && stripeKeyStatus(newKey) !== "test") {
    return { error: LIVE_KEY_ERROR };
  }
  const newWebhookSecret = formString(data, "webhookSecret");
  if (newWebhookSecret && !/^whsec_[A-Za-z0-9]+$/.test(newWebhookSecret)) {
    return {
      error:
        "Secret du webhook : il commence par whsec_ (Stripe > Développeurs > Webhooks).",
    };
  }

  const provider =
    formString(data, "provider") === "stripe" ? "stripe" : "none";
  const cardEnabled = formBoolean(data, "cardEnabled");
  const secretKey = newKey || existing?.stripe?.secretKey;
  if (cardEnabled && provider === "stripe" && !secretKey) {
    return {
      error:
        "Ajoutez une clé secrète de test Stripe avant d'activer le paiement par carte.",
    };
  }

  const parsed = paymentSettingsSchema.safeParse({
    provider,
    cardEnabled,
    stripe: {
      secretKey,
      webhookSecret: newWebhookSecret || existing?.stripe?.webhookSecret,
      currency: formString(data, "currency").toLowerCase() || "mad",
    },
    updatedBy: session.uid,
    updatedAt: new Date(),
  });
  if (!parsed.success) return { error: adminFormError(parsed.error) };

  await paymentsDoc().set(parsed.data);
  revalidatePayments();
  return { success: true, notice: "Réglages de paiement enregistrés." };
}

/** Checks the saved (or environment) keys against the provider. */
export async function testPaymentConnection(): Promise<AdminFormState> {
  await requireAdmin();
  const config = await getPaymentConfig();
  const provider = providerFor(config);
  if (!provider) {
    return {
      error:
        config.stripe.keyStatus === "rejected"
          ? LIVE_KEY_ERROR
          : "Aucune clé de test Stripe n'est enregistrée.",
    };
  }
  const result = await provider.testConnection();
  return result.ok
    ? { success: true, notice: result.detail }
    : { error: result.detail };
}

/** Removes the admin settings; the STRIPE_* env vars apply again. */
export async function clearPaymentSettings() {
  await requireAdmin();
  await paymentsDoc().delete();
  revalidatePayments();
}
