/** Projection matching the Italy outline in content/italy-map.ts (fitted Mercator). */
const merc = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const M0 = merc(47.092);

export function project(lat: number, lon: number): { x: number; y: number } {
  // Rounded so server and client render identical SVG (Math.* may differ in the last bits).
  const r = (n: number) => Math.round(n * 100) / 100;
  return { x: r((lon - 6.627) * 51.27 + 0.3), y: r(2931 * (M0 - merc(lat)) + 0.3) };
}

/** Map our editorial regions to the administrative outlines they cover. */
export const regionOutlines: Record<string, string[]> = {
  como: ["lombardy"],
  milan: ["lombardy"],
  tuscany: ["tuscany"],
  liguria: ["liguria"],
  sardinia: ["sardinia"],
  puglia: ["apulia"],
  dolomites: ["trentino-south-tyrol", "veneto"],
};

/** Bounding boxes (in map units) used when zooming to a region. */
export const regionBoxes: Record<string, [number, number, number, number]> = {
  como: [110, 40, 200, 150],
  milan: [96, 34, 246, 178],
  tuscany: [157, 192, 295, 344],
  liguria: [45, 160, 177, 242],
  sardinia: [70, 410, 170, 580],
  puglia: [426, 369, 610, 515],
  dolomites: [193, 0, 332, 120],
};

/** Great-circle distance in km. */
export function haversine(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const R = 6371, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const cities = [
  { name: "Milano", lat: 45.4642, lon: 9.19 },
  { name: "Venezia", lat: 45.4408, lon: 12.3155 },
  { name: "Firenze", lat: 43.7696, lon: 11.2558 },
  { name: "Roma", lat: 41.9028, lon: 12.4964 },
  { name: "Napoli", lat: 40.8518, lon: 14.2681 },
];
