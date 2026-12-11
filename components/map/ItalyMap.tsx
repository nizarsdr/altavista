"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gsap, reducedMotion, setupGsap } from "@/lib/motion";
import { italyRegions, italyViewBox } from "@/content/italy-map";
import { cities, project, regionBoxes, regionOutlines } from "@/lib/geo";

export type MapPin = {
  ref: string;
  href: string;
  title: string;
  place: string;
  region: string; // RegionId
  regionName: string;
  lat: number;
  lon: number;
  altitude: string;
  price: string;
};

type VB = { x: number; y: number; w: number; h: number };
const FULL: VB = { x: -20, y: -20, w: italyViewBox.w + 40, h: italyViewBox.h + 40 };
const ASPECT = FULL.w / FULL.h;

/** Fit a bounding box into a viewBox of the map's fixed aspect ratio, with padding. */
function fitBox([x0, y0, x1, y1]: [number, number, number, number], pad = 0.28): VB {
  let w = (x1 - x0) * (1 + pad * 2), h = (y1 - y0) * (1 + pad * 2);
  if (w / h > ASPECT) h = w / ASPECT;
  else w = h * ASPECT;
  return { x: (x0 + x1) / 2 - w / 2, y: (y0 + y1) / 2 - h / 2, w, h };
}

/**
 * Map as instrument: monochrome outline of Italy with hairline region borders,
 * a 1° graticule and steel-blue pins. Hover or focus draws a leader line to a
 * data card. Selecting a region zooms the view; pins fade in in sequence.
 * Keyboard: Tab/Shift+Tab or ←/→ move between pins, Enter opens, Esc clears.
 */
export function ItalyMap({
  pins,
  regions,
  region: controlledRegion,
  onRegionChange,
  showFilter = true,
  labels,
  className = "",
}: {
  pins: MapPin[];
  regions: { id: string; name: string }[];
  region?: string | null;
  onRegionChange?: (id: string | null) => void;
  showFilter?: boolean;
  labels: { all: string; view: string; altitude: string; price: string; credit: string; filter: string };
  className?: string;
}) {
  const [internalRegion, setInternalRegion] = useState<string | null>(null);
  const region = controlledRegion !== undefined ? controlledRegion : internalRegion;
  const setRegion = useCallback(
    (id: string | null) => {
      if (onRegionChange) onRegionChange(id);
      else setInternalRegion(id);
    },
    [onRegionChange],
  );

  const [vb, setVb] = useState<VB>(FULL);
  const vbRef = useRef<VB>(FULL);
  const [active, setActive] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 600, h: 780 });

  const projected = useMemo(() => pins.map((p) => ({ ...p, ...project(p.lat, p.lon) })), [pins]);
  const visible = useMemo(() => projected.filter((p) => !region || p.region === region), [projected, region]);
  const highlighted = region ? regionOutlines[region] ?? [] : [];

  // Track container size for the leader-line overlay
  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Zoom to region
  useEffect(() => {
    setupGsap();
    const target = region && regionBoxes[region] ? fitBox(regionBoxes[region]) : FULL;
    const from = { ...vbRef.current };
    const o = { t: 0 };
    const tw = gsap.to(o, {
      t: 1,
      duration: reducedMotion() ? 0 : 1.3,
      ease: "av",
      onUpdate: () => {
        const v = {
          x: from.x + (target.x - from.x) * o.t,
          y: from.y + (target.y - from.y) * o.t,
          w: from.w + (target.w - from.w) * o.t,
          h: from.h + (target.h - from.h) * o.t,
        };
        vbRef.current = v;
        setVb(v);
      },
    });
    // Pins fade in sequentially
    if (!reducedMotion()) {
      const els = box.current?.querySelectorAll("[data-pin]");
      if (els?.length) gsap.fromTo(els, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.8, stagger: 0.09, delay: 0.35, overwrite: true });
    }
    setActive(null);
    return () => {
      tw.kill();
    };
  }, [region]);

  // Map units -> container pixels
  const toPx = (x: number, y: number) => ({ left: Math.round(((x - vb.x) / vb.w) * size.w * 10) / 10, top: Math.round(((y - vb.y) / vb.h) * size.h * 10) / 10 });
  const zoom = Math.round((FULL.w / vb.w) * 1000) / 1000;

  const activePin = visible.find((p) => p.ref === active);
  const pinRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setActive(null);
      (document.activeElement as HTMLElement | null)?.blur();
      return;
    }
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const order = [...visible].sort((a, b) => a.x - b.x);
    const i = order.findIndex((p) => p.ref === active);
    const next = order[(i + (e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1) + order.length) % order.length];
    if (next) pinRefs.current[next.ref]?.focus();
  };

  // Card placement: to the side with more room
  let card: null | { left: number; top: number; side: "l" | "r"; px: { left: number; top: number } } = null;
  if (activePin) {
    const px = toPx(activePin.x, activePin.y);
    const side = px.left > size.w * 0.55 ? "l" : "r";
    const cardW = Math.min(260, size.w * 0.6);
    const left = side === "r" ? Math.min(px.left + 70, size.w - cardW - 8) : Math.max(px.left - 70 - cardW, 8);
    const top = Math.min(Math.max(px.top - 90, 8), size.h - 190);
    card = { left, top, side, px };
  }

  return (
    <div className={className}>
      {showFilter && (
        <div role="group" aria-label={labels.filter} className="mb-6 flex flex-wrap gap-x-5 gap-y-2">
          {[{ id: null as string | null, name: labels.all }, ...regions].map((r) => {
            const on = region === r.id;
            const count = r.id ? pins.filter((p) => p.region === r.id).length : pins.length;
            return (
              <button
                key={r.id ?? "all"}
                type="button"
                aria-pressed={on}
                onClick={() => setRegion(r.id)}
                className={`t-label flex items-baseline gap-1.5 transition-opacity duration-500 ${on ? "opacity-100" : "opacity-55 hover:opacity-100"}`}
              >
                <span className={on ? "u-wipe" : ""} aria-current={on ? "true" : undefined}>{r.name}</span>
                <span className="t-mono mute">{String(count).padStart(2, "0")}</span>
              </button>
            );
          })}
        </div>
      )}

      <div
        ref={box}
        className="relative w-full overflow-hidden border border-[var(--rule)]"
        style={{ aspectRatio: `${FULL.w} / ${FULL.h}` }}
        onKeyDown={onKey}
        onMouseLeave={() => setActive(null)}
      >
        <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
          {/* graticule, 1° */}
          <g stroke="var(--rule)" strokeWidth={1} vectorEffect="non-scaling-stroke" fill="none">
            {Array.from({ length: 13 }, (_, i) => 6 + i).map((lon) => {
              const a = project(47.5, lon), b = project(35, lon);
              return <line key={`lo${lon}`} x1={a.x} y1={a.y - 30} x2={b.x} y2={b.y + 30} vectorEffect="non-scaling-stroke" strokeDasharray="2 4" />;
            })}
            {Array.from({ length: 13 }, (_, i) => 35 + i).map((lat) => {
              const a = project(lat, 5), b = project(lat, 19.5);
              return <line key={`la${lat}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} vectorEffect="non-scaling-stroke" strokeDasharray="2 4" />;
            })}
          </g>
          {/* regions */}
          <g>
            {italyRegions.map((r) => {
              const on = highlighted.includes(r.id);
              return (
                <path
                  key={r.id}
                  d={r.d}
                  fill={on ? "var(--color-stone-2)" : "transparent"}
                  stroke="var(--color-navy-2)"
                  strokeOpacity={on ? 0.9 : 0.45}
                  strokeWidth={1}
                  vectorEffect="non-scaling-stroke"
                  style={{ transition: "fill 0.8s var(--ease), stroke-opacity 0.8s var(--ease)" }}
                />
              );
            })}
          </g>
          {/* reference cities */}
          <g>
            {cities.map((c) => {
              const p = project(c.lat, c.lon);
              return (
                <g key={c.name}>
                  <rect x={p.x - 1.5 / zoom} y={p.y - 1.5 / zoom} width={3 / zoom} height={3 / zoom} fill="var(--color-navy)" />
                  <text x={p.x + 5 / zoom} y={p.y + 3 / zoom} fontSize={9 / zoom} fill="var(--color-mute)" fontFamily="var(--font-mono)">
                    {c.name}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>

        {/* Leader line + card */}
        {card && activePin && (
          <>
            <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <polyline
                key={activePin.ref}
                className="av-leader"
                points={`${card.px.left},${card.px.top} ${card.side === "r" ? card.left - 14 : card.left + Math.min(260, size.w * 0.6) + 14},${card.px.top} ${card.side === "r" ? card.left : card.left + Math.min(260, size.w * 0.6)},${card.top + 16}`}
                fill="none"
                stroke="var(--color-navy)"
                strokeWidth={1}
              />
            </svg>
            <div
              className="av-card pointer-events-none absolute bg-stone p-4"
              style={{ left: card.left, top: card.top, width: Math.min(260, size.w * 0.6), border: "1px solid var(--color-navy)" }}
            >
              <p className="t-mono mute">{activePin.ref} · {activePin.regionName}</p>
              <p className="t-small mt-2 leading-snug text-navy">{activePin.title}</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 rule-t pt-2">
                <div>
                  <dt className="t-label mute">{labels.altitude}</dt>
                  <dd className="t-mono text-navy">{activePin.altitude}</dd>
                </div>
                <div>
                  <dt className="t-label mute">{labels.price}</dt>
                  <dd className="t-mono text-navy">{activePin.price}</dd>
                </div>
              </dl>
            </div>
          </>
        )}

        {/* Pins */}
        {visible.map((p) => {
          const px = toPx(p.x, p.y);
          const on = active === p.ref;
          return (
            <Link
              key={p.ref}
              href={p.href}
              ref={(el) => {
                pinRefs.current[p.ref] = el;
              }}
              data-pin
              data-cursor={labels.view}
              aria-label={`${p.ref}, ${p.title}, ${p.place}`}
              onMouseEnter={() => setActive(p.ref)}
              onFocus={() => setActive(p.ref)}
              className="absolute -ml-3 -mt-3 flex h-6 w-6 items-center justify-center focus-visible:outline-offset-2"
              style={{ left: px.left, top: px.top }}
            >
              <span className={`block h-[9px] w-[9px] rounded-full border border-navy transition-transform duration-500 ${on ? "scale-150 bg-navy" : "bg-steel"}`} />
              {on && <span className="absolute h-6 w-6 rounded-full border border-steel" />}
            </Link>
          );
        })}

        <p className="t-mono mute pointer-events-none absolute bottom-3 left-3 text-[10px]">{labels.credit}</p>
        <p className="t-mono mute pointer-events-none absolute bottom-3 right-3 text-[10px]">
          {region ? regions.find((r) => r.id === region)?.name : "Italia"} · ×{zoom.toFixed(1)}
        </p>
      </div>
    </div>
  );
}
