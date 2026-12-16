"use client";

import { useId, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";

const example = [34, 34, 25, 22, 48, 46, 29, 27, 49, 51, 65, 75, 72, 42];
type Point = readonly [number, number];

function curveY(points: Point[], x: number) {
  if (!points.length) return 38;
  const position = Math.max(
    0,
    Math.min(points.length - 1, ((x - 4) / 232) * (points.length - 1)),
  );
  const index = Math.min(Math.floor(position), points.length - 2);
  const t = position - index;
  const eased = points.length === 2 ? t : t * t * (3 - 2 * t);
  return points[index][1] + (points[index + 1][1] - points[index][1]) * eased;
}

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
  const [inspecting, setInspecting] = useState(false);
  const [keyboardPosition, setKeyboardPosition] = useState(50);
  const reduced = useReducedMotion() ?? true;
  const target = useMotionValue(120);
  const cursor = useSpring(target, { stiffness: 100, damping: 18, mass: 1 });
  const data = (values ?? example).filter(Number.isFinite);
  const min = data.reduce((low, value) => Math.min(low, value), Infinity);
  const max = data.reduce((high, value) => Math.max(high, value), -Infinity);
  const scale = Math.max(Math.abs(min), Math.abs(max), 1);
  const range = max / scale - min / scale;
  const points: Point[] = data.map((value, index) => [
    4 + (data.length > 1 ? (index / (data.length - 1)) * 232 : 0),
    range ? 68 - ((value / scale - min / scale) / range) * 60 : 38,
  ]);
  if (points.length === 1) points.push([236, points[0][1]]);
  const line = points
    .map(([x, y], index) => {
      if (!index) return `M${x},${y}`;
      const [px, py] = points[index - 1];
      if (points.length === 2) return `L${x},${y}`;
      const third = (x - px) / 3;
      return `C${px + third},${py} ${x - third},${y} ${x},${y}`;
    })
    .join(" ");
  const vertical = useTransform(cursor, (x) => `translateX(${x}px)`);
  const marker = useTransform(
    cursor,
    (x) => `translate(${x}px, ${curveY(points, x)}px)`,
  );
  const description =
    label === ""
      ? undefined
      : `${label ?? (values ? "Trend" : "Example analytics trend")}. ${data.length ? `${data.length} values, from ${data[0]} to ${data.at(-1)}, range ${min} to ${max}. Samples: ${data.join(", ")}` : "No data"}.`;

  function inspect(x: number, immediate = false) {
    const next = Math.max(4, Math.min(236, x));
    target.set(next);
    if (reduced || immediate) cursor.jump(next);
  }

  return (
    <div className={`relative ${className ?? ""}`}>
      <svg
        role={description ? "img" : undefined}
        aria-label={description}
        aria-hidden={!description}
        viewBox="0 0 240 76"
        fill="none"
        className="block w-full"
        onPointerMove={(event) => {
          if (!data.length || event.pointerType !== "mouse") return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (!bounds.width) return;
          setInspecting(true);
          inspect(((event.clientX - bounds.left) / bounds.width) * 240);
        }}
        onPointerLeave={() => setInspecting(false)}
      >
        {[16, 38, 60].map((y) => (
          <path
            key={y}
            d={`M4 ${y}H236`}
            stroke="currentColor"
            strokeOpacity=".06"
            strokeDasharray="1 3"
          />
        ))}
        <path d="M4 72H236" stroke="currentColor" opacity=".12" />
        {line && area && (
          <>
            <defs>
              <linearGradient id={gradient} x2="0" y2="1">
                <stop stopColor={accent} stopOpacity=".09" />
                <stop offset="1" stopColor={accent} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${line} L236,72 H4 Z`} fill={`url(#${gradient})`} />
          </>
        )}
        {line && (
          <motion.path
            d={line}
            stroke={accent}
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{ opacity: inspecting ? 1 : 0.55 }}
            transition={{ duration: reduced ? 0 : 0.15 }}
            pathLength="1"
            className={animate ? "navui-analytics-curve" : undefined}
          />
        )}
        {line && (
          <motion.g
            initial={false}
            animate={{ opacity: inspecting ? 1 : 0 }}
            transition={{ duration: reduced ? 0 : 0.15 }}
          >
            <motion.path
              d="M0 2V74"
              stroke={accent}
              strokeOpacity=".3"
              strokeWidth=".65"
              style={{ transform: vertical }}
            />
            <motion.g style={{ transform: marker }}>
              <circle
                r="3"
                fill="var(--background)"
                stroke={accent}
                strokeWidth="1"
              />
              <circle r="1" fill={accent} />
            </motion.g>
          </motion.g>
        )}
      </svg>
      {description && data.length > 1 && (
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={keyboardPosition}
          aria-label="Inspect analytics curve"
          aria-valuetext={`Sample ${Math.round((keyboardPosition / 100) * (data.length - 1)) + 1}: ${data[Math.round((keyboardPosition / 100) * (data.length - 1))]}`}
          className="pointer-events-none absolute inset-x-4 bottom-0 h-1 w-[calc(100%-2rem)] accent-foreground opacity-0 focus:pointer-events-auto focus:opacity-100"
          onFocus={() => {
            setInspecting(true);
            inspect(4 + (keyboardPosition / 100) * 232, true);
          }}
          onBlur={() => setInspecting(false)}
          onChange={(event) => {
            const position = Number(event.target.value);
            setKeyboardPosition(position);
            inspect(4 + (position / 100) * 232, true);
          }}
        />
      )}
      {animate && (
        <style>{`@media(prefers-reduced-motion:no-preference){.navui-analytics-curve{stroke-dasharray:1;animation:navui-analytics-draw .75s cubic-bezier(0.23,1,0.32,1) both}}@keyframes navui-analytics-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}`}</style>
      )}
    </div>
  );
}
