import "server-only";
import Stripe from "stripe";
import { getPaymentConfig } from "@/lib/payments/config";

/**
 * Card payments are test-mode only (docs/DECISIONS.md: no merchant
 * agreement, and Stripe does not pay out to Moroccan bank accounts). The
 * configuration comes from /admin/payments (Firestore `secrets/payments`)
 * or, failing that, the STRIPE_* environment variables. Only Stripe *test*
 * keys enable card payments; anything else leaves bank transfer only.
 */
let warnedAboutRejectedKey = false;

export async function isCardPaymentsEnabled(): Promise<boolean> {
  const config = await getPaymentConfig();
  if (config.stripe.keyStatus === "rejected" && !warnedAboutRejectedKey) {
    warnedAboutRejectedKey = true;
    // Never log the key itself.
    console.error(
      `[payments] The Stripe key from ${config.source === "admin" ? "/admin/payments" : "STRIPE_SECRET_KEY"} is not a test key (sk_test_/rk_test_). Card payments stay disabled: live payments are not approved (docs/DECISIONS.md).`,
    );
  }
  return config.cardEnabled;
}

/** One client per key, so changing the key in the admin takes effect. */
const clients = new Map<string, Stripe>();

export function stripeClientFor(secretKey: string): Stripe {
  let client = clients.get(secretKey);
  if (!client) {
    client = new Stripe(secretKey);
    clients.set(secretKey, client);
  }
  return client;
}

export async function getStripeClient(): Promise<Stripe> {
  const config = await getPaymentConfig();
  if (config.stripe.keyStatus === "missing") {
    throw new Error("No Stripe key is configured");
  }
  if (config.stripe.keyStatus === "rejected") {
    throw new Error(
      "The Stripe key is not a test key; live payments are disabled",
    );
  }
  return stripeClientFor(config.stripe.secretKey!);
}
