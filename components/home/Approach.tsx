import { SectionHead } from "@/components/ui/SectionHead";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import type { Dictionary } from "@/content/i18n/en";

/** Approach: statement, short body, three principles. */
export function Approach({ dict }: { dict: Dictionary }) {
  const a = dict.approach;
  return (
    <section className="relative overflow-hidden py-24 md:py-40" aria-labelledby="approach-title">
      <div className="wrap relative">
        <SectionHead index="02" label={a.label} />
        <h2 id="approach-title" className="sr-only">{a.label}</h2>

        <div className="mt-12 grid-12 gap-y-10 md:mt-20">
          <SplitReveal as="p" className="t-display-m col-span-12 lg:col-span-10 lg:col-start-2">
            {a.statement}
          </SplitReveal>
          <Reveal className="col-span-12 md:col-span-6 md:col-start-7 lg:col-span-4 lg:col-start-8">
            <p className="t-lead mute">{a.body}</p>
          </Reveal>
        </div>

        {/* Principles */}
        <Reveal as="ol" className="mt-20 grid-12 gap-y-0 md:mt-32">
          {a.principles.map((p) => (
            <li
              key={p.title}
              data-reveal-item
              className="col-span-12 py-6 md:col-span-4 md:pr-10"
            >
              <h3 className="t-heading">{p.title}</h3>
              <p className="t-body mute mt-4 max-w-[34ch]">{p.text}</p>
            </li>
          ))}
        </Reveal>

      </div>
    </section>
  );
}
