import type { Metadata } from "next";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getProperties, getRegions } from "@/lib/data";
import { toRows } from "@/lib/rows";
import { typeNames } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { CollectionIndex } from "@/components/collection/CollectionIndex";
import { alternates } from "@/lib/seo";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDictionary(locale);
  return { title: d.nav.collection, description: d.index.lead, alternates: alternates(locale, "/collection") };
}

export default async function CollectionPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDictionary(locale);
  const props = getProperties();
  const usedRegions = getRegions().filter((r) => props.some((p) => p.region === r.id));
  const usedTypes = [...new Set(props.map((p) => p.type))].map((t) => ({ id: t, name: typeNames[t] }));

  return (
    <>
      <PageHeader index="04" label={d.nav.collection} title={d.index.title} lead={d.index.lead} aside={<p className="t-mono mute">{d.index.indicative}</p>} seed={7} />
      <section className="wrap pb-28 md:pb-40">
        <CollectionIndex
          rows={toRows(locale, d.labels.onRequest)}
          regions={usedRegions.map((r) => ({ id: r.id, name: r.name }))}
          types={usedTypes}
          labels={{
            ...d.index,
            reference: d.labels.reference,
            altitude: d.labels.altitude,
            area: d.labels.living,
            price: d.labels.price,
          }}
        />
      </section>
    </>
  );
}
