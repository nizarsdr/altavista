"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Flip } from "gsap/Flip";
import { gsap, reducedMotion, setupGsap } from "@/lib/motion";
import { ItalyMap, type MapPin } from "@/components/map/ItalyMap";

export type IndexRow = {
  ref: string;
  href: string;
  title: string;
  locality: string;
  region: string;
  regionName: string;
  type: string;
  typeName: string;
  status: string;
  statusName: string;
  altitude: number;
  living: number;
  price: number | null;
  lat: number;
  lon: number;
  src: string;
  blur?: string;
  // pre-formatted
  fAltitude: string;
  fLiving: string;
  fPrice: string;
};

type View = "table" | "map" | "gallery";
type SortKey = "ref" | "region" | "type" | "living" | "price";

type Labels = {
  count: string;
  views: Record<View, string>;
  view: string;
  filters: string;
  region: string;
  type: string;
  priceBand: string;
  areaBand: string;
  all: string;
  reset: string;
  residence: string;
  empty: string;
  priceBands: Record<string, string>;
  areaBands: Record<string, string>;
  reference: string;
  altitude: string;
  area: string;
  price: string;
  mapCredit: string;
  status: string;
};

const priceTest: Record<string, (p: number | null) => boolean> = {
  lt3: (p) => p != null && p < 3_000_000,
  "3to6": (p) => p != null && p >= 3_000_000 && p <= 6_000_000,
  gt6: (p) => p != null && p > 6_000_000,
  request: (p) => p == null,
};
const areaTest: Record<string, (a: number) => boolean> = {
  lt300: (a) => a < 300,
  "300to600": (a) => a >= 300 && a <= 600,
  gt600: (a) => a > 600,
};

/**
 * The full collection as a register: sortable columns, filters by region,
 * type, price band and area, and Table / Map / Gallery views. State is kept
 * in the URL query so filtered views can be shared. Filtering animates with
 * GSAP Flip (rows/tiles glide, leavers fade).
 */
export function CollectionIndex({
  rows,
  regions,
  types,
  labels,
}: {
  rows: IndexRow[];
  regions: { id: string; name: string }[];
  types: { id: string; name: string }[];
  labels: Labels;
}) {
  const [view, setView] = useState<View>("table");
  const [region, setRegion] = useState<string | null>(null);
  const [type, setType] = useState<string | null>(null);
  const [priceBand, setPriceBand] = useState<string | null>(null);
  const [areaBand, setAreaBand] = useState<string | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 }>({ key: "ref", dir: 1 });
  const list = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const hydrated = useRef(false);

  // Read initial state from the URL
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const v = q.get("view");
    if (v === "map" || v === "gallery" || v === "table") setView(v);
    setRegion(q.get("region"));
    setType(q.get("type"));
    setPriceBand(q.get("price"));
    setAreaBand(q.get("area"));
    const s = q.get("sort");
    if (s) {
      const [k, d] = s.split(".");
      setSort({ key: k as SortKey, dir: d === "desc" ? -1 : 1 });
    }
    hydrated.current = true;
    setupGsap();
    gsap.registerPlugin(Flip);
  }, []);

  // Write state to the URL
  useEffect(() => {
    if (!hydrated.current) return;
    const q = new URLSearchParams();
    if (view !== "table") q.set("view", view);
    if (region) q.set("region", region);
    if (type) q.set("type", type);
    if (priceBand) q.set("price", priceBand);
    if (areaBand) q.set("area", areaBand);
    if (sort.key !== "ref" || sort.dir !== 1) q.set("sort", `${sort.key}.${sort.dir === 1 ? "asc" : "desc"}`);
    const qs = q.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  }, [view, region, type, priceBand, areaBand, sort]);

  const filtered = useMemo(() => {
    const r = rows.filter(
      (x) =>
        (!region || x.region === region) &&
        (!type || x.type === type) &&
        (!priceBand || priceTest[priceBand]?.(x.price)) &&
        (!areaBand || areaTest[areaBand]?.(x.living)),
    );
    const val = (x: IndexRow): string | number => {
      switch (sort.key) {
        case "price":
          return x.price ?? Number.MAX_SAFE_INTEGER; // on request sorts last
        case "living":
          return x.living;
        case "region":
          return x.regionName;
        case "type":
          return x.typeName;
        default:
          return x.ref;
      }
    };
    return [...r].sort((a, b) => {
      const va = val(a), vb = val(b);
      return (va < vb ? -1 : va > vb ? 1 : 0) * sort.dir;
    });
  }, [rows, region, type, priceBand, areaBand, sort]);

  // Capture layout before a change, animate after render
  const change = (fn: () => void) => {
    if (list.current && !reducedMotion()) {
      flipState.current = Flip.getState(list.current.querySelectorAll("[data-flip]"));
    }
    fn();
  };
  useLayoutEffect(() => {
    const st = flipState.current;
    if (!st || !list.current) return;
    flipState.current = null;
    Flip.from(st, {
      targets: list.current.querySelectorAll("[data-flip]"),
      duration: 0.9,
      ease: "av",
      absolute: false,
      nested: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, ease: "av" }),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.4 }),
    });
  }, [filtered]);

  const reset = () => change(() => {
    setRegion(null);
    setType(null);
    setPriceBand(null);
    setAreaBand(null);
  });
  const anyFilter = region || type || priceBand || areaBand;

  const sortBy = (key: SortKey) =>
    change(() => setSort((s) => (s.key === key ? { key, dir: (s.dir * -1) as 1 | -1 } : { key, dir: 1 })));

  const pins: MapPin[] = filtered.map((r) => ({
    ref: r.ref,
    href: r.href,
    title: r.title,
    place: r.locality,
    region: r.region,
    regionName: r.regionName,
    lat: r.lat,
    lon: r.lon,
    altitude: r.fAltitude,
    price: r.fPrice,
  }));

  return (
    <div>
      {/* Controls */}
      <div className="grid-12 gap-y-6 rule-t pt-5">
        <div className="col-span-12 flex items-baseline gap-3 lg:col-span-3">
          <span className="t-display-m t-num" aria-live="polite" aria-atomic="true">
            {String(filtered.length).padStart(2, "0")}
          </span>
          <span className="t-label mute">/ {String(rows.length).padStart(2, "0")} {labels.count}</span>
        </div>

        <fieldset className="col-span-12 grid grid-cols-2 gap-x-[var(--gutter)] gap-y-5 md:grid-cols-4 lg:col-span-7">
          <legend className="sr-only">{labels.filters}</legend>
          <Select label={labels.region} value={region} onChange={(v) => change(() => setRegion(v))} all={labels.all} options={regions.map((r) => ({ value: r.id, label: r.name }))} />
          <Select label={labels.type} value={type} onChange={(v) => change(() => setType(v))} all={labels.all} options={types.map((t) => ({ value: t.id, label: t.name }))} />
          <Select label={labels.priceBand} value={priceBand} onChange={(v) => change(() => setPriceBand(v))} all={labels.all} options={Object.entries(labels.priceBands).map(([value, label]) => ({ value, label }))} />
          <Select label={labels.areaBand} value={areaBand} onChange={(v) => change(() => setAreaBand(v))} all={labels.all} options={Object.entries(labels.areaBands).map(([value, label]) => ({ value, label }))} />
        </fieldset>

        <div className="col-span-12 flex items-end justify-between gap-6 lg:col-span-2 lg:flex-col lg:items-end">
          <div role="group" aria-label={labels.view} className="flex gap-4">
            {(["table", "map", "gallery"] as View[]).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`t-label transition-opacity duration-500 ${view === v ? "u-wipe opacity-100" : "opacity-50 hover:opacity-100"}`}
                style={view === v ? { backgroundSize: "100% 1px" } : undefined}
              >
                {labels.views[v]}
              </button>
            ))}
          </div>
          <button type="button" onClick={reset} disabled={!anyFilter} className="t-label mute u-wipe disabled:opacity-30">
            {labels.reset}
          </button>
        </div>
      </div>

      <div ref={list} className="mt-10 md:mt-14">
        {filtered.length === 0 && <p className="t-lead mute max-w-[52ch] rule-t py-10">{labels.empty}</p>}

        {view === "table" && filtered.length > 0 && <Table rows={filtered} sort={sort} sortBy={sortBy} labels={labels} />}

        {view === "gallery" && (
          <ul className="grid-12 gap-y-14">
            {filtered.map((r) => (
              <li key={r.ref} data-flip={r.ref} className="col-span-12 sm:col-span-6 lg:col-span-4">
                <Link href={r.href} className="group block" data-cursor={labels.view}>
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <Image src={r.src} alt="" fill sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" placeholder={r.blur ? "blur" : "empty"} blurDataURL={r.blur} className="object-cover transition-transform duration-[1400ms] ease-[var(--ease)] group-hover:scale-[1.03]" />
                  </div>
                  <div className="mt-4 flex items-baseline justify-between rule-t pt-3">
                    <span className="t-mono mute">{r.ref}</span>
                    <span className="t-mono">{r.fPrice}</span>
                  </div>
                  <p className="t-heading mt-2"><span className="u-wipe">{r.title}</span></p>
                  <p className="t-mono mute mt-2">{r.locality} · {r.fAltitude} · {r.fLiving}</p>
                </Link>
              </li>
            ))}
          </ul>
        )}

        {view === "map" && (
          <div className="grid-12 gap-y-10">
            <div className="col-span-12 md:col-span-8 lg:col-span-6 lg:col-start-2">
              <ItalyMap
                pins={pins}
                regions={regions}
                region={region}
                onRegionChange={(id) => setRegion(id)}
                showFilter={false}
                labels={{ all: labels.all, view: labels.view, altitude: labels.altitude, price: labels.price, credit: labels.mapCredit, filter: labels.region }}
              />
            </div>
            <ol className="col-span-12 md:col-span-4 lg:col-span-4 lg:col-start-9">
              {filtered.map((r, i) => (
                <li key={r.ref} className="rule-b first:rule-t">
                  <Link href={r.href} className="group flex items-baseline gap-4 py-3">
                    <span className="t-mono mute w-6">{String(i + 1).padStart(2, "0")}</span>
                    <span className="flex-1">
                      <span className="t-small block"><span className="u-wipe">{r.title}</span></span>
                      <span className="t-mono mute">{r.ref} · {r.regionName}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}

/** Minimal select: label above, hairline below, native control for accessibility. */
function Select({
  label,
  value,
  onChange,
  options,
  all,
}: {
  label: string;
  value: string | null;
  onChange: (v: string | null) => void;
  options: { value: string; label: string }[];
  all: string;
}) {
  return (
    <label className="block">
      <span className="t-label mute block">{label}</span>
      <span className="relative mt-2 block border-b border-[var(--rule-strong)]">
        <select
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value || null)}
          className="t-small w-full cursor-pointer appearance-none bg-transparent py-2 pr-6 outline-none focus-visible:outline-1 focus-visible:outline-offset-2"
        >
          <option value="">{all}</option>
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <span aria-hidden="true" className="pointer-events-none absolute right-1 top-1/2 h-[6px] w-[6px] -translate-y-3/4 rotate-45 border-b border-r border-current" />
      </span>
    </label>
  );
}

/** Register table with sortable headers and a floating image preview on hover. */
function Table({
  rows,
  sort,
  sortBy,
  labels,
}: {
  rows: IndexRow[];
  sort: { key: SortKey; dir: 1 | -1 };
  sortBy: (k: SortKey) => void;
  labels: Labels;
}) {
  const [hover, setHover] = useState<IndexRow | null>(null);
  const preview = useRef<HTMLDivElement>(null);
  const pos = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = preview.current;
    if (!el) return;
    const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      pos.current = { x: e.clientX, y: e.clientY };
      xTo(e.clientX + 24);
      yTo(e.clientY - 90);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const Th = ({ k, children, className = "" }: { k?: SortKey; children: React.ReactNode; className?: string }) => (
    <th scope="col" className={`t-label mute py-3 text-left font-medium ${className}`} aria-sort={k && sort.key === k ? (sort.dir === 1 ? "ascending" : "descending") : undefined}>
      {k ? (
        <button type="button" onClick={() => sortBy(k)} className="group inline-flex items-center gap-2 hover:text-[var(--fg)]">
          {children}
          <span aria-hidden="true" className={`inline-block transition-transform duration-500 ${sort.key === k ? "opacity-100" : "opacity-0 group-hover:opacity-50"} ${sort.key === k && sort.dir === -1 ? "rotate-180" : ""}`}>
            ↑
          </span>
        </button>
      ) : (
        children
      )}
    </th>
  );

  return (
    <>
      <table className="w-full border-collapse">
        <caption className="sr-only">{labels.count}</caption>
        <thead className="hidden md:table-header-group">
          <tr className="rule-b">
            <Th k="ref" className="w-[9%]">{labels.reference}</Th>
            <Th className="w-[33%]">{labels.residence}</Th>
            <Th k="region">{labels.region}</Th>
            <Th k="type">{labels.type}</Th>
            <Th className="text-right">{labels.altitude}</Th>
            <Th k="living" className="text-right">{labels.area}</Th>
            <Th k="price" className="text-right">{labels.price}</Th>
          </tr>
        </thead>
        <tbody onMouseLeave={() => setHover(null)}>
          {rows.map((r) => (
            <tr
              key={r.ref}
              data-flip={r.ref}
              className="group relative grid grid-cols-[auto_1fr] gap-x-4 rule-b py-4 transition-colors duration-500 hover:bg-stone-2/70 md:table-row md:py-0"
              onMouseEnter={() => setHover(r)}
            >
              <td className="t-mono mute md:py-5">{r.ref}</td>
              <td className="md:py-5 md:pr-6">
                <Link href={r.href} className="t-small block font-normal after:absolute after:inset-0 after:content-['']" data-cursor={labels.view}>
                  <span className="u-wipe">{r.title}</span>
                </Link>
                <span className="t-mono mute mt-1 block">
                  {r.locality}
                  {r.status !== "available" && <span className="ml-2 text-[var(--fg)]">· {r.statusName}</span>}
                </span>
              </td>
              <td className="t-small col-start-2 md:py-5">
                <span className="md:hidden mute">{labels.region}: </span>
                {r.regionName}
              </td>
              <td className="t-small col-start-2 md:py-5">{r.typeName}</td>
              <td className="t-mono col-start-2 md:py-5 md:text-right">{r.fAltitude}</td>
              <td className="t-mono col-start-2 md:py-5 md:text-right">{r.fLiving}</td>
              <td className="t-mono col-start-2 md:py-5 md:text-right">{r.fPrice}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Floating preview (fine pointers) */}
      <div
        ref={preview}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] hidden w-[280px] transition-opacity duration-500 md:block"
        style={{ opacity: hover ? 1 : 0 }}
      >
        {rows.map((r) => (
          <div key={r.ref} className="absolute inset-x-0 top-0 aspect-[16/10] overflow-hidden transition-opacity duration-500" style={{ opacity: hover?.ref === r.ref ? 1 : 0 }}>
            <Image src={r.src} alt="" fill sizes="280px" className="object-cover" placeholder={r.blur ? "blur" : "empty"} blurDataURL={r.blur} />
          </div>
        ))}
      </div>
    </>
  );
}
