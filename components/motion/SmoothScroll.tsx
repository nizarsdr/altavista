"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { setupGsap, ScrollTrigger, reducedMotion, gsap } from "@/lib/motion";
import { usePathname } from "next/navigation";

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger stays in
 * sync. Disabled for reduced motion and on touch devices (native scroll).
 */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    setupGsap();
    if (reducedMotion() || window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, anchors: { offset: -72 } });
    (window as Window & { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      delete (window as Window & { __lenis?: Lenis }).__lenis;
    };
  }, []);

  // New route: back to top, and let ScrollTrigger re-measure.
  useEffect(() => {
    const l = (window as Window & { __lenis?: Lenis }).__lenis;
    if (!window.location.hash) {
      if (l) l.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    }
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [pathname]);

  return null;
}
