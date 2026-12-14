import Image from "next/image";
import Link from "next/link";
import { ButtonLink } from "@/components/Button";
import { ClassCard } from "@/components/ClassCard";
import { ExpandImage } from "@/components/ExpandImage";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { Reveal } from "@/components/Reveal";
import { ScrubText } from "@/components/ScrubText";
import { Spectrum } from "@/components/Spectrum";
import { classes, stock } from "@/content/classes";
import { faq } from "@/content/faq";
import { site } from "@/content/site";
import { faqSchema } from "@/lib/seo";
import s from "./home.module.css";

const skills = [
  "Groove",
  "Sound design",
  "Sampling",
  "Arrangement",
  "Synthesis",
  "Low end",
  "Mixing",
  "Vocals",
  "Finishing",
];

const stages = [
  {
    label: "Before",
    title: "Booked in a minute",
    body: "Pick a time, pay in a couple of taps and tell us what you are working on. We prepare around your music, not a lesson plan.",
  },
  {
    label: "In the room",
    title: "Nothing is a stupid question",
    body: "Treated room, honest monitors, and a producer beside you who writes and produces records for a living. Ask the basic questions. They are usually the important ones.",
  },
  {
    label: "After",
    title: "Nothing evaporates",
    body: "You leave with the project, written notes and screen recordings of every technique, so it all survives the drive home.",
  },
];

export default function Home() {
  const homeFaq = faq.slice(0, 5);
  return (
    <>
      <JsonLd data={faqSchema(homeFaq)} />

      <section className={`${s.hero} grain`}>
        <Spectrum className={s.spectrum} />
        <div className={`wrap ${s.heroInner}`}>
          <p className={`eyebrow ${s.heroEyebrow}`}>Music production lessons · Salisbury, Wiltshire</p>
          <h1 className={s.h1}>
            Learn to make records that <em>sound finished.</em>
          </h1>
          <p className={s.heroLede}>
            Learn from a multi award-winning producer and writer with international hits. 1-2-1s in
            the studio, at yours or online, plus group weekends in Ableton and Logic.
          </p>
          <div className={s.heroActions}>
            <ButtonLink href="/book">Book a session</ButtonLink>
            <ButtonLink href="/classes" variant="ghost">
              See the classes
            </ButtonLink>
          </div>
        </div>
        <ul className={`wrap ${s.heroFacts}`} aria-label="At a glance">
          <li>Ableton Live and Logic Pro</li>
          <li>Every genre welcome</li>
          <li>Book and pay online in a minute</li>
        </ul>
      </section>

      <div className={s.marquee} aria-hidden="true">
        <div className={s.marqueeTrack}>
          {[...skills, ...skills].map((k, i) => (
            <span key={i}>
              {k}
              <i>/</i>
            </span>
          ))}
        </div>
      </div>

      <section className={`light ${s.statement}`}>
        <div className="wrap">
          <p className="eyebrow">The point</p>
          <ScrubText
            className={s.statementText}
            text="Tutorials show you where the buttons are. We teach the *decisions:* what to cut, what to push, and how to tell when a track is *done.*"
          />
        </div>
      </section>

      <section className={`light ${s.classes}`} id="classes">
        <div className="wrap">
          <div className={s.sectionHead}>
            <Reveal>
              <p className="eyebrow">Classes</p>
              <h2 className={s.h2}>
                Pick your <em>pace</em>
              </h2>
            </Reveal>
            <Reveal delay={120}>
              <p className={s.sectionLede}>
                Go private when you want answers about your own music. Join a group weekend when you
                want a deadline and people to make things with.
              </p>
            </Reveal>
          </div>
          <div className={s.classGrid}>
            {classes.map((c, i) => (
              <Reveal key={c.slug} delay={i * 90}>
                <ClassCard c={c} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className={s.room} aria-label="The studio">
        <ExpandImage src={stock("1598488035139-bdbb2231ce04")} alt="Inside a recording studio: mixing console, monitors and guitars on the wall">
          <p className={s.roomCaption}>
            <span className="eyebrow">The room</span>
            Treated, tuned and built for <em>decisions you can trust.</em>
          </p>
        </ExpandImage>
      </section>

      <section className={`${s.process} grain`}>
        <div className="wrap">
          <Reveal>
            <h2 className={s.h2}>
              From booking to <em>bounce</em>
            </h2>
          </Reveal>
          <div className={s.stages}>
            {stages.map((st, i) => (
              <Reveal key={st.label} delay={i * 120} className={s.stage}>
                <p className="eyebrow">{st.label}</p>
                <h3>{st.title}</h3>
                <p>{st.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className={s.tutor}>
        <div className={`wrap ${s.tutorGrid}`}>
          <Reveal className={s.portrait}>
            <Image
              src={stock("1610716632424-4d45990bcd48")}
              alt="A producer working at a studio desk"
              fill
              sizes="(max-width: 860px) 100vw, 40vw"
              className={s.portraitImg}
            />
          </Reveal>
          <Reveal delay={120} className={s.tutorCopy}>
            <p className="eyebrow">Who teaches</p>
            <h2 className={s.h2}>
              Taught by someone who still <em>makes hits</em>
            </h2>
            <p>
              Ed Docherty is a multi award-winning producer and writer with international hits,
              working in the rooms where records for some of Europe’s biggest artists get made. Archer
              Studios is where he hands over what those rooms taught him: how to hear a problem, make
              the call and finish the record.
            </p>
            <ButtonLink href="/about" variant="ghost">
              More about the studio
            </ButtonLink>
          </Reveal>
        </div>
      </section>

      <section className={`light ${s.local}`}>
        <div className={`wrap ${s.localGrid}`}>
          <Reveal>
            <p className="eyebrow">Where</p>
            <h2 className={s.h2}>
              A proper room for producers in <em>Salisbury</em>
            </h2>
          </Reveal>
          <Reveal delay={120} className={s.localCopy}>
            <p>
              You should not have to go to London or Bristol to learn this properly. The studio is in
              Salisbury, Ed travels to home studios within about twenty miles, and everyone else
              can work with him online.
            </p>
            <ul className={s.towns}>
              {site.areaServed.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <Link href="/music-production-lessons-salisbury" className={s.textLink}>
              Lessons in Salisbury, in detail
            </Link>
          </Reveal>
        </div>
      </section>

      <section className={`light ${s.faq}`}>
        <div className={`wrap ${s.faqGrid}`}>
          <Reveal>
            <p className="eyebrow">Questions</p>
            <h2 className={s.h2}>
              Before you <em>ask</em>
            </h2>
            <Link href="/faq" className={s.textLink}>
              All questions
            </Link>
          </Reveal>
          <Faq items={homeFaq} />
        </div>
      </section>

      <section className={`${s.cta} grain`}>
        <div className="wrap">
          <Reveal>
            <h2 className={s.ctaTitle}>
              Your next track is already in there. Let’s <em>get it out.</em>
            </h2>
          </Reveal>
          <Reveal delay={150} className={s.ctaActions}>
            <ButtonLink href="/book" variant="signal">
              Book a session
            </ButtonLink>
            <ButtonLink href={`mailto:${site.email}`} variant="ghost">
              Ask a question first
            </ButtonLink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
