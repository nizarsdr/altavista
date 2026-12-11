import type { Metadata } from "next";
import Link from "next/link";
import { getDictionary, href, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import { PageHeader } from "@/components/ui/PageHeader";
import { SectionHead } from "@/components/ui/SectionHead";
import { Accordion } from "@/components/ui/Accordion";
import { Reveal } from "@/components/motion/Reveal";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDictionary(locale);
  return { title: d.advisory.title, description: d.advisory.lead, alternates: alternates(locale, "/advisory") };
}

export default async function AdvisoryPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDictionary(locale);
  const a = d.advisory;
  return (
    <>
      <PageHeader index="07" label={d.nav.advisory} title={a.title} lead={a.lead} seed={23} />
      <section className="wrap pb-24 md:pb-36">
        <SectionHead index="01" label={d.nav.advisory} aside={String(a.services.length).padStart(2, "0")} />
        <div className="mt-10">
          <Accordion items={a.services} />
        </div>
      </section>

      <section className="surface-navy py-24 md:py-36" data-nav="dark">
        <div className="wrap">
          <SectionHead index="02" label={a.processLabel} />
          <Reveal as="ol" className="relative mt-14 grid-12 gap-y-10">
            <span data-reveal-rule className="absolute inset-x-0 top-[7px] hidden h-px bg-white/40 lg:block" aria-hidden="true" />
            {a.process.map((s, i) => (
              <li key={s.title} data-reveal-item className="relative col-span-6 md:col-span-4 lg:col-span-2">
                <span className="relative z-10 block h-[15px] w-[15px] border border-white bg-navy" aria-hidden="true">
                  <span className="absolute inset-[4px] bg-steel" />
                </span>
                <span className="t-mono mute mt-6 block">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="t-heading mt-2">{s.title}</h3>
                <p className="t-small mute mt-3 max-w-[24ch]">{s.text}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="wrap py-24 md:py-32">
        <div className="grid-12 gap-y-8 rule-t pt-8">
          <p className="t-small mute col-span-12 md:col-span-6">{a.disclaimer}</p>
          <div className="col-span-12 md:col-span-4 md:col-start-9 md:text-right">
            <Link href={href(locale, "/contact")} className="btn">{d.cta.button} <span className="btn-arrow" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
