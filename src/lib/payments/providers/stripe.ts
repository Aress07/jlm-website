import "server-only";
import type Stripe from "stripe";
import type { PaymentConfig } from "@/lib/payments/config-resolve";
import { stripeClientFor } from "@/lib/payments/stripe";
import { sumPaidByCampaign } from "@/lib/payments/stripe-totals";
import type { CardPaymentProvider } from "@/lib/payments/providers/types";

/** Safety cap: a student association will not exceed this per campaign. */
const MAX_SESSIONS = 2000;

export function stripeProvider(config: PaymentConfig): CardPaymentProvider {
  const stripe = stripeClientFor(config.stripe.secretKey!);
  const currency = config.stripe.currency;

  return {
    id: "stripe",
    label: "Stripe",

    async createCheckout(request) {
      const session = await stripe.checkout.sessions.create(
        {
          mode: "payment",
          allowed_payment_method_types: ["card"],
          customer_email: request.email,
          line_items: [
            {
              quantity: 1,
              price_data: {
                currency,
                unit_amount: Math.round(request.amountMAD * 100),
                product_data: { name: `JLM ENSAM — ${request.reference}` },
              },
            },
          ],
          success_url: `${request.origin}/${request.locale}/donate/thanks?ref=${encodeURIComponent(request.reference)}&campaign=${encodeURIComponent(request.campaignSlug)}&method=card`,
          cancel_url: `${request.origin}/${request.locale}/donate/${request.campaignSlug}`,
          metadata: request.metadata,
          payment_intent_data: { metadata: request.metadata },
        },
        request.idempotencyKey
          ? { idempotencyKey: request.idempotencyKey }
          : undefined,
      );
      if (!session.url) throw new Error("Stripe returned no checkout URL");
      return { sessionId: session.id, url: session.url };
    },

    async paidTotalsByCampaign() {
      const sessions: Stripe.Checkout.Session[] = [];
      for await (const session of stripe.checkout.sessions.list({
        status: "complete",
        limit: 100,
      })) {
        sessions.push(session);
        if (sessions.length >= MAX_SESSIONS) break;
      }
      return sumPaidByCampaign(sessions, currency);
    },

    async testConnection() {
      try {
        const balance = await stripe.balance.retrieve();
        if (balance.livemode) {
          return {
            ok: false,
            detail: "Cette clé est une clé réelle (live) : refusée.",
          };
        }
        const currencies = balance.available.map((b) =>
          b.currency.toUpperCase(),
        );
        return {
          ok: true,
          detail: `Connexion réussie (mode test). Devises du compte : ${currencies.join(", ") || "aucune"}.`,
        };
      } catch (error) {
        const message =
          (error as { type?: string }).type === "StripeAuthenticationError"
            ? "clé refusée par Stripe (invalide ou révoquée)"
            : "Stripe injoignable";
        return { ok: false, detail: `Échec de la connexion : ${message}.` };
      }
    },
  };
}
