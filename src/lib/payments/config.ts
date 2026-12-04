import "server-only";
import { cache } from "react";
import { hasDatabase } from "@/lib/firebase/mode";
import { adminDb } from "@/lib/firebase/lazy";
import { paymentSettingsSchema } from "@/lib/validation/schemas";
import {
  resolvePaymentConfig,
  type PaymentConfig,
  type StoredPaymentSettings,
} from "@/lib/payments/config-resolve";

export const PAYMENT_SETTINGS_DOC = { collection: "secrets", id: "payments" };

/** The admin-saved settings, or null (none saved, or no database). */
export async function readStoredPaymentSettings(): Promise<StoredPaymentSettings | null> {
  if (!hasDatabase()) return null;
  try {
    const doc = await (
      await adminDb()
    )
      .collection(PAYMENT_SETTINGS_DOC.collection)
      .doc(PAYMENT_SETTINGS_DOC.id)
      .get();
    if (!doc.exists) return null;
    const parsed = paymentSettingsSchema.safeParse(doc.data());
    if (!parsed.success) {
      console.error("[payments] secrets/payments is invalid; using env vars");
      return null;
    }
    return parsed.data;
  } catch (error) {
    console.error("[payments] Could not read payment settings:", error);
    return null;
  }
}

/** Effective card payment configuration, once per request. */
export const getPaymentConfig = cache(async (): Promise<PaymentConfig> => {
  const stored = await readStoredPaymentSettings();
  return resolvePaymentConfig(stored, {
    STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
    STRIPE_CURRENCY: process.env.STRIPE_CURRENCY,
  });
});
