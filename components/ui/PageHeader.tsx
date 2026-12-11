import { ContourField } from "@/components/motion/ContourField";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Crosshair } from "./Crosshair";

/** Opening block for inner pages: label, large light title, lead, contour field. */
export function PageHeader({
  index,
  label,
  title,
  lead,
  aside,
  seed = 5,
}: {
  index: string;
  label: string;
  title: string;
  lead?: string;
  aside?: React.ReactNode;
  seed?: number;
}) {
  return (
    <header className="relative overflow-hidden pb-16 pt-[calc(var(--nav-h)+5rem)] md:pb-24 md:pt-[calc(var(--nav-h)+8rem)]">
      <ContourField ink="navy" opacity={0.08} density={11} scale={1.8} seed={seed} />
      <div className="wrap relative">
        <div className="flex items-baseline gap-6">
          <span className="t-mono mute">{index}</span>
          <span className="t-label">{label}</span>
        </div>
        <SplitReveal as="h1" className="t-display-xl mt-8 max-w-[16ch]">
          {title}
        </SplitReveal>
        {(lead || aside) && (
          <div className="relative mt-12 grid-12 gap-y-6 rule-t pt-5 md:mt-16">
            <Crosshair className="-left-[5px] -top-[5px] mute" />
            <Crosshair className="-right-[5px] -top-[5px] mute" />
            {lead && <p className="t-lead col-span-12 md:col-span-7 lg:col-span-6">{lead}</p>}
            {aside && <div className="col-span-12 md:col-span-4 md:col-start-9 md:text-right">{aside}</div>}
          </div>
        )}
      </div>
    </header>
  );
}
