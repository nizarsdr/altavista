import type { MetadataRoute } from "next";
import { company } from "@/content/site";
import { locales } from "@/lib/i18n";
import { getArticles, getProperties, getRegions } from "@/lib/data";

export const dynamic = "force-static";

/** All localised routes with hreflang alternates. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "/collection",
    "/regions",
    "/advisory",
    "/about",
    "/journal",
    "/contact",
    ...getProperties().map((p) => `/collection/${p.slug}`),
    ...getRegions().map((r) => `/regions/${r.id}`),
    ...getArticles().map((a) => `/journal/${a.slug}`),
  ];
  const base = company.siteUrl;
  return paths.flatMap((path) =>
    locales.map((l) => ({
      url: `${base}/${l}${path}`,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : path.split("/").length > 2 ? 0.6 : 0.8,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${base}/${x}${path}`])) },
    })),
  );
}
