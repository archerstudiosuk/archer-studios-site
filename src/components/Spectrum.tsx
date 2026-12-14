"use client";

import { useEffect, useRef } from "react";

/**
 * A slow, breathing spectrum drawn as hairlines. The cursor acts like a
 * resonant boost: bars near it lift and warm toward the signal colour.
 */
export function Spectrum({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0,
      dpr = 1,
      raf = 0,
      visible = true;
    const pointer = { x: -1, y: -1, tx: -1, active: 0 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };

    // Pink-ish noise contour so it reads as music, not a sine wave.
    const contour = (x: number, t: number) => {
      const n =
        Math.sin(x * 2.1 + t * 0.35) * 0.45 +
        Math.sin(x * 5.3 - t * 0.6) * 0.25 +
        Math.sin(x * 11.7 + t * 0.9) * 0.15 +
        Math.sin(x * 23.1 - t * 1.4) * 0.08;
      const tilt = 1 - x * 0.55; // more energy in the lows
      return Math.max(0.04, (0.5 + n * 0.5) * tilt);
    };

    const draw = (now: number) => {
      const t = reduce ? 0 : now / 1000;
      ctx.clearRect(0, 0, w, h);
      const gap = w < 700 ? 7 : 9;
      const count = Math.ceil(w / gap);
      if (pointer.tx >= 0) {
        pointer.x = pointer.x < 0 ? pointer.tx : pointer.x + (pointer.tx - pointer.x) * 0.08;
        pointer.active = Math.min(1, pointer.active + 0.04);
      }
      const base = h * 0.92;
      for (let i = 0; i < count; i++) {
        const x = i * gap + gap / 2;
        const u = x / w;
        let amp = contour(u, t);
        const d = pointer.x >= 0 ? Math.abs(x - pointer.x) : 1e9;
        const boost = Math.exp(-(d * d) / (2 * 90 * 90)) * pointer.active;
        amp = Math.min(1, amp + boost * 0.35);
        const len = amp * h * 0.55;
        const alpha = 0.1 + amp * 0.22 + boost * 0.5;
        ctx.strokeStyle =
          boost > 0.25
            ? `rgba(255, 91, 46, ${Math.min(0.9, alpha)})`
            : `rgba(243, 239, 232, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x, base);
        ctx.lineTo(x, base - len);
        ctx.stroke();
      }
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(0);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(draw);
    });
    io.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
