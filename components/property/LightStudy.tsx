"use client";

import Image from "next/image";
import { useId, useMemo, useState } from "react";
import { dayBounds, hhmm, localDate, seasons, sunPath, sunPosition, type Season } from "@/lib/sun";

/**
 * Light study: a time-of-day slider (sunrise to sunset) and a season switch.
 * The image grade shifts with the sun's altitude, a light sweep follows its
 * azimuth relative to the main facade, and a plan-view sun-path diagram
 * shows the arc for the chosen season, the current sun, and the facade's
 * orientation. All positions are computed for the property's coordinates.
 */
/** Round for SVG output so server and client markup match exactly. */
const r2 = (n: number) => Math.round(n * 100) / 100;

export function LightStudy({
  lat,
  lon,
  bearing,
  src,
  blur,
  labels,
}: {
  lat: number;
  lon: number;
  bearing: number;
  src: string;
  blur?: string;
  labels: {
    title: string;
    lead: string;
    time: string;
    season: string;
    seasons: Record<Season, string>;
    sunrise: string;
    sunset: string;
    daylight: string;
    altitude: string;
    azimuth: string;
    facade: string;
    note: string;
  };
}) {
  const id = useId();
  const [season, setSeason] = useState<Season>("equinox");
  const bounds = useMemo(() => dayBounds(season, lat, lon), [season, lat, lon]);
  const path = useMemo(() => sunPath(season, lat, lon), [season, lat, lon]);
  const [t, setT] = useState(0.35); // 0..1 between sunrise and sunset
  const minutes = bounds.rise + (bounds.set - bounds.rise) * t;
  const sun = sunPosition(localDate(season, minutes), lat, lon);

  // ---- grade: driven by altitude; only palette tones (navy, steel, white) ----
  const alt = Math.max(0, sun.altitude);
  const k = Math.min(1, alt / 45); // 0 at horizon, 1 high sun
  const brightness = 0.72 + k * 0.38;
  const contrast = 0.92 + k * 0.16;
  const navyVeil = 0.42 * (1 - k) ** 1.6; // dusk veil
  const steelVeil = 0.18 * Math.sin(Math.PI * Math.min(1, alt / 20)) * (1 - k); // cool low light
  // light sweep: direction of incoming light across the frame, relative to the facade
  const rel = ((sun.azimuth - bearing + 540) % 360) - 180; // -180..180, 0 = sun facing facade
  const facing = Math.cos((rel * Math.PI) / 180); // 1 = frontal light
  const sweepAngle = 90 + rel * 0.5;

  // ---- diagram geometry (plan view, north up) ----
  const R = 120, C = 150;
  const polar = (az: number, al: number) => {
    const r = R * (1 - Math.max(0, al) / 90);
    const a = (az - 90) * (Math.PI / 180);
    return { x: r2(C + r * Math.cos(a)), y: r2(C + r * Math.sin(a)) };
  };
  const arc = path.map((p) => polar(p.azimuth, p.altitude));
  const arcD = arc.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const s = polar(sun.azimuth, sun.altitude);
  const fa = (bearing - 90) * (Math.PI / 180);

  const daylight = bounds.set - bounds.rise;

  return (
    <div className="grid-12 gap-y-10">
      {/* Image with grade */}
      <div className="relative col-span-12 aspect-[16/10] overflow-hidden lg:col-span-8">
        <Image
          src={src}
          alt=""
          fill
          sizes="(min-width: 1024px) 66vw, 100vw"
          placeholder={blur ? "blur" : "empty"}
          blurDataURL={blur}
          className="object-cover transition-[filter] duration-700"
          style={{ filter: `brightness(${brightness.toFixed(3)}) contrast(${contrast.toFixed(3)}) saturate(${(0.85 + k * 0.15).toFixed(2)})` }}
        />
        <div className="absolute inset-0 bg-navy transition-opacity duration-700" style={{ opacity: +navyVeil.toFixed(3) }} />
        <div className="absolute inset-0 bg-steel mix-blend-multiply transition-opacity duration-700" style={{ opacity: +steelVeil.toFixed(3) }} />
        <div
          className="absolute inset-0 transition-opacity duration-700"
          style={{
            background: `linear-gradient(${sweepAngle}deg, rgb(255 255 255 / ${(0.22 * Math.max(0, facing) * (0.4 + k)).toFixed(3)}), transparent 60%)`,
            mixBlendMode: "soft-light",
          }}
        />
        {/* readout */}
        <div className="absolute left-4 top-4 bg-stone/90 px-3 py-2">
          <p className="t-mono text-navy">
            {hhmm(minutes)} · {seasons[season].label}
          </p>
        </div>
      </div>

      {/* Instrument */}
      <div className="col-span-12 lg:col-span-4">
        <svg viewBox="0 0 300 300" className="mx-auto block w-full max-w-[340px]" role="img" aria-label={`${labels.altitude} ${sun.altitude.toFixed(0)}°, ${labels.azimuth} ${sun.azimuth.toFixed(0)}°`}>
          {/* altitude rings */}
          {[0, 30, 60].map((a) => (
            <circle key={a} cx={C} cy={C} r={R * (1 - a / 90)} fill="none" stroke="var(--rule)" strokeDasharray={a ? "2 3" : undefined} />
          ))}
          {/* cardinal ticks */}
          {["N", "E", "S", "W"].map((d, i) => {
            const a = (i * 90 - 90) * (Math.PI / 180);
            return (
              <g key={d}>
                <line x1={r2(C + (R - 6) * Math.cos(a))} y1={r2(C + (R - 6) * Math.sin(a))} x2={r2(C + (R + 6) * Math.cos(a))} y2={r2(C + (R + 6) * Math.sin(a))} stroke="var(--color-navy)" />
                <text x={r2(C + (R + 18) * Math.cos(a))} y={r2(C + (R + 18) * Math.sin(a) + 3.5)} textAnchor="middle" fontSize="10" fontFamily="var(--font-mono)" fill="var(--color-navy)">
                  {d}
                </text>
              </g>
            );
          })}
          {Array.from({ length: 36 }, (_, i) => {
            const a = (i * 10 - 90) * (Math.PI / 180);
            return <line key={i} x1={r2(C + R * Math.cos(a))} y1={r2(C + R * Math.sin(a))} x2={r2(C + (R - 3) * Math.cos(a))} y2={r2(C + (R - 3) * Math.sin(a))} stroke="var(--color-navy-2)" strokeOpacity={0.5} />;
          })}
          {/* facade orientation */}
          <g>
            <line x1={C} y1={C} x2={r2(C + R * Math.cos(fa))} y2={r2(C + R * Math.sin(fa))} stroke="var(--color-navy)" strokeDasharray="4 3" />
            <rect x={C - 14} y={C - 9} width={28} height={18} fill="var(--color-navy)" transform={`rotate(${bearing - 180} ${C} ${C})`} />
            <line x1={C - 14} y1={C + 9} x2={C + 14} y2={C + 9} stroke="var(--color-steel)" strokeWidth={2} transform={`rotate(${bearing - 180} ${C} ${C})`} />
          </g>
          {/* sun path */}
          <path d={arcD} fill="none" stroke="var(--color-navy)" strokeWidth={1.25} />
          {path
            .filter((p) => p.m % 60 < 10)
            .map((p) => {
              const q = polar(p.azimuth, p.altitude);
              return <circle key={p.m} cx={q.x} cy={q.y} r={1.6} fill="var(--color-navy)" />;
            })}
          {/* rays to sun */}
          <line x1={C} y1={C} x2={s.x} y2={s.y} stroke="var(--color-steel)" />
          <circle cx={s.x} cy={s.y} r={7} fill="var(--color-steel)" stroke="var(--color-navy)" />
        </svg>

        <dl className="mt-6 grid grid-cols-2 gap-x-6 rule-t">
          {[
            [labels.sunrise, hhmm(bounds.rise)],
            [labels.sunset, hhmm(bounds.set)],
            [labels.altitude, `${sun.altitude.toFixed(1)}°`],
            [labels.azimuth, `${sun.azimuth.toFixed(0)}°`],
            [labels.daylight, `${Math.floor(daylight / 60)} h ${String(daylight % 60).padStart(2, "0")}`],
            [labels.facade, `${bearing}°`],
          ].map(([k2, v]) => (
            <div key={k2} className="flex items-baseline justify-between rule-b py-2.5">
              <dt className="t-label mute">{k2}</dt>
              <dd className="t-mono">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Controls */}
      <div className="col-span-12 grid-12 gap-y-6 rule-t pt-6">
        <div className="col-span-12 lg:col-span-8">
          <label htmlFor={`${id}-t`} className="t-label mute flex justify-between">
            <span>{labels.time}</span>
            <span className="t-mono">{hhmm(minutes)}</span>
          </label>
          <input
            id={`${id}-t`}
            type="range"
            min={0}
            max={1000}
            value={Math.round(t * 1000)}
            onChange={(e) => setT(+e.target.value / 1000)}
            aria-valuetext={`${hhmm(minutes)}, ${labels.altitude} ${sun.altitude.toFixed(0)}°`}
            className="av-range mt-4 w-full"
          />
          <div className="t-mono mute mt-2 flex justify-between">
            <span>{hhmm(bounds.rise)}</span>
            <span>{hhmm((bounds.rise + bounds.set) / 2)}</span>
            <span>{hhmm(bounds.set)}</span>
          </div>
        </div>
        <fieldset className="col-span-12 lg:col-span-4">
          <legend className="t-label mute">{labels.season}</legend>
          <div className="mt-4 grid grid-cols-3 border border-[var(--rule-strong)]">
            {(Object.keys(seasons) as Season[]).map((se) => (
              <label key={se} className={`t-label cursor-pointer px-2 py-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:-outline-offset-4 has-[:focus-visible]:outline-steel text-center transition-colors duration-500 ${season === se ? "bg-navy text-white" : "hover:bg-stone-2"}`}>
                <input type="radio" name={`${id}-season`} value={se} checked={season === se} onChange={() => setSeason(se)} className="sr-only" />
                {labels.seasons[se]}
              </label>
            ))}
          </div>
        </fieldset>
        <p className="t-small mute col-span-12">{labels.note}</p>
      </div>
    </div>
  );
}
