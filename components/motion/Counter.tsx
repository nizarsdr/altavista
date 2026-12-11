"use client";

import { useEffect, useRef } from "react";
import { setupGsap, reducedMotion } from "@/lib/motion";

/** Counts up to `value` in tabular figures when scrolled into view. */
export function Counter({ value, pad = 0, className = "" }: { value: number; pad?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (n: number) => String(Math.round(n)).padStart(pad, "0").replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const g = setupGsap();
    const o = { v: 0 };
    el.textContent = fmt(0);
    const t = g.to(o, {
      v: value,
      duration: 1.4,
      onUpdate: () => (el.textContent = fmt(o.v)),
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
    return () => {
      t.scrollTrigger?.kill();
      t.kill();
      el.textContent = fmt(value);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, pad]);
  return (
    <span ref={ref} className={`t-num ${className}`}>
      {fmt(value)}
    </span>
  );
}
