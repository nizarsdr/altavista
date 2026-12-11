import type { Locale } from "./i18n";
import { href } from "./i18n";
import { getProperties, regionName } from "./data";
import { plate } from "./plates";
import { area, num, price, statusNames, typeNames } from "./format";
import type { IndexRow } from "@/components/collection/CollectionIndex";
import type { Property } from "@/content/types";

/** Shape properties for the register / map / gallery (server side). */
export function toRows(locale: Locale, onRequest: string, list: Property[] = getProperties()): IndexRow[] {
  return list.map((p) => ({
    ref: p.ref,
    href: href(locale, `/collection/${p.slug}`),
    title: p.title,
    locality: p.locality,
    region: p.region,
    regionName: regionName(p.region),
    type: p.type,
    typeName: typeNames[p.type],
    status: p.status,
    statusName: statusNames[p.status],
    altitude: p.altitude,
    living: p.living,
    price: p.price,
    lat: p.coords.lat,
    lon: p.coords.lon,
    ...plate(p.ref),
    fAltitude: `${num(p.altitude)} m`,
    fLiving: area(p.living),
    fPrice: price(p.price, onRequest),
  }));
}
