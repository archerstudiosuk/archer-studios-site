import Image from "next/image";
import Link from "next/link";
import { describeLength, formatPrice, type ClassType } from "@/content/classes";
import { ButtonLink } from "./Button";
import s from "./ClassCard.module.css";

export function ClassCard({ c, headingLevel = 3 }: { c: ClassType; headingLevel?: 2 | 3 }) {
  const H = `h${headingLevel}` as const;
  const meta = c.kind === "event" ? `${c.capacity} people at most` : describeLength(c);
  return (
    <article className={`${s.card} ${s[c.tone]}`}>
      <Link href={`/classes/${c.slug}`} className={s.cover} aria-label={`About ${c.name}`} />
      <div className={s.photo} aria-hidden="true">
        <Image src={c.image} alt="" fill sizes="(max-width: 860px) 100vw, 45vw" />
      </div>
      <div className={s.text}>
        <div className={s.top}>
          <span>{c.kind === "event" ? describeLength(c) : c.where}</span>
          <span>{meta}</span>
        </div>
        <H className={s.name}>
          {c.name}
          <em>{c.accent}</em>
        </H>
        <p className={s.summary}>{c.summary}</p>
      </div>
      <div className={s.foot}>
        <p className={s.price}>
          {formatPrice(c.pricePence)}
          <small>{c.kind === "event" ? c.priceNote : "per session"}</small>
        </p>
        <div className={s.actions}>
          <ButtonLink href={`/book/${c.slug}`} size="small">
            Book
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}
