import { useId } from "react";

const example = [12, 14, 13, 20, 18, 23, 22, 32, 35, 33, 42];

export function GrowthSparkline({
  values,
  label,
  className,
  accent = "currentColor",
  area = true,
  animate = false,
}: {
  values?: readonly number[];
  label?: string;
  className?: string;
  accent?: string;
  area?: boolean;
  animate?: boolean;
}) {
  const gradient = useId();
  const data = (values ?? example).filter(Number.isFinite);
  const min = data.reduce((low, value) => Math.min(low, value), Infinity);
  const max = data.reduce((high, value) => Math.max(high, value), -Infinity);
  const scale = Math.max(Math.abs(min), Math.abs(max), 1);
  const range = max / scale - min / scale;
  const points = data.map((value, index) => [
    4 + (data.length > 1 ? (index / (data.length - 1)) * 232 : 0),
    range ? 68 - ((value / scale - min / scale) / range) * 60 : 38,
  ]);
  if (points.length === 1) points.push([236, points[0][1]]);
  const line = points
    .map(([x, y], index) => `${index ? "L" : "M"}${x},${y}`)
    .join(" ");
  const description =
    label === ""
      ? undefined
      : `${label ?? (values ? "Trend" : "Example growth trend")}. ${data.length ? `${data.length} values, from ${data[0]} to ${data.at(-1)}, range ${min} to ${max}` : "No data"}.`;
  return (
    <svg
      role={description ? "img" : undefined}
      aria-label={description}
      aria-hidden={!description}
      viewBox="0 0 240 76"
      className={className}
      fill="none"
    >
      <path d="M4 72H236" stroke="currentColor" opacity=".15" />
      {line && area && (
        <>
          <defs>
            <linearGradient id={gradient} x2="0" y2="1">
              <stop stopColor={accent} stopOpacity=".16" />
              <stop offset="1" stopColor={accent} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={`${line} L236,72 H4 Z`} fill={`url(#${gradient})`} />
        </>
      )}
      {line && (
        <path
          d={line}
          stroke={accent}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          className={animate ? "navui-sparkline-path" : undefined}
        />
      )}
      {animate && (
        <style>{`@media(prefers-reduced-motion:no-preference){.navui-sparkline-path{stroke-dasharray:1;animation:navui-sparkline-draw .75s ease-out both}}@keyframes navui-sparkline-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`}</style>
      )}
    </svg>
  );
}
