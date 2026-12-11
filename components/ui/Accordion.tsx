"use client";

import { useId, useState } from "react";

/** Numbered hairline accordion; height animates via grid-template-rows. */
export function Accordion({ items, start = 1 }: { items: { title: string; text: string }[]; start?: number }) {
  const [open, setOpen] = useState<number | null>(0);
  const id = useId();
  return (
    <ul className="rule-t">
      {items.map((it, i) => {
        const on = open === i;
        return (
          <li key={it.title} className="rule-b">
            <h3>
              <button
                type="button"
                id={`${id}-h${i}`}
                aria-expanded={on}
                aria-controls={`${id}-p${i}`}
                onClick={() => setOpen(on ? null : i)}
                className="group grid w-full grid-cols-[3rem_1fr_auto] items-baseline gap-x-4 py-7 text-left md:grid-cols-[5rem_1fr_auto]"
              >
                <span className="t-mono mute">{String(i + start).padStart(2, "0")}</span>
                <span className="t-display-m normal-case">{it.title}</span>
                <span aria-hidden="true" className="relative h-4 w-4 self-center">
                  <span className="absolute left-0 top-1/2 h-px w-full bg-current" />
                  <span className={`absolute left-1/2 top-0 h-full w-px bg-current transition-transform duration-700 ease-[var(--ease)] ${on ? "scale-y-0" : ""}`} />
                </span>
              </button>
            </h3>
            <div
              id={`${id}-p${i}`}
              role="region"
              aria-labelledby={`${id}-h${i}`}
              className="grid transition-[grid-template-rows] duration-[900ms] ease-[var(--ease)]"
              style={{ gridTemplateRows: on ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden">
                <p className="t-lead mute max-w-[56ch] pb-8 pl-[4rem] md:pl-[6rem]">{it.text}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
