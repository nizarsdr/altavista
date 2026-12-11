"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, reducedMotion } from "@/lib/motion";

export type GalleryItem = { src: string; blur?: string; w: number; h: number; caption: string };

/**
 * Asymmetric gallery with hairline-framed captions and a full-screen
 * lightbox (dialog): ←/→ to move, Esc to close, focus is trapped and
 * returned to the opening thumbnail.
 */
export function Gallery({ items, labels }: { items: GalleryItem[]; labels: { open: string; close: string; prev: string; next: string; of: string; placeholder: string } }) {
  const [open, setOpen] = useState<number | null>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);
  const dialog = useRef<HTMLDivElement>(null);

  const close = useCallback(() => {
    setOpen(null);
    lastTrigger.current?.focus();
  }, []);
  const step = useCallback((d: number) => setOpen((i) => (i == null ? i : (i + d + items.length) % items.length)), [items.length]);

  useEffect(() => {
    if (open == null) return;
    document.documentElement.style.overflow = "hidden";
    const lenis = (window as Window & { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    const el = dialog.current!;
    el.querySelector<HTMLElement>("[data-close]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "Tab") {
        const f = Array.from(el.querySelectorAll<HTMLElement>("button"));
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      lenis?.start();
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  // Image transition inside the lightbox
  useEffect(() => {
    if (open == null || reducedMotion()) return;
    const img = dialog.current?.querySelector("[data-lb-img]");
    if (img) gsap.fromTo(img, { opacity: 0, scale: 1.02 }, { opacity: 1, scale: 1, duration: 0.9, ease: "av" });
  }, [open]);

  // Layout: 1 wide, then 2 tall, then 1 square offset
  const spans = ["col-span-12", "col-span-12 md:col-span-5", "col-span-12 md:col-span-5 md:col-start-8 md:mt-32", "col-span-12 md:col-span-6 md:col-start-4"];

  return (
    <>
      <ul className="grid-12 gap-y-12 md:gap-y-20">
        {items.map((it, i) => (
          <li key={it.src} className={spans[i % spans.length]}>
            <button
              type="button"
              onClick={(e) => {
                lastTrigger.current = e.currentTarget;
                setOpen(i);
              }}
              className="group block w-full text-left"
              data-cursor={labels.open}
              aria-label={`${labels.open}: ${it.caption}`}
            >
              <span className="relative block overflow-hidden" style={{ aspectRatio: `${it.w} / ${it.h}` }}>
                <Image src={it.src} alt="" fill sizes={i === 0 ? "100vw" : "(min-width: 768px) 45vw, 100vw"} placeholder={it.blur ? "blur" : "empty"} blurDataURL={it.blur} className="object-cover transition-transform duration-[1400ms] ease-[var(--ease)] group-hover:scale-[1.02]" />
              </span>
              <span className="mt-3 flex items-baseline justify-between gap-4 rule-t pt-3">
                <span className="t-small">{it.caption}</span>
                <span className="t-mono mute shrink-0">
                  {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {open != null && (
        <div ref={dialog} role="dialog" aria-modal="true" aria-label={items[open].caption} className="surface-navy fixed inset-0 z-[140] flex flex-col" data-lenis-prevent>
          <div className="wrap flex items-center justify-between" style={{ height: "var(--nav-h)" }}>
            <span className="t-mono mute">
              {String(open + 1).padStart(2, "0")} {labels.of} {String(items.length).padStart(2, "0")} · {labels.placeholder}
            </span>
            <button type="button" data-close onClick={close} className="t-label flex items-center gap-3">
              {labels.close}
              <span aria-hidden="true" className="relative block h-4 w-4">
                <span className="absolute left-0 top-1/2 h-px w-full rotate-45 bg-current" />
                <span className="absolute left-0 top-1/2 h-px w-full -rotate-45 bg-current" />
              </span>
            </button>
          </div>
          <div className="relative flex-1">
            <div data-lb-img key={open} className="absolute inset-x-[var(--margin)] inset-y-4">
              <Image src={items[open].src} alt={items[open].caption} fill sizes="100vw" className="object-contain" />
            </div>
          </div>
          <div className="wrap flex items-center justify-between gap-6 py-5">
            <button type="button" onClick={() => step(-1)} className="t-label u-wipe">
              ← {labels.prev}
            </button>
            <p className="t-small text-center">{items[open].caption}</p>
            <button type="button" onClick={() => step(1)} className="t-label u-wipe">
              {labels.next} →
            </button>
          </div>
        </div>
      )}
    </>
  );
}
