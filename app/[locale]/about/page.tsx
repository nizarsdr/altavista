import type { Metadata } from "next";
import { getDictionary, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import { company } from "@/content/site";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHead } from "@/components/ui/SectionHead";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import { MilanClock } from "@/components/ui/MilanClock";
import { Logo } from "@/components/brand/Logo";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDictionary(locale);
  return { title: d.nav.about, description: d.about.lead, alternates: alternates(locale, "/about") };
}

const offices = [
  { key: "zug" as const, coords: "47°10′N 8°31′E", alt: "425 m a.s.l.", lines: company.offices.zug.lines },
  { key: "milan" as const, coords: "45°28′N 9°11′E", alt: "122 m a.s.l.", lines: company.offices.milan.lines },
];

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDictionary(locale);
  const a = d.about;
  return (
    <>
      <PageHeader index="08" label={d.nav.about} title={a.title} lead={a.lead} seed={29} />

      <section className="wrap pb-24 md:pb-36">
        <div className="grid-12 gap-y-8">
          {a.body.map((t, i) => (
            <SplitReveal key={i} as="p" className={`col-span-12 ${i === 0 ? "t-display-m md:col-span-10" : "t-lead mute md:col-span-5 md:col-start-7"}`}>{t}</SplitReveal>
          ))}
        </div>
      </section>

      {/* Offices: Swiss base and Italian presence */}
      <section className="wrap pb-24 md:pb-36" aria-labelledby="offices">
        <SectionHead index="01" label={a.officesLabel} aside={<MilanClock label={d.nav.milan} />} />
        <h2 id="offices" className="sr-only">{a.officesLabel}</h2>
        <Reveal className="mt-10 grid-12 gap-y-12">
          {offices.map((o, i) => (
            <div key={o.key} data-reveal-item className={`col-span-12 md:col-span-6 ${i ? "md:rule-l md:pl-[var(--gutter)]" : ""}`}>
              <p className="t-display-l">{a[o.key].name}</p>
              <p className="t-label mt-4">{a[o.key].role}</p>
              <p className="t-mono mute mt-2">{o.coords} · {o.alt}</p>
              <p className="t-body mute mt-6 max-w-[38ch]">{a[o.key].text}</p>
              {/* PLACEHOLDER address */}
              <address className="t-small mt-6 not-italic">{o.lines.map((l) => <span key={l} className="block">{l}</span>)}</address>
            </div>
          ))}
        </Reveal>
      </section>

      {/* Team placeholders */}
      <section className="wrap pb-24 md:pb-36" aria-labelledby="team">
        <SectionHead index="02" label={a.teamLabel} aside={a.teamNote} />
        <h2 id="team" className="sr-only">{a.teamLabel}</h2>
        <Reveal as="ul" className="mt-10 grid-12 gap-y-10">
          {a.team.map((m, i) => (
            <li key={i} data-reveal-item className="col-span-6 md:col-span-3">
              <div className="flex aspect-[4/5] items-end border border-[var(--rule)] bg-stone-2/60 p-4">
                <span className="t-mono mute">PORTRAIT · {String(i + 1).padStart(2, "0")}</span>
              </div>
              <p className="t-small mt-4">{m.name}</p>
              <p className="t-label mute mt-1">{m.role}</p>
            </li>
          ))}
        </Reveal>
      </section>

      {/* Endorsement */}
      <section className="surface-navy py-24 md:py-32" data-nav="dark" aria-labelledby="legac">
        <div className="wrap">
          <SectionHead index="03" label={a.legacLabel} />
          <div className="mt-12 grid-12 gap-y-8">
            <div className="col-span-12 md:col-span-3">
              <Logo variant="mark" className="h-6 w-auto opacity-80" title="" />
            </div>
            <p id="legac" className="t-lead col-span-12 md:col-span-6">{a.legac}</p>
            <div className="col-span-12 md:col-span-2 md:col-start-11 md:text-right">
              <a href={company.endorsement.url} rel="noopener" className="t-label u-wipe">{d.footer.endorsement}</a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
