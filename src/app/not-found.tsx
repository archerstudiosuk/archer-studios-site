import { ButtonLink } from "@/components/Button";
import p from "@/components/Page.module.css";

export default function NotFound() {
  return (
    <section className={`wrap ${p.head}`} style={{ minHeight: "70vh" }}>
      <p className="eyebrow">404</p>
      <h1 className={p.title}>
        This page got <em>muted.</em>
      </h1>
      <p className={p.lede}>It is not here any more, or it never was.</p>
      <div style={{ marginTop: "2.5rem" }}>
        <ButtonLink href="/">Back to the start</ButtonLink>
      </div>
    </section>
  );
}
