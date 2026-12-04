import "server-only";
import { getPaymentConfig } from "@/lib/payments/config";
import type { PaymentConfig } from "@/lib/payments/config-resolve";
import { stripeProvider } from "@/lib/payments/providers/stripe";
import type { CardPaymentProvider } from "@/lib/payments/providers/types";

/** The provider for a configuration, ignoring the on/off switch. */
export function providerFor(config: PaymentConfig): CardPaymentProvider | null {
  if (config.provider === "stripe" && config.stripe.keyStatus === "test") {
    return stripeProvider(config);
  }
  return null;
}

/** The active card provider, or null when card payments are off. */
export async function getCardProvider(): Promise<CardPaymentProvider | null> {
  const config = await getPaymentConfig();
  return config.cardEnabled ? providerFor(config) : null;
}
