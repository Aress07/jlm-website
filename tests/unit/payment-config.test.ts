import { describe, expect, it } from "vitest";
import {
  maskSecret,
  resolvePaymentConfig,
} from "@/lib/payments/config-resolve";

// Format fixtures, built from parts so no key-shaped string is committed.
const TEST_KEY = ["sk", "test", "51AbCdEf1234"].join("_");
const LIVE_KEY = ["sk", "live", "51AbCdEf1234"].join("_");

describe("resolvePaymentConfig", () => {
  it("falls back to the environment when the admin saved nothing", () => {
    const config = resolvePaymentConfig(null, {
      STRIPE_SECRET_KEY: TEST_KEY,
      STRIPE_WEBHOOK_SECRET: "whsec_abc",
    });
    expect(config).toMatchObject({
      source: "env",
      provider: "stripe",
      cardEnabled: true,
      stripe: {
        secretKey: TEST_KEY,
        webhookSecret: "whsec_abc",
        currency: "mad",
      },
    });
  });

  it("has card payments off with no key anywhere", () => {
    const config = resolvePaymentConfig(null, {});
    expect(config.provider).toBe("none");
    expect(config.cardEnabled).toBe(false);
    expect(config.stripe.keyStatus).toBe("missing");
  });

  it("uses the admin settings over the environment", () => {
    const config = resolvePaymentConfig(
      {
        provider: "stripe",
        cardEnabled: true,
        stripe: { secretKey: "rk_test_99", currency: "EUR" },
      },
      { STRIPE_SECRET_KEY: TEST_KEY },
    );
    expect(config.source).toBe("admin");
    expect(config.stripe.secretKey).toBe("rk_test_99");
    expect(config.stripe.currency).toBe("eur");
    expect(config.cardEnabled).toBe(true);
  });

  it("respects the admin switch and the provider choice", () => {
    const off = resolvePaymentConfig(
      {
        provider: "stripe",
        cardEnabled: false,
        stripe: { secretKey: TEST_KEY },
      },
      {},
    );
    expect(off.cardEnabled).toBe(false);
    expect(off.switchOn).toBe(false);
    const none = resolvePaymentConfig(
      { provider: "none", cardEnabled: true, stripe: { secretKey: TEST_KEY } },
      {},
    );
    expect(none.cardEnabled).toBe(false);
  });

  it("never enables live keys, from the admin or the environment", () => {
    for (const config of [
      resolvePaymentConfig(
        {
          provider: "stripe",
          cardEnabled: true,
          stripe: { secretKey: LIVE_KEY },
        },
        {},
      ),
      resolvePaymentConfig(null, { STRIPE_SECRET_KEY: LIVE_KEY }),
    ]) {
      expect(config.stripe.keyStatus).toBe("rejected");
      expect(config.cardEnabled).toBe(false);
    }
  });

  it("does not let an admin setting without a key fall back to the env key", () => {
    const config = resolvePaymentConfig(
      { provider: "stripe", cardEnabled: true },
      { STRIPE_SECRET_KEY: TEST_KEY },
    );
    expect(config.stripe.secretKey).toBeUndefined();
    expect(config.cardEnabled).toBe(false);
  });
});

describe("maskSecret", () => {
  it("keeps only the kind of key and its last 4 characters", () => {
    expect(maskSecret(TEST_KEY)).toBe("sk_test_…1234");
    expect(maskSecret("whsec_abcdef9876")).toBe("…9876");
    expect(maskSecret(undefined)).toBeNull();
  });
});
