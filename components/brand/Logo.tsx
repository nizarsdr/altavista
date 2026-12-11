import { logo } from "./paths";

/**
 * ALTA VISTA / PROPERTIES wordmark with the horizon mark.
 * Paths are outlined from the typeface (see scripts/generate-logo.mjs), so the
 * logo renders identically before fonts load. Colour follows currentColor.
 */
export function Logo({
  variant = "full",
  className,
  title = "Alta Vista Properties",
}: {
  variant?: "full" | "mark" | "compact";
  className?: string;
  title?: string;
}) {
  if (variant === "mark") {
    return (
      <svg viewBox={`-2 ${logo.capH - 20} ${logo.markW + 4} 22`} className={className} role="img" aria-label={title}>
        <path d={logo.mark} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="square" vectorEffect="non-scaling-stroke" />
      </svg>
    );
  }
  // compact = mark + ALTA VISTA without PROPERTIES (for small nav heights)
  const h = variant === "compact" ? Math.ceil(logo.capH + 2) : logo.height;
  return (
    <svg viewBox={`0 0 ${logo.width} ${h}`} className={className} role="img" aria-label={title}>
      <g fill="currentColor">
        <path transform={`translate(${logo.wordX} ${logo.capH})`} d={logo.word} />
        {variant === "full" && <path transform={`translate(${logo.wordX + 1} ${logo.subY})`} d={logo.sub} />}
      </g>
      <path d={logo.mark} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="square" />
    </svg>
  );
}

/** Oversized wordmark (ALTA VISTA only) for the footer; scales to container width. */
export function Wordmark({ className }: { className?: string }) {
  // Tight crop around the wordmark glyphs only.
  const w = logo.width - logo.wordX;
  return (
    <svg viewBox={`${logo.wordX - 1} 0 ${w + 2} ${logo.capH + 0.5}`} className={className} aria-hidden="true" preserveAspectRatio="xMinYMin meet">
      <path fill="currentColor" transform={`translate(${logo.wordX} ${logo.capH})`} d={logo.word} />
    </svg>
  );
}
