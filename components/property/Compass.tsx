/** Small orientation glyph: north tick and an arrow along the main view bearing. */
export function Compass({ bearing, className = "" }: { bearing: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`inline-block h-5 w-5 align-[-5px] ${className}`} aria-hidden="true">
      <circle cx="12" cy="12" r="10.5" fill="none" stroke="currentColor" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <line x1="12" y1="1.5" x2="12" y2="4.5" stroke="currentColor" strokeWidth="1" />
      <g transform={`rotate(${bearing} 12 12)`}>
        <line x1="12" y1="12" x2="12" y2="4" stroke="currentColor" strokeWidth="1.25" />
        <path d="M12 2.8 L14 6.4 L10 6.4 Z" fill="currentColor" />
      </g>
    </svg>
  );
}
