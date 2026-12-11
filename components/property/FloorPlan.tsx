"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { plans, type Room } from "@/content/plans";
import type { PlanTemplate } from "@/content/types";
import { setupGsap, reducedMotion } from "@/lib/motion";

/**
 * Line-drawn floor plans that draw themselves on scroll (stroke-dashoffset),
 * with floor tabs and room hover/focus to highlight and read areas.
 * Areas are indicative: derived from the template and stated living area.
 */
export function FloorPlan({
  template,
  living,
  plot,
  labels,
}: {
  template: PlanTemplate;
  living: number;
  plot: number | null;
  labels: { floors: string; room: string; area: string; total: string; floorTotal: string; indicative: string; plot: string; north: string };
}) {
  const plan = plans[template];
  const [floorIdx, setFloorIdx] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const uid = useId();
  const floor = plan.floors[floorIdx];

  // m² per drawing unit², from the floor's share of the living area
  const { scale, rooms } = useMemo(() => {
    const indoor = floor.rooms.filter((r) => !r.outdoor).reduce((s, r) => s + r.w * r.h, 0);
    const sc = (living * floor.share) / indoor;
    return { scale: sc, rooms: floor.rooms.map((r) => ({ ...r, area: Math.round(r.w * r.h * sc) })) };
  }, [floor, living]);
  const mPerUnit = Math.sqrt(scale);
  const bar = 10 / mPerUnit; // 10 m in drawing units

  const bounds = useMemo(() => {
    const xs = floor.rooms.flatMap((r) => [r.x, r.x + r.w]);
    const ys = floor.rooms.flatMap((r) => [r.y, r.y + r.h]);
    return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
  }, [floor]);

  // Draw on scroll / on floor change
  useEffect(() => {
    const el = svg.current;
    if (!el || reducedMotion()) return;
    const g = setupGsap();
    const ctx = g.context(() => {
      const lines = el.querySelectorAll("[data-draw]");
      const text = el.querySelectorAll("[data-label]");
      g.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
      g.set(text, { opacity: 0 });
      const tl = g.timeline({ scrollTrigger: { trigger: el, start: "top 80%", once: true } });
      tl.to(lines, { strokeDashoffset: 0, duration: 1.4, stagger: 0.05, ease: "av" }).to(text, { opacity: 1, duration: 0.8, stagger: 0.03 }, "-=0.8");
    }, el);
    return () => ctx.revert();
  }, [floorIdx]);

  const indoorTotal = rooms.filter((r) => !r.outdoor).reduce((s, r) => s + r.area, 0);

  return (
    <div className="grid-12 gap-y-8">
      <div className="col-span-12 lg:col-span-8">
        {plan.floors.length > 1 && (
          <div role="tablist" aria-label={labels.floors} className="mb-6 flex gap-6">
            {plan.floors.map((f, i) => (
              <button
                key={f.name}
                role="tab"
                id={`${uid}-tab-${i}`}
                aria-selected={i === floorIdx}
                aria-controls={`${uid}-panel`}
                onClick={() => setFloorIdx(i)}
                className={`t-label transition-opacity duration-500 ${i === floorIdx ? "u-wipe opacity-100" : "opacity-50 hover:opacity-100"}`}
                style={i === floorIdx ? { backgroundSize: "100% 1px" } : undefined}
              >
                {f.name}
              </button>
            ))}
          </div>
        )}
        <div id={`${uid}-panel`} role={plan.floors.length > 1 ? "tabpanel" : undefined} aria-labelledby={plan.floors.length > 1 ? `${uid}-tab-${floorIdx}` : undefined} className="relative border border-[var(--rule)] bg-white/40 p-4 md:p-8">
          <svg key={floorIdx} ref={svg} viewBox={`${bounds.x0 - 6} ${bounds.y0 - 6} ${bounds.x1 - bounds.x0 + 12} ${bounds.y1 - bounds.y0 + 16}`} className="block w-full" role="img" aria-label={`${floor.name}`}>
            <defs>
              <pattern id={`${uid}-hatch`} width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="1.6" stroke="var(--color-navy-2)" strokeWidth="0.25" />
              </pattern>
            </defs>

            {plan.site && (
              <g>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <path
                    key={i}
                    data-draw
                    pathLength={1}
                    d={`M${bounds.x0 - 6} ${bounds.y0 + 4 + i * 9} C ${30} ${bounds.y0 + i * 9 - 4}, ${60} ${bounds.y0 + i * 9 + 10}, ${bounds.x1 + 6} ${bounds.y0 + i * 9 + 2}`}
                    fill="none"
                    stroke="var(--color-navy-2)"
                    strokeOpacity={0.5}
                    strokeWidth={0.15}
                  />
                ))}
                <polygon data-draw pathLength={1} points={`${bounds.x0 + 2},${bounds.y0 + 6} ${bounds.x1 - 2},${bounds.y0 + 2} ${bounds.x1},${bounds.y1} ${bounds.x0},${bounds.y1 - 2}`} fill="none" stroke="var(--color-navy)" strokeWidth={0.3} />
              </g>
            )}

            {rooms.map((r) => (
              <RoomShape key={r.id} r={r} on={hover === r.id} hatch={`url(#${uid}-hatch)`} site={!!plan.site} onEnter={() => setHover(r.id)} onLeave={() => setHover(null)} />
            ))}

            {/* outer wall */}
            {!plan.site && (
              <rect
                data-draw
                pathLength={1}
                x={bounds.x0}
                y={bounds.y0}
                width={bounds.x1 - bounds.x0}
                height={bounds.y1 - bounds.y0}
                fill="none"
                stroke="var(--color-navy)"
                strokeWidth={0.55}
              />
            )}
            {floor.doors?.map(([x, y, w, h], i) => (
              <path key={i} data-draw pathLength={1} d={w ? `M${x} ${y} a ${w} ${w} 0 0 1 ${w} ${-w}` : `M${x} ${y} a ${h} ${h} 0 0 0 ${h} ${h}`} fill="none" stroke="var(--color-navy)" strokeWidth={0.12} />
            ))}

            {/* scale bar + north */}
            <g data-label transform={`translate(${bounds.x0} ${bounds.y1 + 6})`}>
              <line x1={0} y1={0} x2={bar} y2={0} stroke="var(--color-navy)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              {[0, 0.5, 1].map((k) => (
                <line key={k} x1={bar * k} y1={-1} x2={bar * k} y2={1} stroke="var(--color-navy)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
              ))}
              <text x={bar + 2} y={1} fontSize={2.2} fontFamily="var(--font-mono)" fill="var(--color-navy)">10 m</text>
            </g>
            <g data-label transform={`translate(${bounds.x1 - 2} ${bounds.y1 + 6})`}>
              <path d="M0 -3 L1.4 1.5 L0 0.6 L-1.4 1.5 Z" fill="var(--color-navy)" />
              <text x={-6} y={1} fontSize={2.2} fontFamily="var(--font-mono)" fill="var(--color-navy)">{labels.north}</text>
            </g>
          </svg>
        </div>
        <p className="t-mono mute mt-3">{labels.indicative}</p>
      </div>

      {/* Room schedule */}
      <div className="col-span-12 lg:col-span-4">
        <table className="w-full">
          <caption className="t-label mute pb-3 text-left">{floor.name}</caption>
          <thead className="sr-only">
            <tr>
              <th scope="col">{labels.room}</th>
              <th scope="col">{labels.area}</th>
            </tr>
          </thead>
          <tbody className="rule-t">
            {rooms.map((r) => (
              <tr
                key={r.id}
                tabIndex={0}
                onMouseEnter={() => setHover(r.id)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(r.id)}
                onBlur={() => setHover(null)}
                className={`rule-b transition-colors duration-500 outline-none focus-visible:bg-stone-2 ${hover === r.id ? "bg-stone-2" : ""}`}
              >
                <td className="t-small py-2.5 pl-1">
                  {r.name}
                  {r.outdoor && <span className="mute"> ·  ext.</span>}
                </td>
                <td className="t-mono py-2.5 pr-1 text-right">{r.area}&thinsp;m²</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            {plan.floors.length > 1 && (
              <tr className="rule-b">
                <th scope="row" className="t-label mute py-3 pl-1 text-left font-medium">{labels.floorTotal}</th>
                <td className="t-mono py-3 pr-1 text-right">{indoorTotal}&thinsp;m²</td>
              </tr>
            )}
            <tr>
              <th scope="row" className="t-label py-3 pl-1 text-left font-medium">{plan.site ? labels.plot : labels.total}</th>
              <td className="t-mono py-3 pr-1 text-right">{plan.site && plot ? plot : living}&thinsp;m²</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function RoomShape({ r, on, hatch, site, onEnter, onLeave }: { r: Room & { area: number }; on: boolean; hatch: string; site: boolean; onEnter: () => void; onLeave: () => void }) {
  const fs = Math.min(2.4, r.w / 7);
  return (
    <g onMouseEnter={onEnter} onMouseLeave={onLeave} className="cursor-default">
      <rect
        x={r.x}
        y={r.y}
        width={r.w}
        height={r.h}
        fill={on ? "var(--color-steel)" : r.outdoor ? hatch : site ? "var(--color-stone-2)" : "transparent"}
        fillOpacity={on ? 0.45 : 1}
        style={{ transition: "fill 0.5s var(--ease), fill-opacity 0.5s var(--ease)" }}
      />
      <rect data-draw pathLength={1} x={r.x} y={r.y} width={r.w} height={r.h} fill="none" stroke="var(--color-navy)" strokeWidth={r.outdoor ? 0.14 : 0.2} />
      <g data-label>
        <text x={r.x + 1.6} y={r.y + 3.4} fontSize={fs} fontFamily="var(--font-sans)" fill="var(--color-navy)">
          {r.name}
        </text>
        <text x={r.x + 1.6} y={r.y + 3.4 + fs * 1.3} fontSize={fs * 0.85} fontFamily="var(--font-mono)" fill="var(--color-mute)">
          {r.area} m²
        </text>
      </g>
    </g>
  );
}
