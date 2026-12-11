import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, href, locales, type Locale } from "@/lib/i18n";
import { getPropertiesByRegion, getRegion, getRegions } from "@/lib/data";
import { toPins } from "@/lib/pins";
import { toRows } from "@/lib/rows";
import { coords } from "@/lib/format";
import { alternates } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHead } from "@/components/ui/SectionHead";
import { ItalyMap } from "@/components/map/ItalyMap";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import Image from "next/image";

export function generateStaticParams() {
  return locales.flatMap((locale) => getRegions().map((r) => ({ locale, id: r.id })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; id: string }> }): Promise<Metadata> {
  const { locale, id } = await params;
  const r = getRegion(id);
  if (!r) return {};
  return { title: r.name, description: r.essay[0], alternates: alternates(locale, `/regions/${r.id}`) };
}

export default async function RegionPage({ params }: { params: Promise<{ locale: Locale; id: string }> }) {
  const { locale, id } = await params;
  const r = getRegion(id);
  if (!r) notFound();
  const d = getDictionary(locale);
  const props = getPropertiesByRegion(r.id);
  const rows = toRows(locale, d.labels.onRequest, props);
  const all = getRegions();
  const next = all[(all.indexOf(r) + 1) % all.length];

  return (
    <>
      <PageHeader index={`06.${String(all.indexOf(r) + 1).padStart(2, "0")}`} label={d.nav.regions} title={r.name} aside={<p className="t-mono mute">{coords(r.coords)}</p>} lead={r.essay[0]} seed={17 + all.indexOf(r)} />

      <section className="wrap pb-24 md:pb-36">
        <div className="grid-12 gap-y-14">
          <div className="col-span-12 md:col-span-7">
            <SectionHead index="01" label={d.regionsPage.essay} />
            <div className="mt-10 space-y-6 md:pr-10">
              {r.essay.slice(1).map((t, i) => (
                <SplitReveal key={i} as="p" className="t-display-m">{t}</SplitReveal>
              ))}
            </div>
            <Reveal as="dl" className="mt-16 grid grid-cols-2 gap-x-[var(--gutter)] rule-t">
              {r.facts.map((f) => (
                <div key={f.label} data-reveal-item className="rule-b py-4">
                  <dt className="t-label mute">{f.label}</dt>
                  <dd className="t-mono mt-2">{f.value}</dd>
                </div>
              ))}
            </Reveal>
          </div>
          <div className="col-span-12 md:col-span-5 lg:col-span-4 lg:col-start-9">
            <ItalyMap
              pins={toPins(locale, d.labels.onRequest, props)}
              regions={all.map((x) => ({ id: x.id, name: x.short }))}
              region={r.id}
              showFilter={false}
              labels={{ all: d.index.all, view: d.collection.view, altitude: d.labels.altitude, price: d.labels.price, credit: d.index.mapCredit, filter: d.labels.region }}
            />
          </div>
        </div>
      </section>

      <section className="wrap pb-24 md:pb-36" aria-labelledby="region-res">
        <SectionHead index="02" label={d.regionsPage.residences} aside={String(props.length).padStart(2, "0")} />
        <h2 id="region-res" className="sr-only">{d.regionsPage.residences}</h2>
        {rows.length === 0 ? (
          <div className="mt-10 grid-12 gap-y-6">
            <p className="t-lead col-span-12 md:col-span-6">{d.regionsPage.none}</p>
            <div className="col-span-12 md:col-span-4 md:col-start-9 md:text-right">
              <Link href={href(locale, "/contact")} className="btn">{d.cta.button} <span className="btn-arrow" aria-hidden="true" /></Link>
            </div>
          </div>
        ) : (
          <Reveal as="ul" className="mt-10">
            {rows.map((p) => (
              <li key={p.ref} data-reveal-item className="rule-b">
                <Link href={p.href} className="group grid-12 items-center gap-y-4 py-6" data-cursor={d.collection.view}>
                  <span className="relative col-span-12 aspect-[16/10] overflow-hidden md:col-span-3">
                    <Image src={p.src} alt="" fill sizes="(min-width:768px) 25vw, 100vw" placeholder={p.blur ? "blur" : "empty"} blurDataURL={p.blur} className="object-cover transition-transform duration-[1400ms] ease-[var(--ease)] group-hover:scale-[1.04]" />
                  </span>
                  <span className="t-mono mute col-span-3 md:col-span-1 md:col-start-5">{p.ref}</span>
                  <span className="col-span-9 md:col-span-4">
                    <span className="t-heading block"><span className="u-wipe">{p.title}</span></span>
                    <span className="t-mono mute mt-1 block">{p.locality} · {p.fAltitude}</span>
                  </span>
                  <span className="t-mono col-span-6 md:col-span-1">{p.fLiving}</span>
                  <span className="t-mono col-span-6 text-right md:col-span-2">{p.fPrice}</span>
                </Link>
              </li>
            ))}
          </Reveal>
        )}
      </section>

      <Link href={href(locale, `/regions/${next.id}`)} className="group block">
        <div className="wrap"><div className="flex items-baseline justify-between rule-t py-14 md:py-20">
          <span className="t-label mute">{d.property.next}</span>
          <span className="t-display-m"><span className="u-wipe">{next.name}</span> →</span>
        </div></div>
      </Link>
    </>
  );
}
