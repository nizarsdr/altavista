/**
 * Slow marquee of region names. Pure CSS; pauses on hover; static for
 * reduced motion (via the global reduced-motion rule).
 */
export function Marquee({ items, className = "" }: { items: string[]; className?: string }) {
  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((it) => (
        <li key={it} className="flex items-center">
          <span className="t-display-m whitespace-nowrap px-[0.4em]">{it}</span>
          <span className="t-mono mute px-[0.6em]" aria-hidden="true">·</span>
        </li>
      ))}
    </ul>
  );
  return (
    <div className={`group flex overflow-hidden ${className}`}>
      <div className="av-marquee flex group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
