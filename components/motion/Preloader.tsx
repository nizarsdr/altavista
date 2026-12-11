"use client";

import { useEffect, useRef } from "react";
import { setupGsap, gsap } from "@/lib/motion";

/**
 * Preloader: a single horizon hairline draws across the screen, a contour arc
 * rises from it, then the screen opens like a shutter along the horizon.
 * ≤ 1.6 s. Skipped on repeat visits in the same session (an inline script in
 * the layout sets html[data-intro="seen"] before paint) and for reduced motion.
 */
export function Preloader() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const done = () => {
      (window as Window & { __avIntroDone?: boolean }).__avIntroDone = true;
      window.dispatchEvent(new Event("av:intro-done"));
      try {
        sessionStorage.setItem("av-intro", "1");
      } catch {}
    };
    const el = root.current;
    if (!el || document.documentElement.dataset.intro === "seen") {
      done();
      return;
    }
    const g = setupGsap();
    const line = el.querySelector<SVGPathElement>("[data-line]")!;
    const arc = el.querySelector<SVGPathElement>("[data-arc]")!;
    const top = el.querySelector<HTMLElement>("[data-top]")!;
    const bottom = el.querySelector<HTMLElement>("[data-bottom]")!;
    const arcLen = arc.getTotalLength();
    gsap.set(arc, { strokeDasharray: arcLen, strokeDashoffset: arcLen });
    gsap.set(line, { scaleX: 0, transformOrigin: "50% 50%" });

    const tl = g.timeline({ defaults: { ease: "av" }, onComplete: () => {
      el.style.display = "none";
    } });
    tl.to(line, { scaleX: 1, duration: 0.6 }, 0.05)
      .to(arc, { strokeDashoffset: 0, duration: 0.55 }, 0.4)
      .add(done, 0.95)
      .to(el.querySelector("[data-mark]"), { opacity: 0, duration: 0.3 }, 0.95)
      .to(top, { yPercent: -100, duration: 0.65 }, 0.95)
      .to(bottom, { yPercent: 100, duration: 0.65 }, 0.95);
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div ref={root} className="av-preloader fixed inset-0 z-[150]" aria-hidden="true">
      <div data-top className="absolute inset-x-0 top-0 h-1/2 bg-navy" />
      <div data-bottom className="absolute inset-x-0 bottom-0 h-1/2 bg-navy" />
      <svg data-mark className="absolute inset-0 h-full w-full text-white" preserveAspectRatio="none" viewBox="0 0 1000 1000">
        <path data-line d="M0 500 H1000" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" opacity="0.6" />
      </svg>
      <svg data-mark className="absolute left-1/2 top-1/2 h-[60px] w-[120px] -translate-x-1/2 -translate-y-full text-white" viewBox="0 0 120 60" fill="none">
        <path data-arc d="M18 60 C 38 58, 48 18, 68 18 C 86 18, 94 46, 104 60" stroke="currentColor" strokeWidth="1.25" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}
