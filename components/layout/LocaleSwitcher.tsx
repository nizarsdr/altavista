"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n";

/** IT / EN / DE / FR — keeps the current path, swaps the locale segment. */
export function LocaleSwitcher({ locale, label, className = "" }: { locale: Locale; label: string; className?: string }) {
  const pathname = usePathname() || `/${locale}`;
  const rest = pathname.replace(/^\/(en|it|de|fr)(?=\/|$)/, "");
  return (
    <nav aria-label={label} className={`flex items-center gap-3 ${className}`}>
      {locales.map((l) => (
        <Link
          key={l}
          href={`/${l}${rest}`}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "true" : undefined}
          className={`t-label transition-opacity duration-500 ${l === locale ? "opacity-100" : "opacity-45 hover:opacity-100"}`}
        >
          {l.toUpperCase()}
          {l === locale && <span className="sr-only"> (current)</span>}
        </Link>
      ))}
    </nav>
  );
}
