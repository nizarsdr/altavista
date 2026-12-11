import { SectionHead } from "@/components/ui/SectionHead";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Reveal } from "@/components/motion/Reveal";
import { Counter } from "@/components/motion/Counter";
import { ContourField } from "@/components/motion/ContourField";
import type { Dictionary } from "@/content/i18n/en";

/** 02 Approach: manifesto, three principles in a hairline row, quiet figures. */
export function Approach({ dict }: { dict: Dictionary }) {
  const a = dict.approach;
  return (
    <section className="relative overflow-hidden py-24 md:py-40" aria-labelledby="approach-title">
      <ContourField ink="navy" opacity={0.09} density={8} scale={1.4} seed={11} />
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
          {a.principles.map((p, i) => (
            <li
              key={p.title}
              data-reveal-item
              className={`relative col-span-12 rule-t py-8 md:col-span-4 md:py-10 md:pr-8 ${i > 0 ? "md:pl-[var(--gutter)] md:rule-l" : ""}`}
            >
              <span className="t-mono mute">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="t-heading mt-6 md:mt-16">{p.title}</h3>
              <p className="t-body mute mt-4 max-w-[34ch]">{p.text}</p>
            </li>
          ))}
        </Reveal>

        {/* Figures */}
        <Reveal as="dl" className="grid-12 gap-y-8 rule-t rule-b py-8">
          {a.figures.map((f) => (
            <div key={f.label} data-reveal-item className="col-span-6 md:col-span-3">
              <dt className="t-label mute order-2">{f.label}</dt>
              <dd className="t-display-m mt-3">
                <Counter value={f.value} pad={2} />
              </dd>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
