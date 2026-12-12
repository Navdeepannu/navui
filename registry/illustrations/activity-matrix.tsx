const sample = Array.from(
  { length: 84 },
  (_, index) => (index * 11 + Math.floor(index / 8) * 7) % 5,
);

export function ActivityMatrix({
  levels,
  columns = 14,
  label,
  className,
  accent = "currentColor",
  animate = false,
}: {
  levels?: readonly number[];
  columns?: number;
  label?: string;
  className?: string;
  accent?: string;
  animate?: boolean;
}) {
  const width = Number.isFinite(columns)
    ? Math.min(40, Math.max(1, Math.floor(columns)))
    : 14;
  const cells = levels ?? sample;
  const rows = Math.max(1, Math.ceil(cells.length / width));
  const active = cells.filter(
    (level) => Number.isFinite(level) && level > 0,
  ).length;
  const description =
    label === ""
      ? undefined
      : levels
        ? `${label ?? "Activity"}. ${active} active of ${cells.length} cells.`
        : (label ?? "Illustrative activity pattern");
  return (
    <svg
      viewBox={`0 0 ${width * 12} ${rows * 12}`}
      className={className}
      role={description ? "img" : undefined}
      aria-label={description}
      aria-hidden={!description}
    >
      {cells.map((level, index) => (
        <rect
          key={index}
          x={(index % width) * 12 + 2}
          y={Math.floor(index / width) * 12 + 2}
          width="8"
          height="8"
          rx="2"
          fill={accent}
          fillOpacity={
            Number.isFinite(level)
              ? 0.12 + Math.max(0, Math.min(4, level)) * 0.19
              : 0.12
          }
          className={
            animate ? "motion-safe:animate-in motion-safe:fade-in" : undefined
          }
          style={
            animate
              ? {
                  animationDelay: `${Math.min(Math.floor(index / width) * 45 + (index % width) * 18, 650)}ms`,
                  animationFillMode: "both",
                }
              : undefined
          }
        />
      ))}
    </svg>
  );
}
