import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/Button";
import { ClassCard } from "@/components/ClassCard";
import { Crumbs } from "@/components/Crumbs";
import { JsonLd } from "@/components/JsonLd";
import p from "@/components/Page.module.css";
import { Reveal } from "@/components/Reveal";
import { classes, describeLength, formatPrice, getClass } from "@/content/classes";
import { courseSchema } from "@/lib/seo";
import s from "./class.module.css";

export function generateStaticParams() {
  return classes.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/classes/[slug]">): Promise<Metadata> {
  const c = getClass((await params).slug);
  if (!c) return {};
  const what =
    c.kind === "event" ? "group music production class" : "private music production lesson";
  return {
    title: `${c.name}: ${what} in Salisbury`,
    description: `${c.summary} ${formatPrice(c.pricePence)}. Book and pay online.`,
    alternates: { canonical: `/classes/${c.slug}` },
  };
}

export default async function ClassPage({ params }: PageProps<"/classes/[slug]">) {
  const c = getClass((await params).slug);
  if (!c) notFound();
  const others = classes.filter((o) => o.slug !== c.slug).slice(0, 2);
  return (
    <>
      <JsonLd data={courseSchema(c)} />
      <section className={`wrap ${p.head}`}>
        <Crumbs trail={[{ name: "Classes", path: "/classes" }, { name: c.name, path: `/classes/${c.slug}` }]} />
        <h1 className={p.title}>
          {c.name}, <em>{c.accent}</em>
        </h1>
        <p className={p.lede}>{c.summary}</p>
        <div className={s.bar}>
          <p>
            <span>Price</span>
            {formatPrice(c.pricePence)}
          </p>
          <p>
            <span>Length</span>
            {describeLength(c)}
          </p>
          <p>
            <span>Format</span>
            {c.kind === "event" ? `${c.capacity} people at most` : c.where}
          </p>
          <ButtonLink href={`/book/${c.slug}`} variant="signal">
            See times
          </ButtonLink>
        </div>
      </section>

      <section className={`light ${p.body}`}>
        <div className={`wrap ${p.split}`}>
          <Reveal>
            <p className="eyebrow">How it goes</p>
          </Reveal>
          <Reveal delay={100} className={s.copy}>
            {c.description.map((d) => (
              <p key={d}>{d}</p>
            ))}
            <h2>Who it suits</h2>
            <p>{c.forWho}</p>
            <h2>You walk out with</h2>
            <ul>
              {c.youLeaveWith.map((y) => (
                <li key={y}>{y}</li>
              ))}
            </ul>
            <div style={{ marginTop: "2.5rem" }}>
              <ButtonLink href={`/book/${c.slug}`} variant="dark">
                Book {c.name}
              </ButtonLink>
            </div>
          </Reveal>
        </div>

        <div className={`wrap ${s.others}`}>
          <p className="eyebrow">Or try</p>
          <div className={s.otherGrid}>
            {others.map((o) => (
              <ClassCard key={o.slug} c={o} headingLevel={2} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
