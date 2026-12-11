"use client";

import { useEffect, useRef } from "react";
import { setupGsap, reducedMotion } from "@/lib/motion";

/**
 * Fades/raises its children into place when they enter the viewport.
 * Children with [data-reveal-item] are staggered; hairlines with
 * [data-reveal-rule] draw from the left.
 */
export function Reveal({ children, className = "", y = 18, stagger = 0.08, as: Tag = "div" }: { children: React.ReactNode; className?: string; y?: number; stagger?: number; as?: "div" | "section" | "ul" | "ol" | "dl" }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const g = setupGsap();
    const ctx = g.context(() => {
      const items = el.querySelectorAll("[data-reveal-item]");
      const rules = el.querySelectorAll("[data-reveal-rule]");
      const targets = items.length ? items : [el];
      g.from(targets, { opacity: 0, y, duration: 1.1, stagger, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      if (rules.length) g.from(rules, { scaleX: 0, transformOrigin: "0 50%", duration: 1.3, stagger: 0.1, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    }, el);
    return () => ctx.revert();
  }, [y, stagger]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const T = Tag as any;
  return (
    <T ref={ref} className={className}>
      {children}
    </T>
  );
}
