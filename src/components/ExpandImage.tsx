"use client";

import Image from "next/image";
import { useEffect, useRef, type ReactNode } from "react";
import s from "./ExpandImage.module.css";

/** A photo that opens out from an inset card to full width as it scrolls into view. */
export function ExpandImage({ src, alt, children }: { src: string; alt: string; children?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      return;
    }
    let raf = 0;
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
      el.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div ref={ref} className={s.frame}>
      <div className={s.clip}>
        <Image src={src} alt={alt} fill sizes="100vw" className={s.img} />
        {children && <div className={s.caption}>{children}</div>}
      </div>
    </div>
  );
}
