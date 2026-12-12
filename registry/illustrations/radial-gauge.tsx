export function RadialGauge({
  value,
  label,
  className,
  accent = "currentColor",
  showValue = true,
  animate = false,
}: {
  value?: number;
  label?: string;
  className?: string;
  accent?: string;
  showValue?: boolean;
  animate?: boolean;
}) {
  const percent = Number.isFinite(value ?? 82)
    ? Math.max(0, Math.min(100, value ?? 82))
    : 0;
  const count = 36;
  const active = Math.round((percent / 100) * count);
  const description =
    label === ""
      ? undefined
      : `${label ?? (value === undefined ? "Example completion" : "Completion")}, ${percent}%`;
  return (
    <svg
      role={description ? "img" : undefined}
      aria-label={description}
      aria-hidden={!description}
      viewBox="0 0 120 120"
      className={className}
    >
      {Array.from({ length: count }, (_, index) => (
        <line
          key={index}
          x1="60"
          x2="60"
          y1="8"
          y2="19"
          transform={`rotate(${(index * 360) / count} 60 60)`}
          stroke={index < active ? accent : "currentColor"}
          strokeOpacity={index < active ? 1 : 0.17}
          strokeWidth="3"
          strokeLinecap="round"
          className={
            animate && index < active
              ? "motion-safe:animate-in motion-safe:fade-in"
              : undefined
          }
          style={
            animate && index < active
              ? { animationDelay: `${index * 15}ms`, animationFillMode: "both" }
              : undefined
          }
        />
      ))}
      {showValue && (
        <text
          x="60"
          y="61"
          textAnchor="middle"
          dominantBaseline="central"
          fill="currentColor"
          className="text-xl tabular-nums"
        >
          {percent}%
        </text>
      )}
    </svg>
  );
}
