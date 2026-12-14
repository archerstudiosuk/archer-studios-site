import { z } from "zod";
import { getClass, formatDuration } from "@/content/classes";
import { site } from "@/content/site";
import { eventAvailability, slotAvailability } from "@/lib/availability";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { fmtLongDate, fmtTime } from "@/lib/time";

const Body = z.object({
  classSlug: z.string(),
  start: z.string().optional(), // slot classes
  cohortId: z.string().optional(), // courses
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  address: z.string().trim().max(300).optional().default(""),
  notes: z.string().trim().max(1500).optional().default(""),
});

const HOLD_MINUTES = 30;

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "Check your details and try again." }, { status: 400 });
  }
  const b = parsed.data;
  const cls = getClass(b.classSlug);
  const notes = [b.address && `Address: ${b.address}`, b.notes].filter(Boolean).join("\n");
  if (!cls) return Response.json({ error: "That class no longer exists." }, { status: 404 });
  if (cls.kind === "slot" && cls.needsAddress && b.address.length < 5) {
    return Response.json({ error: "Add the address we are coming to." }, { status: 400 });
  }

  const client = db();
  const pay = stripe();
  if (!client || !pay) {
    return Response.json(
      { error: "Online booking opens soon. Email us and we will hold your spot." },
      { status: 503 },
    );
  }

  let starts: string, ends: string, label: string;
  let bookingId: string;
  try {
    if (cls.kind === "slot") {
      const days = await slotAvailability(cls);
      const slot = days.flatMap((d) => d.slots).find((s) => s.start === b.start);
      if (!slot) return Response.json({ error: "That time has just gone. Pick another." }, { status: 409 });
      starts = slot.start;
      ends = slot.end;
      const d = new Date(starts);
      label = `${fmtLongDate(d)}, ${fmtTime(d)} (${formatDuration(cls.durationMinutes)})`;
      const { data, error } = await client.rpc("reserve_slot", {
        p_class_slug: cls.slug,
        p_starts: starts,
        p_ends: ends,
        p_name: b.name,
        p_email: b.email,
        p_phone: b.phone,
        p_notes: notes,
        p_amount: cls.pricePence,
        p_hold_minutes: HOLD_MINUTES + 5, // outlives the Stripe session
      });
      if (error) throw error;
      bookingId = data as string;
    } else {
      const instances = await eventAvailability(cls);
      const cohort = instances.find((c) => c.id === b.cohortId);
      if (!cohort || cohort.seatsLeft < 1) {
        return Response.json({ error: "That date is full. Try the next one." }, { status: 409 });
      }
      starts = cohort.sessions[0];
      const last = new Date(cohort.sessions[cohort.sessions.length - 1]);
      ends = new Date(last.getTime() + cls.durationMinutes * 60000).toISOString();
      label = `${cohort.title ? `${cohort.title}, ` : ""}${cohort.sessions.map((x) => fmtLongDate(new Date(x))).join(" and ")}, from ${fmtTime(new Date(starts))}`;
      const { data, error } = await client.rpc("reserve_seat", {
        p_class_slug: cls.slug,
        p_cohort: cohort.id,
        p_capacity: cls.capacity,
        p_starts: starts,
        p_ends: ends,
        p_name: b.name,
        p_email: b.email,
        p_phone: b.phone,
        p_notes: notes,
        p_amount: cls.pricePence,
        p_hold_minutes: HOLD_MINUTES + 5, // outlives the Stripe session
      });
      if (error) throw error;
      bookingId = data as string;
    }
  } catch (e) {
    const msg = String((e as { message?: string })?.message ?? e);
    if (msg.includes("slot_taken") || msg.includes("cohort_full")) {
      return Response.json({ error: "Someone beat you to it. Pick another time." }, { status: 409 });
    }
    console.error(e);
    return Response.json({ error: "Something went wrong. Try again in a moment." }, { status: 500 });
  }

  const origin = req.headers.get("origin") ?? site.url;
  try {
    const session = await pay.checkout.sessions.create({
      mode: "payment",
      customer_email: b.email,
      client_reference_id: bookingId,
      metadata: { bookingId, classSlug: cls.slug },
      payment_intent_data: {
        metadata: { bookingId, classSlug: cls.slug },
        description: `${cls.name}: ${label}`,
      },
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: site.currency,
            unit_amount: cls.pricePence,
            product_data: { name: `${site.name} ${cls.name}`, description: label },
          },
        },
      ],
      expires_at: Math.floor(Date.now() / 1000) + HOLD_MINUTES * 60,
      success_url: `${origin}/book/confirmed?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/book/${cls.slug}?cancelled=${bookingId}`,
    });
    await client.from("bookings").update({ stripe_session_id: session.id }).eq("id", bookingId);
    return Response.json({ url: session.url });
  } catch (e) {
    console.error(e);
    await client.from("bookings").update({ status: "expired" }).eq("id", bookingId);
    return Response.json({ error: "Payment could not start. Try again." }, { status: 502 });
  }
}
