"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { setupGsap, reducedMotion } from "@/lib/motion";
import { SectionHead } from "@/components/ui/SectionHead";

export type CollectionItem = {
  ref: string;
  href: string;
  title: string;
  place: string;
  region: string;
  altitude: string;
  living: string;
  price: string;
  src: string;
  blur?: string;
};

/**
 * 03 Collection: a pinned section where featured residences slide sideways,
 * each as a large index number, an image and a compact spec row.
 * Desktop (fine pointer, ≥1024px, motion allowed): pinned + scrubbed.
 * Otherwise: native horizontal scroll with snap points.
 */
export function CollectionScroll({
  items,
  labels,
  indexHref,
}: {
  items: CollectionItem[];
  labels: { label: string; title: string; intro: string; index: string; view: string; altitude: string; area: string; price: string };
  indexHref: string;
}) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const g = setupGsap();
    const mm = g.matchMedia();
    mm.add("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)", () => {
      const el = track.current!;
      const distance = () => el.scrollWidth - window.innerWidth;
      const tween = g.to(el, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });
      // Images drift slightly against the track for depth
      el.querySelectorAll<HTMLElement>("[data-parallax]").forEach((img) => {
        g.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
      });
      // Progress hairline
      g.to(section.current!.querySelector("[data-progress]"), { scaleX: 1, ease: "none", scrollTrigger: { trigger: section.current, start: "top top", end: () => `+=${distance()}`, scrub: true } });
    });
    if (reducedMotion()) track.current?.classList.add("snap-x");
    return () => mm.revert();
  }, []);

  return (
    <section ref={section} className="surface-navy relative overflow-hidden lg:h-[100svh]" data-nav="dark" aria-labelledby="collection-title">
      <div className="flex h-full flex-col pt-[calc(var(--nav-h)+2.5rem)]">
        <div className="wrap">
          <SectionHead index="03" label={labels.label} aside={<Link href={indexHref} className="u-wipe">{labels.index}</Link>} />
          <div className="mt-8 grid-12 gap-y-4">
            <h2 id="collection-title" className="t-display-l col-span-12 md:col-span-7">{labels.title}</h2>
            <p className="t-body mute col-span-12 self-end md:col-span-4 md:col-start-9">{labels.intro}</p>
          </div>
        </div>

        {/* Track */}
        <div className="mt-10 flex-1 overflow-x-auto overscroll-x-contain lg:mt-12 lg:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-mandatory scroll-px-[var(--margin)] lg:snap-none">
          <div ref={track} className="flex h-full w-max gap-[var(--gutter)] pl-[var(--margin)] pr-[var(--margin)] will-change-transform">
            {items.map((it, i) => (
              <article key={it.ref} className="group relative flex w-[82vw] shrink-0 snap-start flex-col sm:w-[60vw] lg:w-[44vw] xl:w-[38vw]">
                <div className="flex items-end justify-between rule-b pb-3">
                  <span className="t-display-l t-num leading-none" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="t-mono mute">{it.ref}</span>
                </div>
                <Link href={it.href} className="relative mt-4 block aspect-[16/10] overflow-hidden lg:aspect-auto lg:flex-1 lg:max-h-[46vh]" data-cursor={labels.view}>
                  <span className="sr-only">{it.title}</span>
                  <Image
                    data-parallax
                    src={it.src}
                    alt=""
                    fill
                    sizes="(min-width: 1280px) 38vw, (min-width: 1024px) 44vw, 82vw"
                    placeholder={it.blur ? "blur" : "empty"}
                    blurDataURL={it.blur}
                    className="scale-[1.14] object-cover transition-[filter] duration-1000 group-hover:brightness-110"
                  />
                </Link>
                <h3 className="t-heading mt-5">
                  <Link href={it.href} className="u-wipe">{it.title}</Link>
                </h3>
                <dl className="mt-4 grid grid-cols-4 gap-3 rule-t pt-3 pb-8 lg:pb-12">
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="t-label mute">{it.region}</dt>
                    <dd className="t-mono mt-1">{it.place}</dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="t-label mute">{labels.altitude}</dt>
                    <dd className="t-mono mt-1">{it.altitude}</dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="t-label mute">{labels.area}</dt>
                    <dd className="t-mono mt-1">{it.living}</dd>
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <dt className="t-label mute">{labels.price}</dt>
                    <dd className="t-mono mt-1">{it.price}</dd>
                  </div>
                </dl>
              </article>
            ))}
            {/* End card: to the full index */}
            <div className="flex w-[60vw] shrink-0 snap-start flex-col justify-end pb-12 sm:w-[40vw] lg:w-[24vw]">
              <Link href={indexHref} className="btn self-start" data-cursor={labels.index}>
                {labels.index} <span className="btn-arrow" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="wrap hidden pb-6 lg:block">
          <div className="relative h-px bg-white/15">
            <div data-progress className="absolute inset-0 origin-left scale-x-0 bg-steel" />
          </div>
        </div>
      </div>
    </section>
  );
}
