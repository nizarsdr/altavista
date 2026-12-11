import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, href, locales, type Locale } from "@/lib/i18n";
import { getProperties, getProperty, regionName, plateViews } from "@/lib/data";
import { plate, plateSize } from "@/lib/plates";
import { coords, num, orientationNames, plot, price, statusNames, typeNames, area } from "@/lib/format";
import { alternates } from "@/lib/seo";
import { company } from "@/content/site";
import { SectionHead } from "@/components/ui/SectionHead";
import { Crosshair } from "@/components/ui/Crosshair";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Compass } from "@/components/property/Compass";
import { Gallery } from "@/components/property/Gallery";
import { LightStudy } from "@/components/property/LightStudy";
import { FloorPlan } from "@/components/property/FloorPlan";
import { LocationPanel } from "@/components/property/LocationPanel";
import { EnquiryBar } from "@/components/property/EnquiryBar";
import { EnquiryForm } from "@/components/forms/EnquiryForm";

export function generateStaticParams() {
  return locales.flatMap((locale) => getProperties().map((p) => ({ locale, slug: p.slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const p = getProperty(slug);
  if (!p) return {};
  return {
    title: `${p.title} · ${p.ref}`,
    description: p.summary,
    alternates: alternates(locale, `/collection/${p.slug}`),
    openGraph: { title: `${p.title} · ${p.ref}`, description: p.summary, images: [{ url: plate(p.ref).src, width: 2400, height: 1500 }] },
  };
}

export default async function PropertyPage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const p = getProperty(slug);
  if (!p) notFound();
  const d = getDictionary(locale);
  const L = d.labels, P = d.property;
  const all = getProperties();
  const next = all[(all.indexOf(p) + 1) % all.length];
  const hero = plate(p.ref);
  const win = plate(p.ref, "window");

  const spec: [string, React.ReactNode][] = [
    [L.location, `${p.locality}, ${regionName(p.region)}`],
    [L.type, typeNames[p.type]],
    [L.living, `${area(p.living)}${p.type === "land" ? " GFA" : ""}`],
    [L.plot, plot(p.plot)],
    ...(p.bedrooms ? [[P.bedrooms.charAt(0).toUpperCase() + P.bedrooms.slice(1), String(p.bedrooms)] as [string, React.ReactNode]] : []),
    [L.price, price(p.price, L.onRequest)],
  ];


  const gallery = plateViews.map((v) => ({ ...plate(p.ref, v), w: plateSize[v][0], h: plateSize[v][1], caption: P.captions[v] }));

  // JSON-LD: Residence offered by the agent (PLACEHOLDER data)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Residence",
    name: p.title,
    identifier: p.ref,
    description: p.summary,
    url: `${company.siteUrl}/${locale}/collection/${p.slug}`,
    image: `${company.siteUrl}${hero.src}`,
    address: { "@type": "PostalAddress", addressLocality: p.locality, addressRegion: p.province, addressCountry: "IT" },
    geo: { "@type": "GeoCoordinates", latitude: p.coords.lat, longitude: p.coords.lon, elevation: p.altitude },
    floorSize: { "@type": "QuantitativeValue", value: p.living, unitCode: "MTK" },
    numberOfRooms: p.rooms ?? undefined,
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Hero */}
      <header className="surface-navy relative h-[92svh] min-h-[560px] overflow-hidden" data-nav="dark">
        <Image src={hero.src} alt={`${p.title}, ${p.locality}. ${P.galleryPlaceholder}.`} fill priority sizes="100vw" placeholder={hero.blur ? "blur" : "empty"} blurDataURL={hero.blur} className="object-cover" />
        <div className="absolute inset-0 bg-navy/35" />
        <div className="wrap relative flex h-full flex-col justify-between pb-10 pt-[calc(var(--nav-h)+2rem)]">
          <div>
            <Link href={href(locale, "/collection")} className="t-label u-wipe text-white">← {P.back}</Link>
          </div>
          <div>
            <p className="t-label text-white/80">{regionName(p.region)} · {p.locality}</p>
            <SplitReveal as="h1" className="t-display-l mt-5 max-w-[18ch] text-white">{p.title}</SplitReveal>
            <p className="t-lead mt-8 max-w-[44ch] text-white">{p.summary}</p>
          </div>
        </div>
      </header>

      {/* 01 Data sheet */}
      <section className="wrap py-24 md:py-36" aria-labelledby="spec">
        <SectionHead index="01" label={P.specs} />
        <div className="mt-12 grid-12 gap-y-12">
          <div className="col-span-12 md:col-span-6 lg:col-span-6">
            <div className="md:sticky md:top-[calc(var(--nav-h)+2rem)]">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src={win.src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" placeholder={win.blur ? "blur" : "empty"} blurDataURL={win.blur} className="object-cover" />
              </div>
            </div>
          </div>
          <div className="col-span-12 md:col-span-6 lg:col-span-5 lg:col-start-8">
            <h2 id="spec" className="sr-only">{P.specs}</h2>
            <Reveal as="dl" stagger={0.04} y={8}>
              {spec.map(([k, v]) => (
                <div key={k} data-reveal-item className="grid grid-cols-2 gap-4 rule-b py-4">
                  <dt className="t-small mute">{k}</dt>
                  <dd className="t-small">{v}</dd>
                </div>
              ))}
            </Reveal>
            <p className="t-small mute mt-4">{d.index.indicative}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href={`/dossiers/${p.ref.toLowerCase()}.pdf`} className="btn" download>
                {P.dossier} <span className="btn-arrow" aria-hidden="true" />
              </a>
              <a href="#enquire" className="btn">
                {P.enquire} <span className="btn-arrow" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 02 Description + history */}
      <section className="wrap pb-24 md:pb-36" aria-labelledby="desc">
        <SectionHead index="02" label={P.description} />
        <div className="mt-12 grid-12 gap-y-10">
          <h2 id="desc" className="sr-only">{P.description}</h2>
          <div className="col-span-12 space-y-6 md:col-span-7 lg:col-span-6 lg:col-start-2">
            {p.description.map((t, i) => (
              <SplitReveal key={i} as="p" className={i === 0 ? "t-lead" : "t-body mute"}>{t}</SplitReveal>
            ))}
          </div>
          <Reveal className="col-span-12 space-y-10 md:col-span-4 md:col-start-9">
            <div data-reveal-item>
              <h3 className="t-label mute">{P.history}</h3>
              <p className="t-small mt-3">{p.history}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 03 Gallery */}
      <section className="wrap pb-24 md:pb-36" aria-labelledby="gallery">
        <SectionHead index="03" label={P.gallery} />
        <h2 id="gallery" className="sr-only">{P.gallery}</h2>
        <div className="mt-12">
          <Gallery items={gallery} labels={{ open: P.open, close: P.close, prev: P.prev, next: P.next, of: P.of, placeholder: P.galleryPlaceholder }} />
        </div>
      </section>

      {/* 04 Light study */}
      <section className="surface-white py-24 md:py-36" aria-labelledby="light">
        <div className="wrap">
          <SectionHead index="04" label={P.light.label} />
          <div className="mt-10 grid-12 gap-y-6">
            <SplitReveal as="h2" className="t-display-m col-span-12 md:col-span-7"><span id="light">{P.light.title}</span></SplitReveal>
            <p className="t-body mute col-span-12 self-end md:col-span-4 md:col-start-9">{P.light.lead}</p>
          </div>
          <div className="mt-14">
            <LightStudy lat={p.coords.lat} lon={p.coords.lon} bearing={p.bearing} src={hero.src} blur={hero.blur} labels={P.light} />
          </div>
        </div>
      </section>

      {/* 05 Plans */}
      <section className="wrap py-24 md:py-36" aria-labelledby="plans">
        <SectionHead index="05" label={P.plans.label} />
        <h2 id="plans" className="sr-only">{P.plans.title}</h2>
        <div className="mt-12">
          <FloorPlan template={p.plan} living={p.living} plot={p.plot} labels={P.plans} />
        </div>
      </section>

      {/* 07 Enquiry */}
      <section id="enquire" className="surface-navy scroll-mt-0 py-24 md:py-36" data-nav="dark" aria-labelledby="enq">
        <div className="wrap">
          <SectionHead index="07" label={P.enquire} />
          <div className="mt-12 grid-12 gap-y-12">
            <div className="col-span-12 md:col-span-5">
              <h2 id="enq" className="t-display-m">
                {P.enquireTitle}
              </h2>
              <p className="t-body mute mt-6 max-w-[40ch]">{P.enquireText}</p>
            </div>
            <div className="col-span-12 md:col-span-6 md:col-start-7">
              <EnquiryForm labels={d.form} reference={p.ref} compact defaultMessage={`${P.enquireMessage} ${p.ref}, ${p.title}.`} />
            </div>
          </div>
        </div>
      </section>

      {/* Next residence */}
      <Link href={href(locale, `/collection/${next.slug}`)} className="group block" data-cursor={P.nextResidence}>
        <div className="wrap grid-12 items-end gap-y-6 py-16 md:py-24">
          <div className="col-span-12 md:col-span-7">
            <p className="t-label mute">{P.nextResidence}</p>
            <p className="t-display-m mt-4"><span className="u-wipe">{next.title}</span></p>
          </div>
          <div className="relative col-span-12 aspect-[16/7] overflow-hidden md:col-span-4 md:col-start-9">
            <Image src={plate(next.ref).src} alt="" fill sizes="33vw" placeholder="blur" blurDataURL={plate(next.ref).blur} className="object-cover transition-transform duration-[1400ms] ease-[var(--ease)] group-hover:scale-[1.04]" />
          </div>
        </div>
      </Link>

      <EnquiryBar reference={p.ref} label={P.enquire} />
    </article>
  );
}
