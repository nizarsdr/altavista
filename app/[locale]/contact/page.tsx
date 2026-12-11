import type { Metadata } from "next";
import { getDictionary, type Locale } from "@/lib/i18n";
import { alternates } from "@/lib/seo";
import { company } from "@/content/site";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { ContourField } from "@/components/motion/ContourField";
import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { MilanClock } from "@/components/ui/MilanClock";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDictionary(locale);
  return { title: d.nav.contact, description: d.contact.lead, alternates: alternates(locale, "/contact") };
}

export default async function ContactPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDictionary(locale);
  const c = d.contact;
  return (
    <section className="surface-navy relative overflow-hidden pb-24 pt-[calc(var(--nav-h)+5rem)] md:pb-36 md:pt-[calc(var(--nav-h)+8rem)]" data-nav="dark">
      <ContourField ink="white" opacity={0.07} density={12} scale={1.6} seed={37} />
      <div className="wrap relative">
        <div className="flex items-baseline gap-6">
          <span className="t-mono mute">10</span>
          <span className="t-label">{d.nav.contact}</span>
        </div>
        <SplitReveal as="h1" className="t-display-xl mt-8 max-w-[14ch]">{c.title}</SplitReveal>

        <div className="mt-16 grid-12 gap-y-14 rule-t pt-8 md:mt-24">
          <aside className="col-span-12 space-y-10 md:col-span-4">
            <p className="t-lead">{c.lead}</p>
            <div className="rule-t pt-4">
              <h2 className="t-label mute">{c.discretionLabel}</h2>
              <p className="t-small mt-3">{c.discretion}</p>
            </div>
            <div className="rule-t pt-4">
              <h2 className="t-label mute">{c.direct}</h2>
              {/* PLACEHOLDER contact data */}
              <p className="t-mono mt-3">
                <a href={`mailto:${company.email}`} className="u-wipe">{company.email}</a>
                <br />
                Zug {company.offices.zug.phone}
                <br />
                Milano {company.offices.milan.phone}
              </p>
              <div className="mt-4">
                <MilanClock label={d.nav.milan} />
              </div>
            </div>
          </aside>
          <div className="col-span-12 md:col-span-7 md:col-start-6">
            <EnquiryForm labels={d.form} />
          </div>
        </div>
      </div>
    </section>
  );
}
