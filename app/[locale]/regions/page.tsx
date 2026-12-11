import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, href, type Locale } from "@/lib/i18n";
import { getPropertiesByRegion, getRegions } from "@/lib/data";
import { toPins } from "@/lib/pins";
import { alternates } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { ItalyMap } from "@/components/map/ItalyMap";
import { Reveal } from "@/components/motion/Reveal";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDictionary(locale);
  return { title: d.regionsPage.title, description: d.regionsPage.lead, alternates: alternates(locale, "/regions") };
}

export default async function RegionsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDictionary(locale);
  const regions = getRegions();
  return (
    <>
      <PageHeader index="06" label={d.nav.regions} title={d.regionsPage.title} lead={d.regionsPage.lead} seed={13} />
      <section className="wrap pb-28 md:pb-40">
        <div className="grid-12 gap-y-14">
          <div className="col-span-12 md:col-span-6 lg:col-span-5">
            <div className="md:sticky md:top-[calc(var(--nav-h)+2rem)]">
              <ItalyMap
                pins={toPins(locale, d.labels.onRequest)}
                regions={regions.map((r) => ({ id: r.id, name: r.short }))}
                labels={{ all: d.index.all, view: d.collection.view, altitude: d.labels.altitude, price: d.labels.price, credit: d.index.mapCredit, filter: d.labels.region }}
              />
            </div>
          </div>
          <Reveal as="ol" className="col-span-12 md:col-span-6 lg:col-span-6 lg:col-start-7">
            {regions.map((r, i) => {
              const n = getPropertiesByRegion(r.id).length;
              return (
                <li key={r.id} data-reveal-item className="rule-t last:rule-b">
                  <Link href={href(locale, `/regions/${r.id}`)} className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-7" data-cursor={d.regionsPage.read}>
                    <span className="t-mono mute">{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="t-heading block"><span className="u-wipe">{r.name}</span></span>
                      <span className="t-small mute mt-2 block max-w-[46ch]">{r.essay[0]}</span>
                    </span>
                    <span className="t-mono text-right">
                      {String(n).padStart(2, "0")}
                      <span className="t-label mute block">{d.regionsPage.residences}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </Reveal>
        </div>
      </section>
    </>
  );
}
