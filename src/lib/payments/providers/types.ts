/**
 * A card payment provider (Stripe today; CMI or PayPal could follow). The
 * donation flow only talks to this interface; which provider is used, and
 * with which keys, is chosen in /admin/payments.
 */
export type CheckoutRequest = {
  amountMAD: number;
  email?: string;
  reference: string;
  campaignSlug: string;
  locale: string;
  /** Site origin for the return URLs, e.g. https://jlm.example.org */
  origin: string;
  /** Stored on the provider's payment, read back by the webhook. */
  metadata: Record<string, string>;
  /** Same key twice returns the same checkout (double-submitted form). */
  idempotencyKey?: string;
};

export type CheckoutSession = {
  /** Provider's id for this checkout, kept on the pledge. */
  sessionId: string;
  /** Hosted payment page the donor is sent to. */
  url: string;
};

export type ConnectionCheck =
  { ok: true; detail: string } | { ok: false; detail: string };

export interface CardPaymentProvider {
  id: "stripe";
  label: string;
  createCheckout(request: CheckoutRequest): Promise<CheckoutSession>;
  /** Paid totals per campaign slug, in MAD (no-database mode progress). */
  paidTotalsByCampaign(): Promise<Record<string, number>>;
  /** Called from the admin to confirm the keys work. */
  testConnection(): Promise<ConnectionCheck>;
}
