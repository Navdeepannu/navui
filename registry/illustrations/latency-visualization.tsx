const sample = [96, 117, 104, 141, 110, 92, 127, 109, 124, 97, 118, 102];

export function LatencyVisualization({
  values,
  threshold,
  label,
  className,
  accent = "currentColor",
  animate = false,
}: {
  values?: readonly number[];
  threshold?: number;
  label?: string;
  className?: string;
  accent?: string;
  animate?: boolean;
}) {
  const data = (values ?? sample).filter(
    (value) => Number.isFinite(value) && value >= 0,
  );
  const reference =
    threshold !== undefined && Number.isFinite(threshold) && threshold >= 0
      ? threshold
      : undefined;
  const max = data.reduce(
    (largest, value) => Math.max(value, largest),
    Math.max(1, reference ?? 0),
  );
  const step = 240 / Math.max(data.length, 1);
  const description =
    label === ""
      ? undefined
      : `${label ?? (values ? "Latency in milliseconds" : "Example latency in milliseconds")}. ${data.length ? `Samples: ${data.join(", ")}` : "No data"}.${reference === undefined ? "" : ` Threshold: ${reference} ms.`}`;
  return (
    <svg
      viewBox="0 0 240 84"
      role={description ? "img" : undefined}
      aria-label={description}
      aria-hidden={!description}
      className={className}
      fill="none"
    >
      <path d="M0 80H240" stroke="currentColor" opacity=".17" />
      {data.map((value, index) => (
        <rect
          key={index}
          x={index * step + step * 0.18}
          y={80 - (value / max) * 72}
          width={step * 0.64}
          height={(value / max) * 72}
          rx={Math.min(step * 0.12, 2)}
          fill={accent}
          fillOpacity={
            reference !== undefined && value >= reference ? 0.9 : 0.45
          }
          className={
            animate ? "motion-safe:animate-in motion-safe:fade-in" : undefined
          }
          style={
            animate
              ? {
                  animationDelay: `${Math.min(index * 22, 500)}ms`,
                  animationFillMode: "both",
                }
              : undefined
          }
        />
      ))}
      {reference !== undefined && (
        <path
          d={`M0 ${80 - (reference / max) * 72}H240`}
          stroke="currentColor"
          strokeDasharray="3 4"
          opacity=".72"
        />
      )}
    </svg>
  );
}
