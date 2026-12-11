import { Crosshair } from "./Crosshair";

/**
 * Section opener: hairline rule, tabular section number and uppercase label,
 * with registration crosshairs at the rule ends.
 *   01 ——— Approach
 */
export function SectionHead({
  index,
  label,
  aside,
  className = "",
}: {
  index: string;
  label: string;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative grid-12 rule-t pt-4 ${className}`}>
      <Crosshair className="-top-[5px] -left-[5px] mute" />
      <Crosshair className="-top-[5px] -right-[5px] mute" />
      <span className="t-mono col-span-2 md:col-span-1 mute">{index}</span>
      <span className="t-label col-span-10 md:col-span-5">{label}</span>
      {aside && <div className="t-label mute hidden text-right md:col-span-6 md:block">{aside}</div>}
    </div>
  );
}
