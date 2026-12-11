"use client";

import { useEffect, useState } from "react";

/**
 * Live local time in Milan (Europe/Rome), tabular figures.
 * Renders a fixed-width placeholder on the server to avoid hydration mismatch.
 */
export function MilanClock({ label, seconds = false, className = "" }: { label: string; seconds?: boolean; className?: string }) {
  const [time, setTime] = useState<string | null>(null);
  const [zone, setZone] = useState("CET");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Rome",
      hour: "2-digit",
      minute: "2-digit",
      second: seconds ? "2-digit" : undefined,
      hour12: false,
    });
    const zf = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", timeZoneName: "short" });
    const tick = () => {
      const now = new Date();
      setTime(fmt.format(now));
      const z = zf.formatToParts(now).find((p) => p.type === "timeZoneName")?.value ?? "";
      // Normalise "GMT+1"/"GMT+2" to CET/CEST
      setZone(z === "GMT+2" ? "CEST" : z === "GMT+1" ? "CET" : z);
    };
    tick();
    const id = window.setInterval(tick, seconds ? 1000 : 15000);
    return () => window.clearInterval(id);
  }, [seconds]);

  return (
    <span className={`t-mono inline-flex items-center gap-2 ${className}`}>
      <span className="live-dot" aria-hidden="true" />
      <span>{label}</span>
      <time suppressHydrationWarning className="t-num">
        {time ?? (seconds ? "--:--:--" : "--:--")}
      </time>
      <span className="mute">{zone}</span>
    </span>
  );
}
