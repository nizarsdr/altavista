import { italyRegions, italyViewBox } from "@/content/italy-map";
import { project } from "@/lib/geo";
import { coords as fmtCoords, num } from "@/lib/format";
import type { Distance, Property } from "@/content/types";

/**
 * Survey-style location: the outline of Italy with the site marked by
 * crosshair lines running to the frame edges, beside a distance schedule
 * whose hairline bars are proportional to travel time.
 */
export function LocationPanel({
  property,
  labels,
}: {
  property: Property;
  labels: { distances: string; byCar: string; kinds: Record<Distance["kind"], string>; altitude: string; coordinates: string; masl: string };
}) {
  const p = project(property.coords.lat, property.coords.lon);
  const maxMin = Math.max(...property.distances.map((d) => d.minutes), 60);
  return (
    <div className="grid-12 gap-y-12">
      <div className="col-span-12 md:col-span-5 lg:col-span-4">
        <div className="relative border border-[var(--rule)]">
          <svg viewBox={`-20 -20 ${italyViewBox.w + 40} ${italyViewBox.h + 40}`} className="block w-full" role="img" aria-label={`${property.locality}, ${fmtCoords(property.coords)}`}>
            {italyRegions.map((r) => (
              <path key={r.id} d={r.d} fill="none" stroke="var(--color-navy-2)" strokeOpacity={0.5} strokeWidth={1} vectorEffect="non-scaling-stroke" />
            ))}
            <line x1={-20} y1={p.y} x2={italyViewBox.w + 20} y2={p.y} stroke="var(--color-navy)" strokeWidth={1} vectorEffect="non-scaling-stroke" strokeDasharray="3 3" />
            <line x1={p.x} y1={-20} x2={p.x} y2={italyViewBox.h + 20} stroke="var(--color-navy)" strokeWidth={1} vectorEffect="non-scaling-stroke" strokeDasharray="3 3" />
            <circle cx={p.x} cy={p.y} r={14} fill="none" stroke="var(--color-navy)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
            <circle cx={p.x} cy={p.y} r={5} fill="var(--color-steel)" stroke="var(--color-navy)" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          </svg>
          <p className="t-mono mute absolute left-3 top-3">{fmtCoords(property.coords)}</p>
          <p className="t-mono mute absolute bottom-3 right-3">
            {num(property.altitude)} {labels.masl}
          </p>
        </div>
      </div>
      <div className="col-span-12 md:col-span-6 md:col-start-7 lg:col-span-7 lg:col-start-6">
        <div className="flex items-baseline justify-between">
          <h3 className="t-label">{labels.distances}</h3>
          <span className="t-mono mute">{labels.byCar}</span>
        </div>
        <table className="mt-4 w-full">
          <tbody className="rule-t">
            {property.distances.map((d) => (
              <tr key={d.label} className="rule-b">
                <th scope="row" className="py-4 pr-4 text-left font-normal">
                  <span className="t-label mute block">{labels.kinds[d.kind]}</span>
                  <span className="t-small mt-1 block">{d.label}</span>
                </th>
                <td className="w-[38%] py-4 align-middle">
                  <span className="relative block h-px bg-[var(--rule)]">
                    <span className="absolute inset-y-0 left-0 bg-navy" style={{ width: `${(d.minutes / maxMin) * 100}%` }} />
                  </span>
                </td>
                <td className="t-mono w-[22%] py-4 pl-4 text-right">
                  {d.km < 1 ? `${Math.round(d.km * 1000)} m` : `${num(d.km)} km`}
                  <br />
                  <span className="mute">{d.minutes} min</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
