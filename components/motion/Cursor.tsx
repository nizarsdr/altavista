"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Hairline-bordered cursor follower. Grows over interactive elements and
 * shows a short label for elements with data-cursor="View" etc.
 * Disabled on touch devices and for reduced motion. The native cursor stays.
 */
export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || rm) return;
    setEnabled(true);

    let x = -100, y = -100, cx = -100, cy = -100, scale = 1, ts = 1, visible = false;
    let raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      scale += (ts - scale) * 0.15;
      if (ring.current) {
        ring.current.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%) scale(${scale})`;
        ring.current.style.opacity = visible ? "1" : "0";
      }
      raf = requestAnimationFrame(loop);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      visible = true;
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor], a, button, [role=button], input, select, textarea, label");
      const l = t?.dataset.cursor ?? null;
      setLabel(l);
      ts = l ? 2.6 : t ? 1.6 : 1;
    };
    const leave = () => (visible = false);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  if (!enabled) return null;
  return (
    <div
      ref={ring}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[110] flex h-7 w-7 items-center justify-center rounded-full border border-steel transition-opacity duration-500"
    >
      {label && <span className="whitespace-nowrap text-[4px] font-medium uppercase tracking-[0.12em] text-steel">{label}</span>}
    </div>
  );
}
