import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/Button";
import { Crumbs } from "@/components/Crumbs";
import p from "@/components/Page.module.css";
import { classes, formatPrice } from "@/content/classes";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Music Production Lessons in Salisbury, Wiltshire",
  description:
    "Ableton and Logic lessons in Salisbury for beginners and working producers, from an award-winning producer. In the studio, at your home or online, across Wiltshire and Hampshire.",
  alternates: { canonical: "/music-production-lessons-salisbury" },
};

export default function Local() {
  return (
    <>
      <section className={`wrap ${p.head}`}>
        <Crumbs trail={[{ name: "Lessons in Salisbury", path: "/music-production-lessons-salisbury" }]} />
        <h1 className={p.title}>
          Music production lessons in <em>Salisbury</em>
        </h1>
        <p className={p.lede}>
          Learn Ableton Live or Logic Pro from a producer with international hits, without the trip
          to London, Bristol or Southampton.
        </p>
      </section>
      <section className={`light ${p.body}`}>
        <div className={`wrap ${p.split}`}>
          <p className="eyebrow">In detail</p>
          <div className={p.prose}>
            <h2>What you can learn here</h2>
            <p>
              Beat making, sound design, sampling, synthesis, arrangement, mixing and getting a track
              ready to release. Lessons work for complete beginners, bedroom producers who have hit a
              ceiling, and artists who want to produce their own records.
            </p>
            <h2>Classes and prices</h2>
            <ul>
              {classes.map((c) => (
                <li key={c.slug}>
                  <Link href={`/classes/${c.slug}`}>{c.name}</Link>, {formatPrice(c.pricePence)}. {c.forWho}
                </li>
              ))}
            </ul>
            <h2>Getting here</h2>
            <p>
              The studio is in {site.address.locality}, a short walk from the city centre and
              Salisbury station, with direct trains from London Waterloo, Southampton and Bristol. Students
              regularly travel in from {site.areaServed.slice(1, -1).join(", ")}.
            </p>
            <h2>At your place, or online</h2>
            <p>
              Ed travels to home studios within about twenty miles of Salisbury, and teaches online
              anywhere else, with your DAW audio streamed in full quality.
            </p>
            <div style={{ marginTop: "2.5rem" }}>
              <ButtonLink href="/book" variant="dark">
                See available times
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
