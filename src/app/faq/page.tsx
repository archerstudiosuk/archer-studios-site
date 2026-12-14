import type { Metadata } from "next";
import { Crumbs } from "@/components/Crumbs";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import p from "@/components/Page.module.css";
import { faq } from "@/content/faq";
import { site } from "@/content/site";
import { faqSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Questions About Music Production Lessons",
  description:
    "Software, experience, equipment, payment, cancellations and where to find us. Everything to know before booking a production lesson in Salisbury.",
  alternates: { canonical: "/faq" },
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqSchema(faq)} />
      <section className={`wrap ${p.head}`}>
        <Crumbs trail={[{ name: "Questions", path: "/faq" }]} />
        <h1 className={p.title}>
          Fair <em>questions</em>
        </h1>
        <p className={p.lede}>
          Anything not covered here, email <a href={`mailto:${site.email}`} style={{ borderBottom: "1px solid" }}>{site.email}</a> and you will hear back the same day.
        </p>
      </section>
      <section className={`light ${p.body}`}>
        <div className="wrap">
          <Faq items={faq} />
        </div>
      </section>
    </>
  );
}
