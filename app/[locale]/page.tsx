import Link from "next/link";
import { getDictionary, href, type Locale } from "@/lib/i18n";
import { getFeatured, getProperties, getRegions, regionName } from "@/lib/data";
import { plate } from "@/lib/plates";
import { area, num, orientationNames, price } from "@/lib/format";
import { Hero, type HeroSlide } from "@/components/home/Hero";
import { Approach } from "@/components/home/Approach";
import { CollectionScroll, type CollectionItem } from "@/components/home/CollectionScroll";
import { SectionHead } from "@/components/ui/SectionHead";
import { Marquee } from "@/components/motion/Marquee";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import { Magnetic } from "@/components/motion/Magnetic";
import { ContourField } from "@/components/motion/ContourField";

export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const dict = getDictionary(locale);
  const featured = getFeatured();

  // Hero sequence: three featured residences (PLACEHOLDER content)
  const slides: HeroSlide[] = featured.slice(0, 4).map((p) => ({
    ref: p.ref,
    href: href(locale, `/collection/${p.slug}`),
    title: p.title,
    place: p.locality,
    lat: p.coords.lat,
    lon: p.coords.lon,
    altitude: p.altitude,
    orientation: orientationNames[p.orientation],
    ...plate(p.ref),
  }));

  const items: CollectionItem[] = featured.map((p) => ({
    ref: p.ref,
    href: href(locale, `/collection/${p.slug}`),
    title: p.title,
    place: p.locality,
    region: regionName(p.region),
    altitude: `${num(p.altitude)} m`,
    living: area(p.living),
    price: price(p.price, dict.labels.onRequest),
    ...plate(p.ref),
  }));

  return (
    <>
      <Hero
        slides={slides}
        lines={dict.hero.lines}
        sub={dict.hero.sub}
        labels={{ viewing: dict.hero.viewing, scroll: dict.hero.scroll, pause: dict.hero.pause, play: dict.hero.play, masl: dict.labels.masl }}
      />

      <Approach dict={dict} />

      <CollectionScroll
        items={items}
        indexHref={href(locale, "/collection")}
        labels={{
          ...dict.collection,
          altitude: dict.labels.altitude,
          area: dict.labels.living,
          price: dict.labels.price,
        }}
      />

      {/* 04 Regions band with slow marquee */}
      <section className="py-24 md:py-36" aria-labelledby="regions-band">
        <div className="wrap">
          <SectionHead index="04" label={dict.regionsBand.label} aside={`${getProperties().length} / ${getRegions().length}`} />
          <div className="mt-10 grid-12 gap-y-6">
            <h2 id="regions-band" className="sr-only">{dict.regionsBand.label}</h2>
            <p className="t-lead col-span-12 md:col-span-5">{dict.regionsBand.text}</p>
            <div className="col-span-12 md:col-span-3 md:col-start-10 md:text-right">
              <Link href={href(locale, "/regions")} className="t-label u-wipe">{dict.regionsBand.link}</Link>
            </div>
          </div>
        </div>
        <Marquee className="mt-14 rule-t rule-b py-6 md:mt-20" items={getRegions().map((r) => r.name)} />
      </section>

      {/* 05 Advisory teaser */}
      <section className="pb-24 md:pb-36" aria-labelledby="advisory-band">
        <div className="wrap">
          <SectionHead index="05" label={dict.advisoryBand.label} />
          <div className="mt-12 grid-12 gap-y-8">
            <SplitReveal as="h2" className="t-display-m col-span-12 md:col-span-7">
              <span id="advisory-band">{dict.advisoryBand.title}</span>
            </SplitReveal>
            <Reveal className="col-span-12 md:col-span-4 md:col-start-9">
              <p className="t-body mute">{dict.advisoryBand.text}</p>
              <Link href={href(locale, "/advisory")} className="btn mt-8">
                {dict.advisoryBand.link} <span className="btn-arrow" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 06 Contact call */}
      <section className="surface-navy relative overflow-hidden py-28 md:py-44" data-nav="dark" aria-labelledby="cta-title">
        <ContourField ink="white" opacity={0.1} density={10} scale={1.1} seed={21} />
        <div className="wrap relative">
          <SectionHead index="06" label={dict.cta.label} />
          <div className="mt-14 grid-12 gap-y-10">
            <SplitReveal as="h2" className="t-display-l col-span-12 md:col-span-9">
              <span id="cta-title">{dict.cta.title}</span>
            </SplitReveal>
            <div className="col-span-12 flex flex-col items-start gap-8 md:col-span-3 md:items-end md:justify-end md:text-right">
              <p className="t-small mute">{dict.cta.text}</p>
              <Magnetic>
                <Link href={href(locale, "/contact")} className="btn" data-cursor={dict.cta.button}>
                  {dict.cta.button} <span className="btn-arrow" aria-hidden="true" />
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
