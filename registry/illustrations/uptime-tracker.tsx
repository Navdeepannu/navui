import type { CSSProperties } from "react";

export type Availability = "healthy" | "degraded" | "unavailable" | "neutral";
const colors: Record<Availability, string> = {
  healthy: "bg-chart-2",
  degraded: "bg-chart-3",
  unavailable: "bg-destructive",
  neutral: "bg-muted-foreground/20",
};
const sample = Array.from({ length: 32 }, (_, index): Availability =>
  index === 8
    ? "degraded"
    : index === 20
      ? "unavailable"
      : index > 27
        ? "neutral"
        : "healthy",
);

export function UptimeTracker({
  states,
  label,
  className,
  animate = false,
}: {
  states?: readonly Availability[];
  label?: string;
  className?: string;
  animate?: boolean;
}) {
  const segments = states ?? sample;
  const summary = Object.keys(colors)
    .map(
      (state) =>
        `${segments.filter((segment) => segment === state).length} ${state}`,
    )
    .join(", ");
  const description =
    label === ""
      ? undefined
      : `${label ?? (states ? "Availability intervals" : "Example availability intervals")}. ${segments.length ? summary : "No data"}.`;
  return (
    <div
      role={description ? "img" : undefined}
      aria-label={description}
      aria-hidden={!description}
      className={className}
    >
      <div className="flex h-9 w-full gap-0.5 sm:gap-1">
        {segments.map((state, index) => (
          <span
            key={index}
            data-state={state}
            className={`min-w-0 flex-1 rounded-xs ${colors[state] ?? colors.neutral}${animate ? "motion-safe:animate-in motion-safe:fade-in" : ""}`}
            style={
              animate
                ? ({
                    animationDelay: `${Math.min(index * 18, 540)}ms`,
                    animationFillMode: "both",
                  } as CSSProperties)
                : undefined
            }
          />
        ))}
      </div>
    </div>
  );
}
