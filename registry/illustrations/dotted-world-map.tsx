import { useId } from "react";

import { cn } from "@/lib/utils";

// Four-degree cell centers sampled from Natural Earth
// 1:110m land v5.1.2 (public domain).
// https://www.naturalearthdata.com/about/terms-of-use/

const landRows = [
  "..........................................................................................",
  "..........................................................................................",
  ".....................######.#############.........##................##....................",
  "..............#.#..##.........##########....................##......#####......##.........",
  "..............#####.#.####.....########...................#...#.#############...##........",
  "#...############..#.#####..##...#####............######.#.#####.##########################",
  ".....####################..##...###....##......###.#######################################",
  "...#####.############.....##..................####..################################.#....",
  "............###########...####.................##.#############################.....##....",
  ".............##################.............#.###################################...#.....",
  "..............###############.##............#####################################.........",
  "..............###############................###.###...##.#####################.#.........",
  "..............############.................##.....#.#####.###################.............",
  "...............###########...................###......#####################....#..........",
  "................#########..................######.#...#####################...............",
  "................#####...#.................###############.#################...............",
  ".................####....................#############.####...############................",
  "...................##.#..................#############.####....####.#####.................",
  ".....................###.................##############.##.....##....###..................",
  ".......................#...#.............###############........#......#..................",
  ".........................#####............################..................#.............",
  "..........................######...............##########............##..#................",
  ".........................#######...............#########..............#.##................",
  ".........................##########.............#######....................#...##.........",
  ".........................###########............#######..................#.....###........",
  "..........................##########............#######.......................#.#.........",
  "..........................#########.............#######.#...................###.#.........",
  "...........................########.............######..#..................#######........",
  "...........................######................#####..#................##########.......",
  "...........................######................####.....................#########.......",
  "...........................#####..................##......................###.#####.......",
  "...........................####.................................................###.....#.",
  "...........................##.............................................................",
  "...........................##..........................................................#..",
  "..........................###.............................................................",
  "..........................##..............................................................",
  "..........................................................................................",
  "..........................................................................................",
  "..........................................................................................",
  "............................#...........................######...#################........",
  "...................#......####............####################.#########################..",
  "........####################............##############################################....",
  "........##################......##....###############################################.....",
  "..#....#################################################################################..",
  "##########################################################################################",
];

export type MapLocation = {
  latitude: number;
  longitude: number;
  label?: string;
};

export type DottedWorldMapProps = {
  markers?: readonly MapLocation[];
  connections?: readonly (readonly [fromIndex: number, toIndex: number])[];
  color?: string;
  markerColor?: string;
  /** @deprecated Use markerColor instead. */
  accent?: string;
  pulse?: boolean;
  label?: string;
  className?: string;
};

export const landLocations: readonly MapLocation[] = landRows.flatMap(
  (row, y) =>
    [...row].flatMap((dot, x) =>
      dot === "#"
        ? [
            {
              latitude: 88 - y * 4,
              longitude: x * 4 - 178,
            },
          ]
        : [],
    ),
);

const MAP_WIDTH = 360;
const MAP_HEIGHT = 180;

const sampleMarkers: readonly MapLocation[] = [
  {
    latitude: 40.7,
    longitude: -74,
    label: "New York",
  },
  {
    latitude: 51.5,
    longitude: -0.12,
    label: "London",
  },
  {
    latitude: 1.35,
    longitude: 103.8,
    label: "Singapore",
  },
];

function project({ latitude, longitude }: MapLocation) {
  return {
    x: 180 + Math.max(-180, Math.min(180, longitude)),
    y: 90 - Math.max(-90, Math.min(90, latitude)),
  };
}

function createLandPath(locations: readonly MapLocation[]) {
  return locations
    .map((location) => {
      const { x, y } = project(location);

      return `M${x},${y}h.01`;
    })
    .join("");
}

const landPath = createLandPath(
  landLocations.filter(({ latitude }) => latitude >= -60),
);

const polarLandPath = createLandPath(
  landLocations.filter(({ latitude }) => latitude < -60),
);

export function DottedWorldMap({
  markers = sampleMarkers,
  connections = [],
  color = "currentColor",
  markerColor,
  accent,
  pulse = false,
  label = "Dotted world map",
  className,
}: DottedWorldMapProps) {
  const clipId = useId();
  const highlight = markerColor ?? accent ?? "currentColor";

  const points = markers.map((location) =>
    Number.isFinite(location.latitude) && Number.isFinite(location.longitude)
      ? project(location)
      : null,
  );

  const names = markers
    .filter((marker, index) => points[index] && marker.label)
    .map((marker) => marker.label);

  return (
    <svg
      viewBox="-8 -8 376 196"
      role={label ? "img" : undefined}
      aria-label={
        label && names.length
          ? `${label}. ${names.join(", ")}.`
          : label || undefined
      }
      aria-hidden={!label}
      className={cn("block h-auto w-full", className)}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="0" y="-8" width={MAP_WIDTH} height={MAP_HEIGHT + 16} />
        </clipPath>
      </defs>

      {/* Main land dots */}
      <path
        d={landPath}
        fill="none"
        stroke={color}
        strokeOpacity=".44"
        strokeWidth="1.45"
        strokeLinecap="round"
      />

      {/* Subdued Antarctic region */}
      <path
        d={polarLandPath}
        fill="none"
        stroke={color}
        strokeOpacity=".19"
        strokeWidth="1.45"
        strokeLinecap="round"
      />

      {/* Geographic connections */}
      <g
        clipPath={`url(#${clipId})`}
        fill="none"
        stroke={highlight}
        strokeWidth=".85"
        strokeLinecap="round"
        opacity=".65"
      >
        {connections.map(([from, to], index) => {
          const a = points[from];
          const b = points[to];

          if (!a || !b || from === to) return null;

          // Wrap connections across the antimeridian
          // rather than drawing across the entire map.
          const delta = b.x - a.x;

          const offset =
            Math.abs(delta) > MAP_WIDTH / 2 ? -Math.sign(delta) * MAP_WIDTH : 0;

          const endX = b.x + offset;

          const distance = Math.hypot(endX - a.x, b.y - a.y);

          const lift = Math.min(42, Math.max(8, distance * 0.38));

          const controlX = (a.x + endX) / 2;

          const controlY = Math.max(-5, (a.y + b.y) / 2 - lift);

          const path = [
            `M${a.x},${a.y}`,
            `Q${controlX},${controlY}`,
            `${endX},${b.y}`,
          ].join(" ");

          return (
            <g key={index}>
              <path d={path} />

              {offset !== 0 && (
                <path d={path} transform={`translate(${-offset} 0)`} />
              )}
            </g>
          );
        })}
      </g>

      {/* Location markers */}
      {points.map((point, index) => {
        if (!point) return null;

        return (
          <g key={index}>
            {/* Soft outer halo */}
            <circle
              cx={point.x}
              cy={point.y}
              r="5.5"
              fill={highlight}
              opacity=".13"
            />

            {/* Optional animated ring */}
            {pulse && (
              <circle
                cx={point.x}
                cy={point.y}
                r="4.5"
                fill="none"
                stroke={highlight}
                strokeWidth=".65"
                opacity="0"
                className="navui-map-marker-pulse"
              />
            )}

            {/* Primary location dot */}
            <circle cx={point.x} cy={point.y} r="2.2" fill={highlight} />
          </g>
        );
      })}

      {pulse && (
        <style>{`
          @media (prefers-reduced-motion: no-preference) {
            .navui-map-marker-pulse {
              transform-box: fill-box;
              transform-origin: center;
              animation: navui-map-pulse 1.8s ease-out 2;
            }
          }

          @keyframes navui-map-pulse {
            from {
              transform: scale(.7);
              opacity: .65;
            }

            to {
              transform: scale(2);
              opacity: 0;
            }
          }
        `}</style>
      )}
    </svg>
  );
}
