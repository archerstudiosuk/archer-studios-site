import s from "./Faq.module.css";

export function Faq({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className={s.list}>
      {items.map((i) => (
        <details key={i.q} className={s.item} name="faq">
          <summary>
            {i.q}
            <span className={s.icon} aria-hidden="true" />
          </summary>
          <p className={s.answer}>{i.a}</p>
        </details>
      ))}
    </div>
  );
}
