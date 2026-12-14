import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingFlow } from "@/components/BookingFlow";
import { classes, describeLength, formatDuration, getClass } from "@/content/classes";
import s from "./book.module.css";

export function generateStaticParams() {
  return classes.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/book/[slug]">): Promise<Metadata> {
  const c = getClass((await params).slug);
  if (!c) return {};
  return {
    title: `Book ${c.name}`,
    description: `Choose a time and pay online for ${c.name}, music production in Salisbury. ${c.summary}`,
    alternates: { canonical: `/book/${c.slug}` },
  };
}

export default async function BookClass({ params }: PageProps<"/book/[slug]">) {
  const c = getClass((await params).slug);
  if (!c) notFound();
  return (
    <div className={`light ${s.page}`}>
      <div className={`wrap ${s.grid}`}>
        <aside className={s.aside}>
          <Link href="/book" className={s.back}>
            All classes
          </Link>
          <h1 className={s.title}>
            {c.name}
            <em>{c.accent}</em>
          </h1>
          <p className={s.summary}>{c.summary}</p>
          <dl className={s.facts}>
            <div>
              <dt>Length</dt>
              <dd>
                {c.kind === "event" ? describeLength(c) : formatDuration(c.durationMinutes)}
              </dd>
            </div>
            {c.kind === "event" && (
              <div>
                <dt>Group</dt>
                <dd>{c.capacity} people at most</dd>
              </div>
            )}
            <div>
              <dt>Where</dt>
              <dd>{c.where}</dd>
            </div>
            <div>
              <dt>Bring</dt>
              <dd>{c.slug === "online" ? "Headphones and a stable connection" : "Headphones, and your laptop if you have one"}</dd>
            </div>
          </dl>
          <Link href={`/classes/${c.slug}`} className={s.more}>
            What happens in the session
          </Link>
        </aside>
        <div>
          <BookingFlow
            slug={c.slug}
            name={c.name}
            pricePence={c.pricePence}
            priceNote={c.kind === "event" ? c.priceNote : "per session"}
            needsAddress={c.kind === "slot" && c.needsAddress}
            durationMinutes={c.durationMinutes}
          />
        </div>
      </div>
    </div>
  );
}
