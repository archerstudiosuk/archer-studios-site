import type { Metadata } from "next";
import { ClassCard } from "@/components/ClassCard";
import p from "@/components/Page.module.css";
import { classes } from "@/content/classes";

export const metadata: Metadata = {
  title: "Book a Music Production Lesson in Salisbury",
  description:
    "Pick a class, choose a time and pay online. 1-2-1 production lessons, group weekends and workshops in Salisbury and online.",
  alternates: { canonical: "/book" },
};

export default function BookIndex() {
  return (
    <>
      <section className={`wrap ${p.head}`}>
        <p className="eyebrow">Book</p>
        <h1 className={p.title}>
          What are we <em>making?</em>
        </h1>
        <p className={p.lede}>
          Choose a class to see live availability. Your time is held while you pay, and confirmed the
          moment you do.
        </p>
      </section>
      <section className={`light ${p.body}`}>
        <div className="wrap" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 26rem), 1fr))", gap: "1rem" }}>
          {classes.map((c) => (
            <ClassCard key={c.slug} c={c} headingLevel={2} />
          ))}
        </div>
      </section>
    </>
  );
}
