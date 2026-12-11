/**
 * PLACEHOLDER FLOOR PLANS — schematic templates, not surveyed drawings.
 * Coordinates are in a 100 × 64 drawing grid. Room areas shown on the site
 * are derived from each room's share of the floor and the property's stated
 * living area, so they are indicative only. Replace with surveyed plans.
 */
import type { PlanTemplate } from "./types";

export type Room = { id: string; name: string; x: number; y: number; w: number; h: number; outdoor?: boolean };
export type Floor = { name: string; share: number; rooms: Room[]; doors?: [number, number, number, number][] };
export type Plan = { floors: Floor[]; site?: boolean };

const r = (id: string, name: string, x: number, y: number, w: number, h: number, outdoor = false): Room => ({ id, name, x, y, w, h, outdoor });

export const plans: Record<PlanTemplate, Plan> = {
  villa: {
    floors: [
      {
        name: "Ground floor",
        share: 0.52,
        rooms: [
          r("hall", "Entrance hall", 38, 20, 16, 24),
          r("living", "Living room", 54, 8, 30, 36),
          r("dining", "Dining room", 14, 8, 24, 22),
          r("kitchen", "Kitchen", 14, 30, 24, 18),
          r("study", "Study", 84, 8, 10, 20),
          r("wc", "Cloakroom", 84, 28, 10, 16),
          r("stair", "Stair", 38, 8, 16, 12),
          r("loggia", "Loggia", 14, 48, 80, 10, true),
        ],
        doors: [[46, 44, 4, 0], [54, 30, 0, 4], [38, 24, 0, 4]],
      },
      {
        name: "First floor",
        share: 0.48,
        rooms: [
          r("master", "Principal bedroom", 54, 8, 28, 28),
          r("dress", "Dressing", 82, 8, 12, 14),
          r("bath1", "Bathroom", 82, 22, 12, 14),
          r("landing", "Landing", 38, 8, 16, 28),
          r("bed2", "Bedroom", 14, 8, 24, 18),
          r("bed3", "Bedroom", 14, 26, 24, 18),
          r("bath2", "Bathroom", 38, 36, 16, 8),
          r("bed4", "Bedroom", 54, 36, 40, 12),
        ],
      },
    ],
  },
  apartment: {
    floors: [
      {
        name: "Apartment",
        share: 1,
        rooms: [
          r("entry", "Entrance", 6, 22, 12, 16),
          r("living", "Living room", 18, 6, 34, 26),
          r("dining", "Dining", 52, 6, 18, 26),
          r("kitchen", "Kitchen", 70, 6, 18, 16),
          r("utility", "Utility", 70, 22, 18, 10),
          r("corr", "Corridor", 18, 32, 70, 6),
          r("bed1", "Principal bedroom", 52, 38, 36, 20),
          r("bath1", "Bathroom", 40, 38, 12, 20),
          r("bed2", "Bedroom", 18, 38, 22, 20),
          r("terrace", "Terrace", 88, 6, 8, 52, true),
        ],
        doors: [[18, 28, 0, 4], [50, 38, 4, 0]],
      },
    ],
  },
  farmhouse: {
    floors: [
      {
        name: "Ground floor",
        share: 0.55,
        rooms: [
          r("hall", "Great hall", 28, 8, 36, 30),
          r("kitchen", "Kitchen", 6, 8, 22, 22),
          r("dining", "Dining room", 6, 30, 22, 20),
          r("library", "Library", 64, 8, 18, 20),
          r("cellar", "Cellar", 64, 28, 18, 22),
          r("barn", "Barn studio", 82, 8, 14, 42),
          r("stair", "Stair", 28, 38, 14, 12),
          r("wc", "WC", 42, 38, 8, 12),
          r("portico", "Portico", 6, 50, 76, 10, true),
        ],
      },
      {
        name: "First floor",
        share: 0.45,
        rooms: [
          r("master", "Principal suite", 28, 8, 36, 24),
          r("bed2", "Bedroom", 6, 8, 22, 20),
          r("bed3", "Bedroom", 6, 28, 22, 22),
          r("bath", "Bathroom", 28, 32, 14, 18),
          r("landing", "Landing", 42, 32, 22, 18),
          r("bed4", "Bedroom", 64, 8, 18, 22),
          r("bed5", "Bedroom", 64, 30, 18, 20),
          r("loft", "Hayloft", 82, 8, 14, 42),
        ],
      },
    ],
  },
  chalet: {
    floors: [
      {
        name: "Lower ground",
        share: 0.28,
        rooms: [
          r("ski", "Ski room", 14, 10, 22, 20),
          r("garage", "Garage", 14, 30, 22, 24),
          r("wellness", "Wellness", 36, 10, 34, 24),
          r("sauna", "Sauna", 70, 10, 16, 14),
          r("plant", "Plant room", 70, 24, 16, 10),
          r("stair", "Stair", 36, 34, 14, 20),
          r("store", "Storage", 50, 34, 36, 20),
        ],
      },
      {
        name: "Ground floor",
        share: 0.38,
        rooms: [
          r("living", "Living room", 40, 10, 46, 30),
          r("dining", "Dining", 14, 10, 26, 20),
          r("kitchen", "Kitchen", 14, 30, 26, 16),
          r("stair", "Stair", 40, 40, 12, 14),
          r("entry", "Entrance", 14, 46, 26, 8),
          r("wc", "WC", 52, 40, 10, 14),
          r("terrace", "South terrace", 62, 40, 24, 14, true),
        ],
      },
      {
        name: "Upper floor",
        share: 0.34,
        rooms: [
          r("master", "Principal bedroom", 46, 10, 40, 24),
          r("bath1", "Bathroom", 46, 34, 16, 20),
          r("bed2", "Bedroom", 14, 10, 32, 20),
          r("bed3", "Bedroom", 14, 30, 32, 24),
          r("landing", "Landing", 62, 34, 24, 20),
        ],
      },
    ],
  },
  tower: {
    floors: [
      {
        name: "Ground floor",
        share: 0.62,
        rooms: [
          r("tower", "Tower room", 8, 8, 20, 20),
          r("living", "Living room", 28, 8, 34, 26),
          r("kitchen", "Kitchen", 62, 8, 22, 18),
          r("dining", "Dining", 62, 26, 22, 16),
          r("hall", "Hall", 28, 34, 16, 16),
          r("bed1", "Bedroom", 44, 34, 18, 16),
          r("court", "Courtyard", 8, 28, 20, 30, true),
          r("well", "Garden room", 62, 42, 22, 16),
        ],
      },
      {
        name: "Tower levels",
        share: 0.38,
        rooms: [
          r("t1", "Bedroom, level 1", 8, 8, 20, 20),
          r("t2", "Study, level 2", 32, 8, 20, 20),
          r("t3", "Bedroom, level 3", 56, 8, 20, 20),
          r("roof", "Roof terrace", 80, 8, 14, 20, true),
          r("bed2", "Bedroom", 8, 34, 34, 22),
          r("bath", "Bathroom", 42, 34, 14, 22),
          r("bed3", "Bedroom", 56, 34, 38, 22),
        ],
      },
    ],
  },
  site: {
    site: true,
    floors: [
      {
        name: "Site plan",
        share: 1,
        rooms: [r("envelope", "Building envelope", 34, 18, 34, 22), r("garden", "Garden", 14, 44, 70, 14, true), r("access", "Access", 74, 6, 20, 10, true)],
      },
    ],
  },
};
