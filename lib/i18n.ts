/**
 * Locale configuration and dictionary loading.
 * EN is the source language. IT / DE / FR dictionaries are partial and fall
 * back to EN key by key, so a translator can fill them in incrementally.
 */
import { en, type Dictionary } from "@/content/i18n/en";
import { it } from "@/content/i18n/it";
import { de } from "@/content/i18n/de";
import { fr } from "@/content/i18n/fr";

export const locales = ["en", "it", "de", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const localeNames: Record<Locale, string> = {
  en: "English",
  it: "Italiano",
  de: "Deutsch",
  fr: "Français",
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends readonly unknown[] ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

function merge<T>(base: T, over: DeepPartial<T> | undefined): T {
  if (!over) return base;
  const out: Record<string, unknown> = Array.isArray(base) ? [...(base as unknown[])] as never : { ...(base as object) };
  for (const key of Object.keys(over) as (keyof T)[]) {
    const b = base[key];
    const o = over[key];
    if (o === undefined) continue;
    out[key as string] =
      b && typeof b === "object" && !Array.isArray(b) ? merge(b, o as DeepPartial<typeof b>) : o;
  }
  return out as T;
}

const partials: Record<Locale, DeepPartial<Dictionary> | undefined> = { en: undefined, it, de, fr };

export function getDictionary(locale: Locale): Dictionary {
  return merge(en, partials[locale]);
}

/** Build a locale-prefixed path: href("de", "/collection") -> "/de/collection" */
export function href(locale: Locale, path = "/"): string {
  const clean = path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${clean}`;
}
