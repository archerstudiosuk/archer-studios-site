import Link from "next/link";
import { classes } from "@/content/classes";
import { site } from "@/content/site";
import { Mark } from "./Mark";
import s from "./Footer.module.css";

export function Footer() {
  const socials = Object.entries(site.socials).filter(([, url]) => url);
  return (
    <footer className={`${s.footer} grain`}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.lead}>
          <Link href="/" aria-label={`${site.name}, home`}>
            <Mark className={s.mark} />
          </Link>
          <p>
            Music production lessons in Salisbury, online and at yours. Taught by a producer with
            international hits, never from a script.
          </p>
        </div>
        <div className={s.col}>
          <h2>Classes</h2>
          <ul>
            {classes.map((c) => (
              <li key={c.slug}>
                <Link href={`/classes/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.col}>
          <h2>Studio</h2>
          <ul>
            <li>
              <Link href="/about">About</Link>
            </li>
            <li>
              <Link href="/faq">Questions</Link>
            </li>
            <li>
              <Link href="/music-production-lessons-salisbury">Lessons in Salisbury</Link>
            </li>
            <li>
              <Link href="/book">Book</Link>
            </li>
          </ul>
        </div>
        <div className={s.col}>
          <h2>Find us</h2>
          <ul>
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            {site.phone && (
              <li>
                <a href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a>
              </li>
            )}
            <li>
              {[site.address.street, site.address.locality, site.address.postcode]
                .filter(Boolean)
                .join(", ")}
            </li>
            {socials.map(([name, url]) => (
              <li key={name}>
                <a href={url} rel="me noopener" target="_blank">
                  {name[0].toUpperCase() + name.slice(1)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={`wrap ${s.word}`} aria-hidden="true">
        {site.name.toLowerCase()}
      </div>
      <div className={`wrap ${s.legal}`}>
        <span>
          © {site.legalName}
        </span>
        <nav aria-label="Legal">
          <Link href="/terms">Booking terms</Link>
          <Link href="/privacy">Privacy</Link>
        </nav>
      </div>
    </footer>
  );
}
