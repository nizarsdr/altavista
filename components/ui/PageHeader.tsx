import { SplitReveal } from "@/components/motion/SplitReveal";

/** Opening block for inner pages: label, large light title, lead. */
export function PageHeader({
  label,
  title,
  lead,
  aside,
}: {
  index?: string;
  label: string;
  title: string;
  lead?: string;
  aside?: React.ReactNode;
  seed?: number;
}) {
  return (
    <header className="relative overflow-hidden pb-16 pt-[calc(var(--nav-h)+5rem)] md:pb-24 md:pt-[calc(var(--nav-h)+8rem)]">
      <div className="wrap relative">
        <span className="t-label mute">{label}</span>
        <SplitReveal as="h1" className="t-display-xl mt-8 max-w-[16ch]">
          {title}
        </SplitReveal>
        {(lead || aside) && (
          <div className="mt-10 grid-12 gap-y-6 md:mt-14">
            {lead && <p className="t-lead col-span-12 md:col-span-7 lg:col-span-6">{lead}</p>}
            {aside && <div className="col-span-12 md:col-span-4 md:col-start-9 md:text-right">{aside}</div>}
          </div>
        )}
      </div>
    </header>
  );
}
