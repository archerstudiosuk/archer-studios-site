import type { Metadata } from "next";
import { ClassCard } from "@/components/ClassCard";
import { Crumbs } from "@/components/Crumbs";
import p from "@/components/Page.module.css";
import { classes } from "@/content/classes";

export const metadata: Metadata = {
  title: "Music Production Classes and Courses in Salisbury",
  description:
    "1-2-1 music production lessons in the studio, online or at your home, group weekends and workshops. Ableton and Logic, every genre, taught in Salisbury.",
  alternates: { canonical: "/classes" },
};

export default function Classes() {
  return (
    <>
      <section className={`wrap ${p.head}`}>
        <Crumbs trail={[{ name: "Classes", path: "/classes" }]} />
        <h1 className={p.title}>
          Five ways to get <em>better, faster</em>
        </h1>
        <p className={p.lede}>
          Every class is built around your own music. The difference is how much time you want and
          whether you want company.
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
