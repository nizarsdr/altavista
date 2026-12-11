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
    [L.reference, <span key="r" className="t-mono">{p.ref}</span>],
    [L.location, `${p.locality} (${p.province}), ${regionName(p.region)}`],
    [L.coordinates, <span key="c" className="t-mono">{coords(p.coords)}</span>],
    [L.altitude, <span key="a" className="t-mono">{num(p.altitude)} {L.masl}</span>],
    [L.orientation, <span key="o" className="inline-flex items-center gap-3">{orientationNames[p.orientation]} <span className="t-mono mute">{p.bearing}°</span><Compass bearing={p.bearing} /></span>],
    [L.type, typeNames[p.type]],
    [L.plot, <span key="p" className="t-mono">{plot(p.plot)}</span>],
    [L.living, <span key="l" className="t-mono">{area(p.living)}{p.type === "land" ? " GFA" : ""}</span>],
    [L.rooms, p.rooms ? <span key="ro" className="t-mono">{p.rooms} · {p.bedrooms} {P.bedrooms} · {p.bathrooms} {P.bathrooms}</span> : "—"],
    [L.year, <span key="y" className="t-mono">{p.year}</span>],
    [L.architect, p.architect],
    [L.energy, <span key="e" className="t-mono">{p.energy}</span>],
    [P.status, statusNames[p.status]],
    [L.price, <span key="pr" className="t-mono">{price(p.price, L.onRequest)}</span>],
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
          <div className="flex items-baseline justify-between">
            <Link href={href(locale, "/collection")} className="t-label u-wipe text-white">← {P.back}</Link>
            <span className="t-mono text-white/80">{p.ref} · {statusNames[p.status]}</span>
          </div>
          <div>
            <p className="t-label text-white/80">{regionName(p.region)} · {p.locality}</p>
            <SplitReveal as="h1" className="t-display-l mt-5 max-w-[18ch] text-white">{p.title}</SplitReveal>
            <div className="relative mt-10 grid-12 gap-y-4 pt-5">
              <span className="absolute inset-x-0 top-0 h-px bg-white/35" />
              <Crosshair className="-left-[5px] -top-[4px] text-white/60" />
              <Crosshair className="-right-[5px] -top-[4px] text-white/60" />
              <p className="t-lead col-span-12 text-white md:col-span-6">{p.summary}</p>
              <p className="t-mono col-span-12 text-white/80 md:col-span-4 md:col-start-9 md:text-right">
                {coords(p.coords)}
                <br />
                {num(p.altitude)} {L.masl} · {orientationNames[p.orientation]}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* 01 Data sheet */}
      <section className="wrap py-24 md:py-36" aria-labelledby="spec">
        <SectionHead index="01" label={P.specs} aside={p.ref} />
        <div className="mt-12 grid-12 gap-y-12">
          <div className="col-span-12 md:col-span-6 lg:col-span-6">
            <div className="md:sticky md:top-[calc(var(--nav-h)+2rem)]">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src={win.src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" placeholder={win.blur ? "blur" : "empty"} blurDataURL={win.blur} className="object-cover" />
              </div>
              <p className="t-mono mute mt-3 flex justify-between rule-t pt-3">
                <span>{P.captions.window}</span>
                <span>{P.galleryPlaceholder}</span>
              </p>
            </div>
          </div>
          <div className="col-span-12 md:col-span-6 lg:col-span-5 lg:col-start-8">
            <h2 id="spec" className="t-display-m">{P.specs}</h2>
            <Reveal as="dl" className="mt-10 rule-t" stagger={0.04} y={8}>
              {spec.map(([k, v]) => (
                <div key={k} data-reveal-item className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.6fr)] gap-4 rule-b py-3.5">
                  <dt className="t-label mute self-center">{k}</dt>
                  <dd className="t-small">{v}</dd>
                </div>
              ))}
            </Reveal>
            <p className="t-mono mute mt-4">{d.index.indicative}</p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a href={`/dossiers/${p.ref.toLowerCase()}.pdf`} className="btn" download>
                {P.dossier} <span className="btn-arrow" aria-hidden="true" />
              </a>
              <a href="#enquire" className="btn">
                {P.enquire} <span className="btn-arrow" aria-hidden="true" />
              </a>
            </div>
            <p className="t-mono mute mt-3">{P.dossierNote}</p>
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
            <div data-reveal-item className="rule-t pt-4">
              <h3 className="t-label mute">{P.history}</h3>
              <p className="t-small mt-3">{p.history}</p>
            </div>
            <div data-reveal-item className="rule-t pt-4">
              <h3 className="t-label mute">{P.architect}</h3>
              <p className="t-small mt-3">{p.architect}</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 03 Gallery */}
      <section className="wrap pb-24 md:pb-36" aria-labelledby="gallery">
        <SectionHead index="03" label={P.gallery} aside={P.galleryPlaceholder} />
        <h2 id="gallery" className="sr-only">{P.gallery}</h2>
        <div className="mt-12">
          <Gallery items={gallery} labels={{ open: P.open, close: P.close, prev: P.prev, next: P.next, of: P.of, placeholder: P.galleryPlaceholder }} />
        </div>
      </section>

      {/* 04 Light study */}
      <section className="surface-white py-24 md:py-36" aria-labelledby="light">
        <div className="wrap">
          <SectionHead index="04" label={P.light.label} aside={`${p.coords.lat.toFixed(4)}, ${p.coords.lon.toFixed(4)}`} />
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
        <SectionHead index="05" label={P.plans.label} aside={area(p.living)} />
        <h2 id="plans" className="sr-only">{P.plans.title}</h2>
        <div className="mt-12">
          <FloorPlan template={p.plan} living={p.living} plot={p.plot} labels={P.plans} />
        </div>
      </section>

      {/* 06 Location */}
      <section className="wrap pb-24 md:pb-36" aria-labelledby="loc">
        <SectionHead index="06" label={P.location.label} aside={coords(p.coords)} />
        <h2 id="loc" className="sr-only">{P.location.title}</h2>
        <div className="mt-12">
          <LocationPanel property={p} labels={{ ...P.location, altitude: L.altitude, coordinates: L.coordinates, masl: L.masl }} />
        </div>
      </section>

      {/* 07 Enquiry */}
      <section id="enquire" className="surface-navy scroll-mt-0 py-24 md:py-36" data-nav="dark" aria-labelledby="enq">
        <div className="wrap">
          <SectionHead index="07" label={P.enquire} aside={p.ref} />
          <div className="mt-12 grid-12 gap-y-12">
            <div className="col-span-12 md:col-span-5">
              <h2 id="enq" className="t-display-m">
                {P.enquireTitle} <span className="t-mono align-middle text-[0.5em]">{p.ref}</span>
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
            <p className="t-label mute">{P.nextResidence} · {next.ref}</p>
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
