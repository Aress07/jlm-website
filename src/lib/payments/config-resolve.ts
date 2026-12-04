import {
  stripeKeyStatus,
  type StripeKeyStatus,
} from "@/lib/payments/stripe-key";

/**
 * Card payment configuration, set by an admin in /admin/payments and stored
 * in Firestore `secrets/payments` (server-only: no client can read it), with
 * the environment variables as fallback (no-database mode, or before an
 * admin has saved anything). Pure, so it can be unit tested.
 */
export const PAYMENT_PROVIDERS = ["stripe"] as const;
export type PaymentProviderId = (typeof PAYMENT_PROVIDERS)[number];

export type StoredPaymentSettings = {
  provider: PaymentProviderId | "none";
  cardEnabled: boolean;
  stripe?: {
    secretKey?: string;
    webhookSecret?: string;
    currency?: string;
  };
};

export type PaymentConfig = {
  /** Where the settings came from. */
  source: "admin" | "env";
  provider: PaymentProviderId | "none";
  /** The admin's on/off switch (env: on when a key is set). */
  switchOn: boolean;
  /** Effective: switch on, provider chosen, and a valid test key. */
  cardEnabled: boolean;
  stripe: {
    secretKey?: string;
    webhookSecret?: string;
    currency: string;
    keyStatus: StripeKeyStatus;
  };
};

type PaymentEnv = {
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  STRIPE_CURRENCY?: string;
};

const DEFAULT_CURRENCY = "mad";

export function resolvePaymentConfig(
  stored: StoredPaymentSettings | null,
  env: PaymentEnv,
): PaymentConfig {
  if (stored) {
    const secretKey = stored.stripe?.secretKey?.trim() || undefined;
    const keyStatus = stripeKeyStatus(secretKey);
    return {
      source: "admin",
      provider: stored.provider,
      switchOn: stored.cardEnabled,
      cardEnabled:
        stored.cardEnabled &&
        stored.provider === "stripe" &&
        keyStatus === "test",
      stripe: {
        secretKey,
        webhookSecret: stored.stripe?.webhookSecret?.trim() || undefined,
        currency: (stored.stripe?.currency || DEFAULT_CURRENCY).toLowerCase(),
        keyStatus,
      },
    };
  }

  const secretKey = env.STRIPE_SECRET_KEY?.trim() || undefined;
  const keyStatus = stripeKeyStatus(secretKey);
  return {
    source: "env",
    provider: secretKey ? "stripe" : "none",
    switchOn: Boolean(secretKey),
    cardEnabled: keyStatus === "test",
    stripe: {
      secretKey,
      webhookSecret: env.STRIPE_WEBHOOK_SECRET?.trim() || undefined,
      currency: (env.STRIPE_CURRENCY || DEFAULT_CURRENCY).toLowerCase(),
      keyStatus,
    },
  };
}

/** "sk_test_…a1b2": enough to recognise a key, never enough to use it. */
export function maskSecret(secret: string | undefined): string | null {
  if (!secret) return null;
  const prefix = secret.match(/^[a-z]+_(test|live)_/)?.[0] ?? "";
  return `${prefix}…${secret.slice(-4)}`;
}
