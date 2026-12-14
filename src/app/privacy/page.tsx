import type { Metadata } from "next";
import p from "@/components/Page.module.css";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy",
  alternates: { canonical: "/privacy" },
};

export default function Privacy() {
  return (
    <>
      <section className={`wrap ${p.head}`}>
        <p className="eyebrow">The small print</p>
        <h1 className={p.title}>Privacy</h1>
      </section>
      <section className={`light ${p.body}`}>
        <div className={`wrap ${p.prose}`}>
          <h2>What we keep</h2>
          <p>When you book, we store your name, email, phone number if given, your booking and any notes you add. We use them to run your session and contact you about it. Nothing else.</p>
          <h2>Payments</h2>
          <p>Payments are handled by Stripe. We never see or store your card details.</p>
          <h2>Who else sees it</h2>
          <p>Booking data is stored in a Postgres database run by Neon (EU region) and the site is hosted on Vercel. We do not sell or share your details, and we do not use advertising trackers.</p>
          <h2>Your rights</h2>
          <p>Under UK GDPR you can ask to see, correct or delete your data at any time. Email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
          <p>{site.legalName}, {site.address.locality}, {site.address.region}.</p>
        </div>
      </section>
    </>
  );
}
