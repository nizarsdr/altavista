"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { setupGsap, gsap, reducedMotion, whenIntroDone, ScrollTrigger } from "@/lib/motion";
import { ContourField } from "@/components/motion/ContourField";
import { Crosshair } from "@/components/ui/Crosshair";
import { dms } from "@/lib/format";

export type HeroSlide = {
  ref: string;
  href: string;
  title: string;
  place: string;
  lat: number;
  lon: number;
  altitude: number;
  orientation: string;
  src: string;
  blur?: string;
};

const HOLD = 7000; // ms per slide
const FADE = 2.4; // s crossfade, deliberately slow

/**
 * Full-viewport hero: very slow crossfading still sequence, masked
 * line-by-line headline, and the displayed property's coordinates and
 * elevation ticking in the corner. A pause control satisfies WCAG 2.2.2.
 */
export function Hero({
  slides,
  lines,
  sub,
  labels,
}: {
  slides: HeroSlide[];
  lines: string[];
  sub: string;
  labels: { viewing: string; scroll: string; pause: string; play: string; masl: string };
}) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [readout, setReadout] = useState({ lat: slides[0].lat, lon: slides[0].lon, alt: slides[0].altitude });
  const readoutRef = useRef(readout);
  const progress = useRef<HTMLSpanElement>(null);

  // Intro: headline mask reveal after the preloader opens
  useEffect(() => {
    const g = setupGsap();
    const el = root.current!;
    const inner = el.querySelectorAll<HTMLElement>("[data-line-inner]");
    const fades = el.querySelectorAll<HTMLElement>("[data-fade]");
    if (reducedMotion()) return;
    g.set(inner, { yPercent: 110 });
    g.set(fades, { opacity: 0, y: 12 });
    g.set(el.querySelector("[data-rule]"), { scaleX: 0, transformOrigin: "0 50%" });
    const cancel = whenIntroDone(() => {
      const tl = g.timeline({ delay: 0.05 });
      tl.to(inner, { yPercent: 0, duration: 1.3, stagger: 0.12 })
        .to(el.querySelector("[data-rule]"), { scaleX: 1, duration: 1.2 }, 0.3)
        .to(fades, { opacity: 1, y: 0, duration: 1, stagger: 0.06 }, 0.5);
    });
    // On scroll: image drifts, headline lifts and fades
    const st = g.timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } });
    st.to(el.querySelector("[data-media]"), { yPercent: 12, ease: "none" }, 0).to(el.querySelector("[data-copy]"), { yPercent: -18, opacity: 0.2, ease: "none" }, 0);
    return () => {
      cancel();
      st.scrollTrigger?.kill();
      st.kill();
    };
  }, []);

  // Advance slides
  useEffect(() => {
    if (paused || slides.length < 2 || reducedMotion()) return;
    const bar = progress.current;
    let tween: gsap.core.Tween | undefined;
    if (bar) tween = gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: HOLD / 1000, ease: "none" });
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % slides.length), HOLD);
    return () => {
      window.clearTimeout(id);
      tween?.kill();
    };
  }, [index, paused, slides.length]);

  // Crossfade + slow scale on the active plate; tick the readout
  useEffect(() => {
    const el = root.current!;
    const imgs = el.querySelectorAll<HTMLElement>("[data-slide]");
    const rm = reducedMotion();
    imgs.forEach((img, i) => {
      const active = i === index;
      gsap.to(img, { opacity: active ? 1 : 0, duration: rm ? 0 : FADE, ease: "power1.inOut", overwrite: "auto" });
      if (active && !rm) gsap.fromTo(img.querySelector("img"), { scale: 1.06 }, { scale: 1, duration: HOLD / 1000 + FADE, ease: "none" });
    });
    const s = slides[index];
    const from = { ...readoutRef.current };
    const o = { t: 0 };
    gsap.to(o, {
      t: 1,
      duration: rm ? 0 : 1.4,
      ease: "av",
      onUpdate: () => {
        const v = {
          lat: from.lat + (s.lat - from.lat) * o.t,
          lon: from.lon + (s.lon - from.lon) * o.t,
          alt: Math.round(from.alt + (s.altitude - from.alt) * o.t),
        };
        readoutRef.current = v;
        setReadout(v);
      },
    });
  }, [index, slides]);

  const onVisibility = useCallback(() => setPaused((p) => (document.hidden ? true : p)), []);
  useEffect(() => {
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [onVisibility]);

  useEffect(() => () => ScrollTrigger.refresh(), []);

  const s = slides[index];

  return (
    <section
      ref={root}
      data-nav="dark"
      data-surface="navy"
      className="relative h-[100svh] min-h-[560px] overflow-hidden"
      aria-label="Introduction"
    >
      {/* Media */}
      <div data-media className="absolute inset-0 will-change-transform">
        {slides.map((sl, i) => (
          <div key={sl.ref} data-slide className="absolute inset-0" style={{ opacity: i === 0 ? 1 : 0 }} aria-hidden={i !== index}>
            <Image
              src={sl.src}
              alt=""
              fill
              priority={i === 0}
              sizes="100vw"
              placeholder={sl.blur ? "blur" : "empty"}
              blurDataURL={sl.blur}
              className="object-cover"
            />
          </div>
        ))}
        {/* Uniform scrim for legibility (not a gradient) */}
        <div className="absolute inset-0 bg-navy/35" />
        <ContourField ink="white" opacity={0.11} density={7} scale={1.2} seed={3} />
      </div>

      {/* Copy */}
      <div data-copy className="wrap relative flex h-full flex-col justify-end pb-8 pt-[calc(var(--nav-h)+2rem)] md:pb-10">
        <h1 className="t-display-xl text-white" aria-label={lines.join(" ")}>
          {lines.map((l) => (
            <span key={l} className="block overflow-hidden pb-[0.06em]" aria-hidden="true">
              <span data-line-inner className="block">
                {l}
              </span>
            </span>
          ))}
        </h1>

        <div className="relative mt-10 md:mt-14">
          <div data-rule className="absolute inset-x-0 top-0 h-px bg-white/35" />
          <Crosshair className="-left-[5px] -top-[4px] text-white/60" />
          <Crosshair className="-right-[5px] -top-[4px] text-white/60" />
          <div className="grid-12 gap-y-6 pt-5">
            <p data-fade className="t-lead col-span-12 text-white md:col-span-6 lg:col-span-5">
              {sub}
            </p>

            {/* Readout of the displayed property */}
            <div data-fade className="col-span-12 md:col-span-5 md:col-start-8 lg:col-span-4 lg:col-start-9">
              <div className="flex items-baseline justify-between gap-4">
                <span className="t-label text-white/70">{labels.viewing}</span>
                <span className="t-mono text-white/70">
                  {String(index + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
                </span>
              </div>
              <Link href={s.href} className="group mt-2 block" data-cursor="View">
                <span className="t-mono text-white">{s.ref}</span>
                <span className="t-small ml-3 text-white u-wipe">{s.title}</span>
              </Link>
              <p className="t-mono mt-2 text-white/75" aria-live="off">
                <span className="t-num">{dms(readout.lat, "lat")}</span> <span className="t-num">{dms(readout.lon, "lon")}</span>
                <br />
                <span className="t-num">{readout.alt.toLocaleString("en-GB").replace(",", " ")}</span> {labels.masl} · {s.orientation} · {s.place}
              </p>
              <div className="mt-4 flex items-center gap-4">
                <span className="relative h-px flex-1 bg-white/20">
                  <span ref={progress} className="absolute inset-0 origin-left bg-steel" style={{ transform: "scaleX(0)" }} />
                </span>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  className="t-label text-white/80 hover:text-white"
                  aria-pressed={paused}
                >
                  {paused ? labels.play : labels.pause}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
