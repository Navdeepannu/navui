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
      {[20, 40, 60].map((y) => (
        <path
          key={y}
          d={`M0 ${y}H240`}
          stroke="currentColor"
          strokeOpacity=".06"
          strokeDasharray="1 4"
        />
      ))}
      {data.map((value, index) => {
        const x = (index + 0.5) * step;
        const y = 80 - (value / max) * 72;
        const exceeded = reference !== undefined && value >= reference;
        return (
          <g
            key={index}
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
          >
            <path
              d={`M${x} 8V80`}
              stroke="currentColor"
              strokeOpacity=".07"
              strokeWidth={Math.min(step * 0.2, 3)}
              strokeLinecap="round"
            />
            <path
              d={`M${x} ${y}V80`}
              stroke={accent}
              strokeOpacity={exceeded ? 0.85 : 0.3}
              strokeWidth={Math.min(step * 0.2, 3)}
              strokeLinecap="round"
            />
            <circle
              cx={x}
              cy={y}
              r={Math.min(step * 0.12, 2.25)}
              fill={accent}
              fillOpacity={exceeded ? 1 : 0.6}
            />
          </g>
        );
      })}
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
