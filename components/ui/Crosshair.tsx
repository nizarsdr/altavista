/** A small "+" registration mark placed at grid intersections. Decorative. */
export function Crosshair({ className = "", size = 9 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 9 9"
      className={`pointer-events-none absolute ${className}`}
      aria-hidden="true"
    >
      <path d="M4.5 0V9M0 4.5H9" stroke="currentColor" strokeWidth={1} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
