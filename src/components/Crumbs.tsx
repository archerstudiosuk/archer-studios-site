import Link from "next/link";
import { breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "./JsonLd";
import s from "./Page.module.css";

export function Crumbs({ trail }: { trail: { name: string; path: string }[] }) {
  const full = [{ name: "Home", path: "/" }, ...trail];
  return (
    <>
      <JsonLd data={breadcrumbSchema(full)} />
      <nav aria-label="Breadcrumb">
        <ol className={s.crumbs}>
          {full.map((t, i) => (
            <li key={t.path}>
              {i < full.length - 1 ? <Link href={t.path}>{t.name}</Link> : <span aria-current="page">{t.name}</span>}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
