import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getDictionary, href, type Locale } from "@/lib/i18n";
import { getArticles } from "@/lib/data";
import { plate } from "@/lib/plates";
import { alternates } from "@/lib/seo";
import { fmtDate } from "@/lib/format";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDictionary(locale);
  return { title: d.journal.title, description: d.journal.lead, alternates: alternates(locale, "/journal") };
}

export default async function JournalPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const d = getDictionary(locale);
  const [first, ...rest] = getArticles();
  const f = plate(`journal-${first.slug}`);
  return (
    <>
      <PageHeader index="09" label={d.nav.journal} title={d.journal.title} lead={d.journal.lead} seed={31} />
      <section className="wrap pb-28 md:pb-40">
        {/* Lead article */}
        <Link href={href(locale, `/journal/${first.slug}`)} className="group grid-12 gap-y-6 rule-t pt-8" data-cursor={d.journal.read}>
          <span className="relative col-span-12 aspect-[16/9] overflow-hidden md:col-span-8">
            <Image src={f.src} alt="" fill sizes="(min-width:768px) 66vw, 100vw" placeholder="blur" blurDataURL={f.blur} className="object-cover transition-transform duration-[1400ms] ease-[var(--ease)] group-hover:scale-[1.03]" />
          </span>
          <span className="col-span-12 flex flex-col md:col-span-4">
            <span className="t-label mute">{first.category} · {fmtDate(first.date, locale)}</span>
            <span className="t-display-m mt-5 block"><span className="u-wipe">{first.title}</span></span>
            <span className="t-body mute mt-5 block">{first.dek}</span>
            <span className="t-mono mute mt-auto pt-6">{first.readMinutes} {d.journal.min}</span>
          </span>
        </Link>

        <Reveal as="ul" className="mt-20">
          {rest.map((a, i) => {
            const p = plate(`journal-${a.slug}`);
            return (
              <li key={a.slug} data-reveal-item className="rule-t last:rule-b">
                <Link href={href(locale, `/journal/${a.slug}`)} className="group grid-12 items-center gap-y-4 py-8" data-cursor={d.journal.read}>
                  <span className="t-mono mute col-span-2 md:col-span-1">{String(i + 2).padStart(2, "0")}</span>
                  <span className="t-label mute col-span-10 md:col-span-2">{a.category}</span>
                  <span className="col-span-12 md:col-span-5">
                    <span className="t-heading block"><span className="u-wipe">{a.title}</span></span>
                    <span className="t-small mute mt-2 block">{a.dek}</span>
                  </span>
                  <span className="t-mono mute col-span-6 md:col-span-2">{fmtDate(a.date, locale)}</span>
                  <span className="relative col-span-6 aspect-[16/10] overflow-hidden md:col-span-2">
                    <Image src={p.src} alt="" fill sizes="20vw" placeholder="blur" blurDataURL={p.blur} className="object-cover transition-transform duration-[1400ms] ease-[var(--ease)] group-hover:scale-[1.05]" />
                  </span>
                </Link>
              </li>
            );
          })}
        </Reveal>
      </section>
    </>
  );
}
