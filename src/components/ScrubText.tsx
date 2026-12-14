"use client";

import { useEffect, useRef } from "react";

/** Words fade from ghost to solid as the paragraph scrolls through the viewport. */
export function ScrubText({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const words = [...el.querySelectorAll<HTMLSpanElement>("[data-w]")];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      words.forEach((w) => (w.style.opacity = "1"));
      return;
    }
    let raf = 0;
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the top enters at 85% of the viewport, 1 when the bottom reaches 45%.
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.4)));
      const lit = p * words.length;
      words.forEach((w, i) => {
        w.style.opacity = String(0.16 + 0.84 * Math.min(1, Math.max(0, lit - i)));
      });
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // *word* marks the serif italic accent.
  const parts = text.split(/\s+/);
  return (
    <p ref={ref} className={className}>
      {parts.map((w, i) => {
        const accent = w.startsWith("*");
        const clean = w.replace(/\*/g, "");
        return (
          <span key={i} data-w="" style={{ opacity: 0.16, transition: "opacity .2s linear" }}>
            {accent ? <em>{clean}</em> : clean}{" "}
          </span>
        );
      })}
    </p>
  );
}
