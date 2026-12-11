import Link from "next/link";
import { Wordmark, Logo } from "@/components/brand/Logo";
import { Crosshair } from "@/components/ui/Crosshair";
import { company } from "@/content/site";
import { navItems } from "@/lib/nav";
import { href, type Locale } from "@/lib/i18n";
import type { Dictionary } from "@/content/i18n/en";

/**
 * Footer: navy surface, oversized wordmark, offices, index, legal (opened as
 * modals via #imprint / #privacy / #terms / #cookies), regulatory line,
 * disclaimer and the quiet LegaC endorsement.
 */
export function Footer({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const f = dict.footer;
  const year = new Date().getFullYear();
  const legal = [
    { id: "imprint", label: f.imprint },
    { id: "privacy", label: f.privacy },
    { id: "terms", label: f.terms },
    { id: "cookies", label: f.cookies },
  ];

  return (
    <footer className="surface-navy relative overflow-hidden" data-nav="dark">
      <div className="wrap pt-20 md:pt-28">
        {/* Statement + mark */}
        <div className="grid-12 gap-y-10">
          <p className="t-display-m col-span-12 md:col-span-8 lg:col-span-7">{f.statement}</p>
          <div className="col-span-12 flex md:col-span-4 md:col-start-9 md:justify-end lg:col-start-10">
            <Logo variant="mark" className="h-6 w-auto opacity-70" title="" />
          </div>
        </div>

        {/* Columns */}
        <div className="relative mt-20 grid-12 gap-y-10 rule-t pt-8 md:mt-28">
          <Crosshair className="-left-[5px] -top-[5px] mute" />
          <Crosshair className="-right-[5px] -top-[5px] mute" />

          <div className="col-span-12 sm:col-span-6 lg:col-span-3">
            <h2 className="t-label mute">{f.offices}</h2>
            <address className="t-small mt-4 not-italic">
              <span className="block">{f.zugLabel}</span>
              {company.offices.zug.lines.map((l) => (
                <span key={l} className="block mute">{l}</span>
              ))}
            </address>
          </div>
          <div className="col-span-12 sm:col-span-6 lg:col-span-3">
            <h2 className="t-label mute hidden sm:block sm:invisible" aria-hidden="true">{f.offices}</h2>
            <address className="t-small mt-4 not-italic">
              <span className="block">{f.milanLabel}</span>
              {company.offices.milan.lines.map((l) => (
                <span key={l} className="block mute">{l}</span>
              ))}
            </address>
          </div>

          <nav aria-label={f.index} className="col-span-6 lg:col-span-2 lg:col-start-8">
            <h2 className="t-label mute">{f.index}</h2>
            <ul className="t-small mt-4 space-y-1">
              {navItems.map((item) => (
                <li key={item.key}>
                  <Link href={href(locale, item.path)} className="u-wipe">
                    {dict.nav[item.key]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={f.legal} className="col-span-6 lg:col-span-2">
            <h2 className="t-label mute">{f.legal}</h2>
            <ul className="t-small mt-4 space-y-1">
              {legal.map((l) => (
                <li key={l.id}>
                  <a href={`#${l.id}`} className="u-wipe" data-legal={l.id}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-12 lg:col-span-1 lg:text-right">
            <a href="#top" className="t-label u-wipe">{f.top}</a>
          </div>
        </div>

        {/* Regulatory + disclaimer */}
        <div className="mt-16 grid-12 gap-y-6 rule-t pt-6">
          <h2 className="t-label mute col-span-12 lg:col-span-2">{f.regulatory}</h2>
          {/* PLACEHOLDER regulatory data — see content/site.ts */}
          <p className="t-mono mute col-span-12 lg:col-span-4">
            {company.name} · {company.regulatory.uid}
            <br />
            {company.regulatory.rea} · {company.regulatory.piva}
            <br />
            {company.regulatory.mediatore}
            <br />
            {company.regulatory.insurance}
          </p>
          <p className="t-small mute col-span-12 lg:col-span-5 lg:col-start-8">{f.disclaimer}</p>
        </div>
      </div>

      {/* Oversized wordmark, bleeding to the margins */}
      <div className="wrap mt-16 md:mt-24">
        <Wordmark className="block w-full text-white" />
      </div>

      <div className="wrap mt-6 pb-8">
        <div className="flex flex-col gap-3 rule-t pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="t-mono mute">
          © {year} {company.name}. {f.rights}
        </p>
        <a href={company.endorsement.url} className="t-label u-wipe" rel="noopener">
          {f.endorsement}
        </a>
        </div>
      </div>
    </footer>
  );
}
