import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, href, locales, type Locale } from "@/lib/i18n";
import { getArticle, getArticles } from "@/lib/data";
import { plate } from "@/lib/plates";
import { alternates } from "@/lib/seo";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import { Crosshair } from "@/components/ui/Crosshair";
import { fmtDate } from "@/lib/format";

export function generateStaticParams() {
  return locales.flatMap((locale) => getArticles().map((a) => ({ locale, slug: a.slug })));
}
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const a = getArticle(slug);
  if (!a) return {};
  return { title: a.title, description: a.dek, alternates: alternates(locale, `/journal/${a.slug}`), openGraph: { type: "article", publishedTime: a.date } };
}

export default async function ArticlePage({ params }: { params: Promise<{ locale: Locale; slug: string }> }) {
  const { locale, slug } = await params;
  const a = getArticle(slug);
  if (!a) notFound();
  const d = getDictionary(locale);
  const p = plate(`journal-${a.slug}`);
  const more = getArticles().filter((x) => x.slug !== a.slug).slice(0, 2);

  return (
    <article>
      <header className="wrap pb-14 pt-[calc(var(--nav-h)+5rem)] md:pt-[calc(var(--nav-h)+8rem)]">
        <Link href={href(locale, "/journal")} className="t-label u-wipe">← {d.journal.back}</Link>
        <p className="t-label mute mt-12">{a.category} · {fmtDate(a.date, locale)} · {a.readMinutes} {d.journal.min}</p>
        <SplitReveal as="h1" className="t-display-l mt-6 max-w-[18ch]">{a.title}</SplitReveal>
        <div className="relative mt-12 grid-12 rule-t pt-5">
          <Crosshair className="-left-[5px] -top-[5px] mute" />
          <Crosshair className="-right-[5px] -top-[5px] mute" />
          <p className="t-lead col-span-12 md:col-span-7">{a.dek}</p>
        </div>
      </header>
      <div className="relative aspect-[16/8] w-full overflow-hidden">
        <Image src={p.src} alt="" fill priority sizes="100vw" placeholder="blur" blurDataURL={p.blur} className="object-cover" />
      </div>
      <div className="wrap py-20 md:py-28">
        <div className="grid-12">
          <Reveal className="col-span-12 space-y-8 md:col-span-7 md:col-start-4 lg:col-span-6 lg:col-start-4" stagger={0.06}>
            {a.body.map((b, i) => (
              <section key={i} data-reveal-item>
                {b.heading && <h2 className="t-heading mb-4">{b.heading}</h2>}
                <p className={i === 0 ? "t-lead" : "t-body mute"}>{b.text}</p>
              </section>
            ))}
          </Reveal>
        </div>
      </div>
      <aside className="wrap pb-24" aria-labelledby="more">
        <h2 id="more" className="t-label mute rule-t pt-4">{d.journal.more}</h2>
        <ul className="mt-6 grid-12 gap-y-6">
          {more.map((m) => (
            <li key={m.slug} className="col-span-12 md:col-span-6">
              <Link href={href(locale, `/journal/${m.slug}`)} className="t-heading u-wipe">{m.title}</Link>
              <p className="t-small mute mt-2">{m.category} · {fmtDate(m.date, locale)}</p>
            </li>
          ))}
        </ul>
      </aside>
    </article>
  );
}
