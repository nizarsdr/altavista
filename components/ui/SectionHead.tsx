/**
 * Section opener: a single uppercase label, optional link on the right.
 * `index` is kept for the content model but not displayed (simplified design).
 */
export function SectionHead({
  label,
  aside,
  className = "",
}: {
  index?: string;
  label: string;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex items-baseline justify-between gap-6 ${className}`}>
      <span className="t-label mute">{label}</span>
      {aside && <div className="t-label hidden md:block">{aside}</div>}
    </div>
  );
}
