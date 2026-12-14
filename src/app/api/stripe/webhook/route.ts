import type Stripe from "stripe";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  const pay = stripe();
  const client = db();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!pay || !client || !secret) return new Response("Not configured", { status: 503 });

  let event: Stripe.Event;
  try {
    event = pay.webhooks.constructEvent(
      await req.text(),
      req.headers.get("stripe-signature") ?? "",
      secret,
    );
  } catch {
    return new Response("Bad signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const s = event.data.object;
    if (s.payment_status === "paid") {
      const { error } = await client
        .from("bookings")
        .update({
          status: "confirmed",
          confirmed_at: new Date().toISOString(),
          hold_expires_at: null,
          stripe_payment_intent: typeof s.payment_intent === "string" ? s.payment_intent : null,
        })
        .eq("id", s.metadata?.bookingId ?? s.client_reference_id ?? "");
      if (error) return new Response("DB error", { status: 500 });
    }
  }

  if (event.type === "checkout.session.expired") {
    const s = event.data.object;
    await client
      .from("bookings")
      .update({ status: "expired" })
      .eq("id", s.metadata?.bookingId ?? "")
      .eq("status", "pending");
  }

  return new Response("ok");
}
