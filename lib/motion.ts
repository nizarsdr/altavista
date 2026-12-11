"use client";
/**
 * Motion primitives shared by all animated components.
 * Rule: cubic-bezier(0.22, 1, 0.36, 1), 0.8–1.4s, nothing bouncy.
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CustomEase } from "gsap/CustomEase";
import { SplitText } from "gsap/SplitText";

let registered = false;
export function setupGsap() {
  if (registered || typeof window === "undefined") return gsap;
  gsap.registerPlugin(ScrollTrigger, CustomEase, SplitText);
  CustomEase.create("av", "M0,0 C0.22,1 0.36,1 1,1");
  gsap.defaults({ ease: "av", duration: 1.1 });
  registered = true;
  return gsap;
}

export const EASE = "av";

export function reducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isCoarsePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

/** Resolves once the preloader has opened (or immediately if it was skipped). */
export function whenIntroDone(cb: () => void): () => void {
  const w = window as Window & { __avIntroDone?: boolean };
  if (w.__avIntroDone || document.documentElement.dataset.intro === "seen") {
    cb();
    return () => {};
  }
  const h = () => cb();
  window.addEventListener("av:intro-done", h, { once: true });
  return () => window.removeEventListener("av:intro-done", h);
}

export { gsap, ScrollTrigger, SplitText };
