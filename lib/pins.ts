import type { Locale } from "./i18n";
import { href } from "./i18n";
import { getProperties, regionName } from "./data";
import { num, price } from "./format";
import type { MapPin } from "@/components/map/ItalyMap";
import type { Property } from "@/content/types";

export function toPins(locale: Locale, onRequest: string, list: Property[] = getProperties()): MapPin[] {
  return list.map((p) => ({
    ref: p.ref,
    href: href(locale, `/collection/${p.slug}`),
    title: p.title,
    place: p.locality,
    region: p.region,
    regionName: regionName(p.region),
    lat: p.coords.lat,
    lon: p.coords.lon,
    altitude: `${num(p.altitude)} m`,
    price: price(p.price, onRequest),
  }));
}
