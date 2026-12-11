import manifest from "./plates.json";
import type { PlateView } from "./data";

const m = manifest as Record<string, string>;

/** Image source + blur placeholder for a property or journal plate. */
export function plate(id: string, view: PlateView = "exterior") {
  const key = `${id.toLowerCase()}-${view}`;
  return { src: `/plates/${key}.webp`, blur: m[key] };
}

export const plateSize: Record<PlateView, [number, number]> = {
  exterior: [2400, 1500],
  window: [1600, 2000],
  facade: [1600, 2000],
  terrain: [1800, 1800],
};
