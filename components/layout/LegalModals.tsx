"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { legal, type LegalDoc } from "@/content/legal";

/**
 * Imprint / Privacy / Terms / Cookies as modal dialogs, opened by
 * #imprint, #privacy, #terms, #cookies (links can be shared directly).
 * Focus is trapped, Esc closes, focus returns to the trigger.
 */
export function LegalModals({ labels }: { labels: { close: string; placeholder: string } }) {
  const [doc, setDoc] = useState<LegalDoc | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);

  const sync = useCallback(() => {
    const id = window.location.hash.slice(1);
    setDoc(legal.find((d) => d.id === id) ?? null);
  }, []);

  useEffect(() => {
    sync();
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="#"]');
      if (a && legal.some((d) => `#${d.id}` === a.getAttribute("href"))) trigger.current = a;
    };
    window.addEventListener("hashchange", sync);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", onClick);
    };
  }, [sync]);

  const close = useCallback(() => {
    history.replaceState(null, "", window.location.pathname + window.location.search);
    setDoc(null);
    trigger.current?.focus();
  }, []);

  useEffect(() => {
    if (!doc) return;
    const lenis = (window as Window & { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const el = ref.current!;
    el.querySelector<HTMLElement>("[data-close]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const f = Array.from(el.querySelectorAll<HTMLElement>("a[href], button"));
        const i = f.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          f[f.length - 1].focus();
        } else if (!e.shiftKey && i === f.length - 1) {
          e.preventDefault();
          f[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [doc, close]);

  if (!doc) return null;
  return (
    <div className="fixed inset-0 z-[130] flex justify-end" role="presentation">
      <button type="button" aria-hidden="true" tabIndex={-1} className="absolute inset-0 cursor-default bg-navy/50" onClick={close} />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="legal-title" className="av-panel relative flex h-full w-full max-w-[720px] flex-col overflow-y-auto bg-stone" data-lenis-prevent>
        <div className="sticky top-0 flex items-center justify-between bg-stone px-6 py-5 rule-b md:px-10">
          <span className="t-label mute">{labels.placeholder}</span>
          <button type="button" data-close onClick={close} className="t-label u-wipe">{labels.close}</button>
        </div>
        <div className="px-6 pb-16 pt-10 md:px-10">
          <h2 id="legal-title" className="t-display-m">{doc.title}</h2>
          <dl className="mt-10">
            {doc.sections.map((s, i) => (
              <div key={s.heading} className="grid grid-cols-[2.5rem_1fr] gap-x-4 rule-t py-5">
                <span className="t-mono mute">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <dt className="t-label">{s.heading}</dt>
                  <dd className="t-small mute mt-2">{s.text}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
