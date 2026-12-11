/**
 * Solar position (low-precision almanac algorithm, ~0.5° accuracy), enough
 * for a light study of a site. Angles in degrees; azimuth from north, clockwise.
 */
const rad = Math.PI / 180, deg = 180 / Math.PI;

export function sunPosition(date: Date, lat: number, lon: number): { altitude: number; azimuth: number } {
  const d = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
  const g = (357.529 + 0.98560028 * d) * rad;
  const q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * rad;
  const e = (23.439 - 0.00000036 * d) * rad;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L));
  const dec = Math.asin(Math.sin(e) * Math.sin(L));
  const gmst = (18.697374558 + 24.06570982441908 * d) % 24;
  const lst = (gmst * 15 + lon) * rad;
  const H = lst - ra;
  const phi = lat * rad;
  const alt = Math.asin(Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(phi) - Math.sin(phi) * Math.cos(H));
  return { altitude: alt * deg, azimuth: (az * deg + 360) % 360 };
}

export type Season = "winter" | "equinox" | "summer";

/** Representative dates and the Italian civil-time offset from UTC on each. */
export const seasons: Record<Season, { label: string; month: number; day: number; offset: number }> = {
  winter: { label: "21 December", month: 11, day: 21, offset: 1 },
  equinox: { label: "20 March", month: 2, day: 20, offset: 1 },
  summer: { label: "21 June", month: 5, day: 21, offset: 2 },
};

/** Date for a local (Italian civil time) minute of the day in a season. */
export function localDate(season: Season, minutes: number, year = 2026): Date {
  const s = seasons[season];
  return new Date(Date.UTC(year, s.month, s.day, 0, 0) + (minutes - s.offset * 60) * 60000);
}

/** Sunrise / sunset in local minutes (apparent horizon −0.833°). */
export function dayBounds(season: Season, lat: number, lon: number) {
  let rise = 0, set = 1440;
  let prev = sunPosition(localDate(season, 0), lat, lon).altitude;
  for (let m = 2; m <= 1440; m += 2) {
    const a = sunPosition(localDate(season, m), lat, lon).altitude;
    if (prev < -0.833 && a >= -0.833) rise = m;
    if (prev >= -0.833 && a < -0.833) set = m;
    prev = a;
  }
  return { rise, set };
}

/** Sun path samples across the day, for drawing the arc. */
export function sunPath(season: Season, lat: number, lon: number, step = 10) {
  const { rise, set } = dayBounds(season, lat, lon);
  const pts: { m: number; altitude: number; azimuth: number }[] = [];
  for (let m = rise; m <= set; m += step) pts.push({ m, ...sunPosition(localDate(season, m), lat, lon) });
  pts.push({ m: set, ...sunPosition(localDate(season, set), lat, lon) });
  return pts;
}

export const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.round(m % 60)).padStart(2, "0")}`;
