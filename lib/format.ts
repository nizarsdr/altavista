/** Formatting helpers. Everything numeric is rendered with tabular figures by CSS. */

/** 45.9853 -> 45°59′07″N */
export function dms(value: number, axis: "lat" | "lon"): string {
  const hemi = axis === "lat" ? (value >= 0 ? "N" : "S") : value >= 0 ? "E" : "W";
  const v = Math.abs(value);
  const d = Math.floor(v);
  const mFloat = (v - d) * 60;
  const m = Math.floor(mFloat);
  const s = Math.round((mFloat - m) * 60);
  const [mm, ss] = s === 60 ? [m + 1, 0] : [m, s];
  return `${d}°${String(mm).padStart(2, "0")}′${String(ss).padStart(2, "0")}″${hemi}`;
}

export function coords(c: { lat: number; lon: number }): string {
  return `${dms(c.lat, "lat")} ${dms(c.lon, "lon")}`;
}

/** Thin-space grouped numbers, Swiss style: 8 400 */
export function num(n: number, digits = 0): string {
  return n
    .toFixed(digits)
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function area(n: number | null): string {
  return n == null ? "—" : `${num(n)} m²`;
}

export function hectares(m2: number): string {
  return `${num(m2 / 10000, m2 >= 100000 ? 0 : 1)} ha`;
}

/** Plot shown in m² below 2 ha, hectares above */
export function plot(n: number | null): string {
  if (n == null) return "—";
  return n >= 20000 ? hectares(n) : area(n);
}

export function price(n: number | null, onRequest: string): string {
  if (n == null) return onRequest;
  return `EUR ${num(n)}`;
}

export const orientationNames: Record<string, string> = {
  N: "North",
  NE: "North-east",
  E: "East",
  SE: "South-east",
  S: "South",
  SW: "South-west",
  W: "West",
  NW: "North-west",
};

export const typeNames: Record<string, string> = {
  villa: "Villa",
  estate: "Estate",
  apartment: "Apartment",
  chalet: "Chalet",
  land: "Land",
};

export const statusNames: Record<string, string> = {
  available: "Available",
  "under-offer": "Under offer",
  reserved: "Reserved",
};

export const fmtDate = (iso: string, locale: string) =>
  new Date(iso).toLocaleDateString(locale === "en" ? "en-GB" : locale, { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" });
