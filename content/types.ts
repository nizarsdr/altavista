/**
 * Content model. Mirrors what a CMS schema (e.g. Sanity) would hold, so the
 * data files in /content can be replaced by fetched documents without
 * changing components. Access goes through lib/data.ts only.
 */

export type RegionId = "como" | "milan" | "tuscany" | "liguria" | "sardinia" | "puglia" | "dolomites";

export type PropertyType = "villa" | "estate" | "apartment" | "chalet" | "land";

export type Orientation = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";

export type PlanTemplate = "villa" | "apartment" | "farmhouse" | "chalet" | "tower" | "site";

export interface Distance {
  label: string; // e.g. "Milan Malpensa airport"
  kind: "airport" | "city" | "lake" | "sea" | "ski" | "rail";
  km: number;
  minutes: number; // indicative, by car unless noted
}

export interface Property {
  ref: string; // "AV-0042"
  slug: string;
  status: "available" | "under-offer" | "reserved";
  title: string;
  summary: string;
  region: RegionId;
  locality: string; // "Tremezzina"
  province: string; // "CO"
  type: PropertyType;
  coords: { lat: number; lon: number };
  altitude: number; // metres above sea level
  orientation: Orientation; // principal facade / view
  bearing: number; // degrees, principal view direction (0 = N)
  plot: number | null; // m²
  living: number; // m² (for land: permitted gross floor area)
  rooms: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  year: string; // "1908 / renovated 2019"
  architect: string;
  energy: string; // "A4" … "G", "n/a"
  price: number | null; // EUR; null = on request
  featured: boolean;
  description: string[];
  history: string;
  distances: Distance[];
  plan: PlanTemplate;
  /** Seed for the generated placeholder plates (see scripts/generate-plates.mjs) */
  plate: PlateSpec;
}

export interface PlateSpec {
  scene: "lake" | "city" | "hills" | "sea" | "alpine";
  seed: number;
}

export interface Region {
  id: RegionId;
  name: string;
  short: string; // for marquee / filters
  coords: { lat: number; lon: number }; // label anchor
  essay: string[];
  facts: { label: string; value: string }[];
}

export interface Article {
  slug: string;
  title: string;
  dek: string;
  category: "Region" | "Architecture" | "Market";
  date: string; // ISO
  readMinutes: number;
  plate: PlateSpec;
  body: { heading?: string; text: string }[];
}
