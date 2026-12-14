import type { Metadata } from "next";
import { Suspense } from "react";
import { ButtonLink } from "@/components/Button";
import p from "@/components/Page.module.css";
import { getClass } from "@/content/classes";
import { db } from "@/lib/db";
import { stripe } from "@/lib/stripe";
import { fmtLongDate, fmtTime } from "@/lib/time";

export const metadata: Metadata = {
  title: "Booked",
  robots: { index: false, follow: false },
};

async function lookup(sessionId?: string) {
  const pay = stripe();
  const client = db();
  if (!sessionId || !pay || !client) return null;
  try {
    const session = await pay.checkout.sessions.retrieve(sessionId);
    if (session.payment_status !== "paid") return null;
    const [row] = await client`
      select class_slug, starts_at, customer_name from bookings
      where id = ${session.metadata?.bookingId ?? ""}`;
    return row as { class_slug: string; starts_at: string; customer_name: string } | undefined;
  } catch {
    return null;
  }
}

export default function Confirmed(props: PageProps<"/book/confirmed">) {
  return (
    <Suspense fallback={<section className={`wrap ${p.head}`} style={{ minHeight: "70vh" }} />}>
      <ConfirmedInner {...props} />
    </Suspense>
  );
}

async function ConfirmedInner({ searchParams }: PageProps<"/book/confirmed">) {
  const sid = (await searchParams).session_id;
  const b = await lookup(typeof sid === "string" ? sid : undefined);
  const cls = b ? getClass(b.class_slug) : null;
  const when = b ? new Date(b.starts_at) : null;
  return (
    <section className={`wrap ${p.head}`} style={{ minHeight: "70vh" }}>
      <p className="eyebrow">Booked</p>
      <h1 className={p.title}>
        {b ? <>See you {when && <em>{fmtLongDate(when)}.</em>}</> : <>You are <em>in.</em></>}
      </h1>
      <p className={p.lede}>
        {b && cls && when
          ? `${cls.name} at ${fmtTime(when)}. A receipt is on its way to your inbox, and we will be in touch beforehand with directions and anything worth preparing.`
          : "Payment received. Your receipt and confirmation are on their way to your inbox."}
      </p>
      <div style={{ marginTop: "2.5rem" }}>
        <ButtonLink href="/">Back to the site</ButtonLink>
      </div>
    </section>
  );
}
