import "server-only";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getPaymentConfig } from "@/lib/payments/config";
import { stripeClientFor } from "@/lib/payments/stripe";
import { revalidatePath } from "next/cache";
import { hasDatabase } from "@/lib/firebase/mode";

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");
  // Keys and webhook secret from /admin/payments, or the STRIPE_* env vars.
  const config = await getPaymentConfig();
  const webhookSecret = config.stripe.webhookSecret;
  if (
    !signature ||
    !webhookSecret ||
    config.provider !== "stripe" ||
    config.stripe.keyStatus !== "test"
  ) {
    return NextResponse.json(
      { error: "Webhook not configured" },
      { status: 400 },
    );
  }

  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = stripeClientFor(config.stripe.secretKey!).webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret,
    );
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    if (hasDatabase()) {
      // Loaded only with a database (see src/lib/firebase/lazy.ts).
      const { reconcileCheckoutSession } =
        await import("@/lib/payments/reconcile");
      await reconcileCheckoutSession(
        event.data.object as Stripe.Checkout.Session,
      );
    } else {
      // No-database mode: Stripe is the record; just refresh campaign pages
      // so the progress bar (read from Stripe) updates right away.
      revalidatePath("/[locale]/donate", "layout");
    }
  }

  return NextResponse.json({ received: true });
}
