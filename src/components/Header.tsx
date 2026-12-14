"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { site } from "@/content/site";
import { ButtonLink } from "./Button";
import { Mark } from "./Mark";
import s from "./Header.module.css";

const nav = [
  { href: "/classes", label: "Classes" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "Questions" },
];

export function Header() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // The menu remembers which page it was opened on, so navigating closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <>
      <div className={s.bar}>
        Booking now open from February. Group weekends take six people.
        <Link href="/book/group-weekend">Grab a seat</Link>
      </div>
      <header className={`${s.header} ${scrolled || open ? s.scrolled : ""} ${open ? s.open : ""}`}>
        <div className={`wrap ${s.inner}`}>
          <Link href="/" className={s.brand} aria-label={`${site.name}, home`}>
            <Mark />
            {site.name}
          </Link>
          <nav className={s.nav} aria-label="Main">
            <ul className={s.links}>
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} aria-current={path.startsWith(n.href) ? "page" : undefined}>
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <ButtonLink href="/book" size="small" className={s.cta}>
              Book a session
            </ButtonLink>
            <button
              className={s.toggle}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              onClick={() => setOpenOn(open ? null : path)}
            >
              <span />
              <span />
            </button>
          </nav>
        </div>
        <div className={s.sheet} id="mobile-nav" inert={!open}>
          <ul>
            {[{ href: "/", label: "Home" }, ...nav].map((n) => (
              <li key={n.href}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
          </ul>
          <ButtonLink href="/book" full>
            Book a session
          </ButtonLink>
        </div>
      </header>
    </>
  );
}
