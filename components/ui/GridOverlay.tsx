"use client";

import { useEffect, useState } from "react";

/** Design aid: press Shift+G to toggle the 12-column grid overlay. */
export function GridOverlay({ initial = false }: { initial?: boolean }) {
  const [on, setOn] = useState(initial);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.shiftKey && e.key.toLowerCase() === "g" && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) setOn((v) => !v);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  if (!on) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-[95]" aria-hidden="true">
      <div className="wrap grid-12 h-full">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="h-full bg-steel/15 outline outline-1 outline-steel/40" />
        ))}
      </div>
    </div>
  );
}
