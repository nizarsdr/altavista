import type { Metadata } from "next";
import { Logo, Wordmark } from "@/components/brand/Logo";
import { SectionHead } from "@/components/ui/SectionHead";
import { Crosshair } from "@/components/ui/Crosshair";
import { GridOverlay } from "@/components/ui/GridOverlay";

export const metadata: Metadata = { title: "Design specimen", robots: { index: false } };

/* Palette with WCAG contrast computed at build time. */
const palette = [
  { name: "Navy", token: "navy", hex: "#141C2B", use: "Text, dark surfaces" },
  { name: "Secondary navy", token: "navy-2", hex: "#2A3F5A", use: "Hairlines, UI" },
  { name: "Stone", token: "stone", hex: "#EDEBE6", use: "Main light surface" },
  { name: "White", token: "white", hex: "#FFFFFF", use: "Ink on navy, image frames" },
  { name: "Steel", token: "steel", hex: "#9DB4CF", use: "Accent: hover, active, pins, live" },
  { name: "Mute", token: "mute", hex: "#5B6676", use: "Secondary text on stone" },
  { name: "Mute (dark)", token: "mute-dark", hex: "#A9B2BF", use: "Secondary text on navy" },
];

function lum(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a: string, b: string) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const type = [
  { cls: "t-display-xl", name: "Display XL", spec: "300 · clamp(52–176px) · 0.92 · −0.045em", sample: "A considered view." },
  { cls: "t-display-l", name: "Display L", spec: "300 · clamp(40–112px) · 0.95 · −0.04em", sample: "Lake Como, west shore" },
  { cls: "t-display-m", name: "Display M", spec: "300 · clamp(32–68px) · 1.02 · −0.035em", sample: "Three principles" },
  { cls: "t-heading", name: "Heading", spec: "400 · clamp(22–32px) · 1.18 · −0.025em", sample: "Villa on the Tremezzina terraces" },
  { cls: "t-lead", name: "Lead", spec: "350 · clamp(18–24px) · 1.42", sample: "Residences in Italy, chosen for their position in the landscape." },
  { cls: "t-body", name: "Body", spec: "400 · 16px · 1.6", sample: "Each property is presented with its coordinates, altitude and orientation. Information is indicative and subject to verification." },
  { cls: "t-label", name: "Label", spec: "500 · 11px · uppercase · +0.12em", sample: "Reference · Region · Altitude" },
  { cls: "t-mono", name: "Mono", spec: "IBM Plex Mono · 12px · tabular", sample: "AV-0042 · 45°59′12″N 9°15′48″E · 212 m a.s.l." },
];

const spec = [
  ["Reference", "AV-0042"],
  ["Coordinates", "45°59′12″N 9°15′48″E"],
  ["Altitude", "212 m a.s.l."],
  ["Orientation", "South-west"],
  ["Living area", "640 m²"],
  ["Price", "On request"],
];

export default function Styleguide() {
  return (
    <div className="pt-[calc(var(--nav-h)+5rem)]">
      <GridOverlay />
      <header className="wrap pb-20">
        <p className="t-label mute">Design specimen · v1</p>
        <h1 className="t-display-l mt-6 max-w-[14ch]">Grid, type, colour, mark.</h1>
        <p className="t-lead mute mt-8 max-w-[44ch]">
          The working reference for Alta Vista Properties. Press Shift + G to overlay the 12-column grid on any page.
        </p>
      </header>

      {/* 01 Grid */}
      <section className="wrap pb-24" aria-labelledby="sg-grid">
        <SectionHead index="01" label="Grid" aside="12 col · fluid margin 20–80px · gutter 12–28px" />
        <h2 id="sg-grid" className="sr-only">Grid</h2>
        <div className="relative mt-10 grid-12 h-40">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="relative flex items-end rule-l rule-r bg-stone-2/60 p-2">
              <span className="t-mono mute">{String(i + 1).padStart(2, "0")}</span>
            </div>
          ))}
          <Crosshair className="-left-[5px] -top-[5px]" />
          <Crosshair className="-right-[5px] -top-[5px]" />
          <Crosshair className="-left-[5px] -bottom-[5px]" />
          <Crosshair className="-right-[5px] -bottom-[5px]" />
        </div>
      </section>

      {/* 02 Type */}
      <section className="wrap pb-24" aria-labelledby="sg-type">
        <SectionHead index="02" label="Typography" aside="Neue Haas Grotesk → Inter Tight · IBM Plex Mono" />
        <h2 id="sg-type" className="sr-only">Typography</h2>
        <div className="mt-6">
          {type.map((t) => (
            <div key={t.cls} className="grid-12 gap-y-3 rule-b py-8">
              <div className="col-span-12 md:col-span-3">
                <p className="t-label">{t.name}</p>
                <p className="t-mono mute mt-2">{t.spec}</p>
              </div>
              <p className={`${t.cls} col-span-12 md:col-span-9`}>{t.sample}</p>
            </div>
          ))}
          <div className="grid-12 gap-y-3 py-8">
            <div className="col-span-12 md:col-span-3">
              <p className="t-label">Tabular figures</p>
              <p className="t-mono mute mt-2">tnum on by default</p>
            </div>
            <p className="t-display-m t-num col-span-12 md:col-span-9">
              0123456789
              <br />
              1111 · 8888 · 2 450 000
            </p>
          </div>
        </div>
      </section>

      {/* 03 Colour */}
      <section className="wrap pb-24" aria-labelledby="sg-colour">
        <SectionHead index="03" label="Colour" aside="No red, orange, pink, purple or teal" />
        <h2 id="sg-colour" className="sr-only">Colour</h2>
        <div className="mt-10 grid-12 gap-y-10">
          {palette.map((c) => (
            <div key={c.token} className="col-span-6 md:col-span-4 lg:col-span-3">
              <div className="aspect-[4/3] border border-navy-2/25" style={{ background: c.hex }} />
              <p className="t-label mt-4">{c.name}</p>
              <p className="t-mono mute mt-1">{c.hex} · --color-{c.token}</p>
              <p className="t-small mt-2">{c.use}</p>
              <p className="t-mono mute mt-2">
                on stone {contrast(c.hex, "#EDEBE6").toFixed(1)} · on navy {contrast(c.hex, "#141C2B").toFixed(1)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 04 Mark */}
      <section className="pb-24" aria-labelledby="sg-mark">
        <div className="wrap">
          <SectionHead index="04" label="Mark" aside="Horizon + one rising contour" />
          <h2 id="sg-mark" className="sr-only">Mark</h2>
        </div>
        <div className="wrap mt-10 grid-12 gap-y-6">
          <div className="col-span-12 flex aspect-[16/7] items-center justify-center border border-navy-2/25 md:col-span-6">
            <Logo className="h-12 w-auto text-navy md:h-14" />
          </div>
          <div className="surface-navy col-span-12 flex aspect-[16/7] items-center justify-center md:col-span-6">
            <Logo className="h-12 w-auto md:h-14" />
          </div>
          <div className="col-span-6 flex aspect-square items-center justify-center border border-navy-2/25 md:col-span-3">
            <Logo variant="mark" className="h-8 w-auto" />
          </div>
          <div className="surface-navy col-span-6 flex aspect-square items-center justify-center md:col-span-3">
            <Logo variant="mark" className="h-8 w-auto" />
          </div>
          <div className="col-span-12 flex items-end border border-navy-2/25 p-6 md:col-span-6">
            <Wordmark className="w-full" />
          </div>
        </div>
      </section>

      {/* 05 Components */}
      <section className="wrap pb-32" aria-labelledby="sg-ui">
        <SectionHead index="05" label="Elements" />
        <h2 id="sg-ui" className="sr-only">Elements</h2>
        <div className="mt-10 grid-12 gap-y-12">
          <div className="col-span-12 space-y-6 md:col-span-5">
            <p className="t-label mute">Buttons — rectangular, hairline, fill wipes up</p>
            <div className="flex flex-wrap gap-4">
              <a href="#sg-ui" className="btn">
                Begin a conversation <span className="btn-arrow" aria-hidden="true" />
              </a>
            </div>
            <div className="surface-navy p-8">
              <a href="#sg-ui" className="btn">
                View the collection <span className="btn-arrow" aria-hidden="true" />
              </a>
            </div>
            <p className="t-label mute pt-6">Links — wipe underline</p>
            <p className="t-body">
              Information is <a href="#sg-ui" className="u-wipe">indicative</a> and subject to verification.
            </p>
          </div>
          <div className="col-span-12 md:col-span-6 md:col-start-7">
            <p className="t-label mute">Spec rows — hairline ruled, tabular</p>
            <dl className="mt-4 rule-t">
              {spec.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] gap-4 rule-b py-3">
                  <dt className="t-label mute self-center">{k}</dt>
                  <dd className="t-mono text-[0.8125rem]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}
