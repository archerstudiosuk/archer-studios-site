import type { Metadata } from "next";
import { ButtonLink } from "@/components/Button";
import { Crumbs } from "@/components/Crumbs";
import p from "@/components/Page.module.css";

export const metadata: Metadata = {
  title: "About the Studio",
  description:
    "A music production studio in Salisbury run by a working producer. Small classes, honest feedback and lessons built around your own music.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <>
      <section className={`wrap ${p.head}`}>
        <Crumbs trail={[{ name: "About", path: "/about" }]} />
        <h1 className={p.title}>
          Built for people who want to <em>finish things</em>
        </h1>
        <p className={p.lede}>
          The internet is full of production advice. What it cannot do is sit next to you, hear what
          you hear, and tell you which of the hundred things to fix first.
        </p>
      </section>
      <section className={`light ${p.body}`}>
        <div className={`wrap ${p.split}`}>
          <p className="eyebrow">The studio</p>
          <div className={p.prose}>
            <h2>Why it exists</h2>
            <p>
              Most people who start producing stall in the same places: the loop that never becomes a
              song, the mix that sounds great in the room and thin everywhere else, the folder of
              unfinished ideas. Those are not talent problems. They are decisions nobody showed you how
              to make.
            </p>
            <p>
              So the classes are small on purpose. Usually just you, never more than six on a weekend,
              always your music on the screen.
            </p>
            <h2>Who teaches</h2>
            <p>
              Ed Docherty is a multi award-winning producer and writer with international hits. He
              writes and produces with some of the biggest artists and writers in Europe, and still
              spends most weeks making records. Everything taught here comes straight from that work.
            </p>
            <h2>The room</h2>
            <p>
              [Studio details to come: monitors, treatment, synths and controllers, which DAWs are set
              up and ready.]
            </p>
            <div style={{ marginTop: "2.5rem" }}>
              <ButtonLink href="/book" variant="dark">
                Book a session
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
