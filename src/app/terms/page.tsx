import type { Metadata } from "next";
import p from "@/components/Page.module.css";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Booking Terms",
  alternates: { canonical: "/terms" },
};

// DRAFT terms. Ed to confirm the refund window and any rules before launch.
export default function Terms() {
  return (
    <>
      <section className={`wrap ${p.head}`}>
        <p className="eyebrow">The small print</p>
        <h1 className={p.title}>Booking terms</h1>
      </section>
      <section className={`light ${p.body}`}>
        <div className={`wrap ${p.prose}`}>
          <h2>Payment</h2>
          <p>Sessions, weekends and workshops are paid in full when booked, through Stripe. Your place is confirmed once payment succeeds.</p>
          <h2>Moving or cancelling</h2>
          <p>Cancel 48 hours or more before a session, group weekend or workshop and you get 100% of your money back. Inside 48 hours the fee is non-refundable, though we will try to move you if another slot is free, and you can pass your place to someone else.</p>
          <h2>If we cancel</h2>
          <p>If we ever have to cancel, you choose between a full refund and a new time.</p>
          <h2>Contact</h2>
          <p>Email <a href={`mailto:${site.email}`}>{site.email}</a> for anything to do with a booking.</p>
        </div>
      </section>
    </>
  );
}
