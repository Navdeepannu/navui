"use client";

import { useEffect, useRef } from "react";

import { landLocations, type MapLocation } from "./dotted-world-map";

const radians = Math.PI / 180;
const center = 120;
const radius = 109;
const initialLongitude = -20 * radians;

function vector(latitude: number, longitude: number) {
  const lat = Math.max(-90, Math.min(90, latitude)) * radians;
  const lng = Math.max(-180, Math.min(180, longitude)) * radians;
  return [
    Math.cos(lat) * Math.sin(lng),
    Math.sin(lat),
    Math.cos(lat) * Math.cos(lng),
  ] as const;
}

const land = landLocations.map((location) =>
  vector(location.latitude, location.longitude),
);

function project(point: ReturnType<typeof vector>, sin: number, cos: number) {
  const [x, y, z] = point;
  const depth = z * cos + x * sin;
  if (depth <= 0) return null;
  return [
    center + (x * cos - z * sin) * radius,
    center - y * radius,
    depth,
  ] as const;
}

const initialSin = Math.sin(initialLongitude);
const initialCos = Math.cos(initialLongitude);
const staticLandPaths = ["", "", ""];
for (const point of land) {
  const position = project(point, initialSin, initialCos);
  if (!position) continue;
  const [x, y, depth] = position;
  staticLandPaths[Math.min(2, Math.floor(depth * 3))] +=
    `M${x.toFixed(2)},${y.toFixed(2)}h.01`;
}

const sampleMarkers = [
  { latitude: 40.7, longitude: -74, label: "New York" },
  { latitude: 51.5, longitude: -0.12, label: "London" },
];

export function Globe({
  markers = sampleMarkers,
  label = "Dotted globe",
  className,
  accent = "currentColor",
  animate = true,
}: {
  markers?: readonly MapLocation[];
  label?: string;
  className?: string;
  accent?: string;
  animate?: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const locations = markers.filter(
    ({ latitude, longitude }) =>
      Number.isFinite(latitude) && Number.isFinite(longitude),
  );
  const names = locations.map((marker) => marker.label).filter(Boolean);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!animate || !canvas || typeof IntersectionObserver === "undefined")
      return;
    const context = canvas.getContext("2d");
    if (!context) return;
    const markerVectors = markers
      .filter(
        ({ latitude, longitude }) =>
          Number.isFinite(latitude) && Number.isFinite(longitude),
      )
      .map(({ latitude, longitude }) => vector(latitude, longitude));
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let longitude = initialLongitude;
    let onscreen = false;
    let frame = 0;
    let last = 0;
    let ink = "";
    let markerInk = "";
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = canvas.height = center * 2 * pixelRatio;
    context.scale(pixelRatio, pixelRatio);

    function draw(time: number) {
      frame = 0;
      if (!canvas || !context || !onscreen || media.matches || document.hidden)
        return;
      if (!last || time - last >= 32) {
        longitude += last ? Math.min(time - last, 64) * 0.00014 : 0;
        last = time;
        const sin = Math.sin(longitude);
        const cos = Math.cos(longitude);
        context.clearRect(0, 0, center * 2, center * 2);
        context.fillStyle = ink;
        context.globalAlpha = 0.42;
        context.beginPath();
        for (const point of land) {
          const projected = project(point, sin, cos);
          if (!projected) continue;
          const [x, y, depth] = projected;
          const size = 0.45 + depth * 0.62;
          context.moveTo(x + size, y);
          context.arc(x, y, size, 0, Math.PI * 2);
        }
        context.fill();
        context.fillStyle = markerInk;
        context.globalAlpha = 1;
        for (const marker of markerVectors) {
          const projected = project(marker, sin, cos);
          if (!projected) continue;
          context.beginPath();
          context.arc(projected[0], projected[1], 2.6, 0, Math.PI * 2);
          context.fill();
        }
        canvas.dataset.running = "";
      }
      frame = requestAnimationFrame(draw);
    }

    function updateColors() {
      if (!canvas || !onscreen) return;
      const styles = getComputedStyle(canvas);
      ink = styles.color;
      markerInk = styles.borderTopColor;
    }

    function sync() {
      if (!canvas) return;
      if (onscreen && !media.matches && !document.hidden) {
        updateColors();
        if (!frame) frame = requestAnimationFrame(draw);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
        delete canvas.dataset.running;
      }
    }

    const viewport = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      sync();
    });
    viewport.observe(canvas);
    const theme = new MutationObserver(updateColors);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme"],
    });
    document.addEventListener("visibilitychange", sync);
    media.addEventListener("change", sync);
    return () => {
      viewport.disconnect();
      theme.disconnect();
      document.removeEventListener("visibilitychange", sync);
      media.removeEventListener("change", sync);
      cancelAnimationFrame(frame);
      delete canvas.dataset.running;
    };
  }, [animate, markers, accent]);

  return (
    <div
      className={`relative aspect-square w-full ${className ?? ""}`}
      role={label ? "img" : undefined}
      aria-label={
        label && names.length
          ? `${label}. ${names.join(", ")}.`
          : label || undefined
      }
      aria-hidden={!label}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ borderTopColor: accent }}
        className="peer absolute inset-0 size-full opacity-0 data-running:opacity-100"
      />
      <svg
        viewBox="0 0 240 240"
        className="size-full peer-data-running:[&>g]:opacity-0"
        aria-hidden="true"
      >
        <circle
          cx={center}
          cy={center}
          r={radius + 2}
          fill="none"
          stroke="currentColor"
          opacity=".19"
        />
        <g>
          {staticLandPaths.map((path, index) => (
            <path
              key={index}
              d={path}
              fill="none"
              stroke="currentColor"
              strokeOpacity=".42"
              strokeWidth={1 + index * 0.45}
              strokeLinecap="round"
            />
          ))}
          {locations.map((marker, index) => {
            const position = project(
              vector(marker.latitude, marker.longitude),
              initialSin,
              initialCos,
            );
            return position ? (
              <circle
                key={index}
                cx={position[0]}
                cy={position[1]}
                r="2.6"
                fill={accent}
              />
            ) : null;
          })}
        </g>
      </svg>
    </div>
  );
}
