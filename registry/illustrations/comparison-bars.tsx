const example = [
  { label: "Baseline", value: 40 },
  { label: "Optimized", value: 75 },
];

export function ComparisonBars({
  items,
  label,
  className,
  accent = "currentColor",
  animate = false,
}: {
  items?: readonly { label: string; value: number }[];
  label?: string;
  className?: string;
  accent?: string;
  animate?: boolean;
}) {
  const data = (items ?? example).filter(
    (item) => Number.isFinite(item.value) && item.value >= 0,
  );
  const max = data.reduce((largest, item) => Math.max(largest, item.value), 0);
  return (
    <div
      className={className}
      aria-hidden={label === ""}
      aria-label={label || undefined}
    >
      {!items && label !== "" && (
        <span className="sr-only">Example comparison values.</span>
      )}
      {data.length ? (
        <ul className="grid gap-3">
          {data.map((item, index) => (
            <li key={`${item.label}-${index}`} className="grid gap-1.5">
              <span className="flex flex-wrap justify-between gap-x-3 text-xs tabular-nums">
                <span>{item.label}</span>
                <span>{item.value}</span>
              </span>
              <div
                aria-hidden="true"
                className="h-1.5 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className={`h-full rounded-full${animate ? "motion-safe:animate-in motion-safe:fade-in" : ""}`}
                  style={{
                    width: `${max > 0 ? (item.value / max) * 100 : 0}%`,
                    backgroundColor: accent,
                    opacity: 0.45 + ((index + 1) / data.length) * 0.55,
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <span className="sr-only">No comparison data.</span>
      )}
    </div>
  );
}
