"use client";

import { createElement, useEffect, useRef } from "react";
import { setupGsap, SplitText, reducedMotion } from "@/lib/motion";

/**
 * Masked line-by-line reveal on scroll (GSAP SplitText, lines mode with masks).
 * Re-splits on resize. Text stays readable to assistive tech (aria: auto).
 */
export function SplitReveal({
  as = "p",
  className = "",
  children,
  delay = 0,
  stagger = 0.09,
}: {
  as?: "p" | "h1" | "h2" | "h3" | "div";
  className?: string;
  children: React.ReactNode;
  delay?: number;
  stagger?: number;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    const g = setupGsap();
    let split: SplitText | undefined;
    const ctx = g.context(() => {
      split = SplitText.create(el, {
        type: "lines",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        aria: "auto",
        onSplit(self) {
          return g.from(self.lines, {
            yPercent: 110,
            duration: 1.2,
            stagger,
            delay,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        },
      });
    }, el);
    el.style.visibility = "visible";
    return () => {
      ctx.revert();
      split?.revert();
    };
  }, [delay, stagger]);

  return createElement(as, { ref, className }, children);
}
