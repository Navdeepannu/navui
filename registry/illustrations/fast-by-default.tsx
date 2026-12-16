"use client";

import { useId } from "react";

const SPEED_LINE_COUNT = 13;

const speedLines = Array.from({ length: SPEED_LINE_COUNT }, (_, index) => {
  const center = (SPEED_LINE_COUNT - 1) / 2;
  const distanceFromCenter = Math.abs(index - center) / center;

  return {
    y: 34 + index * 7.7,
    start: 47 + distanceFromCenter * 16 + Math.sin(index * 1.25) * 7,
    end: 254 - distanceFromCenter * 23 + Math.cos(index * 0.85) * 7,
    thickness: 1.15 + (1 - distanceFromCenter) * 0.45,
    opacity: 0.4 + (1 - distanceFromCenter) * 0.55,
    direction: index <= center ? 1 : -1,
  };
});

function createSpeedLinePath({
  start,
  end,
  y,
  thickness,
}: {
  start: number;
  end: number;
  y: number;
  thickness: number;
}) {
  const taperLength = 12;
  const roundedEnd = 4;

  return [
    `M ${start} ${y}`,
    `L ${start + taperLength} ${y - thickness}`,
    `L ${end - roundedEnd} ${y - thickness}`,
    `Q ${end} ${y - thickness} ${end} ${y}`,
    `Q ${end} ${y + thickness} ${end - roundedEnd} ${y + thickness}`,
    `L ${start + taperLength} ${y + thickness}`,
    "Z",
  ].join(" ");
}

export function FastByDefaultIllustration() {
  const clipId = useId();

  return (
    <div
      aria-hidden="true"
      className="navui-speed relative h-45 w-full overflow-hidden md:h-60"
    >
      <svg
        className="absolute inset-0 size-full overflow-visible text-foreground"
        viewBox="0 0 300 160"
        fill="none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="34" y="20" width="232" height="120" rx="8" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          {speedLines.map((line, index) => {
            const path = createSpeedLinePath(line);

            return (
              <path
                key={index}
                d={path}
                fill="currentColor"
                className="navui-speed-line"
                opacity={line.opacity * 0.7}
                data-direction={line.direction}
              />
            );
          })}
        </g>
      </svg>

      <style>{`
        .navui-speed-line { transition: transform 250ms cubic-bezier(0.23, 1, 0.32, 1), opacity 200ms ease; }
        @media (prefers-reduced-motion: reduce) {
          .navui-speed-line { transition: none; }
        }
        @media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
          .navui-speed:hover .navui-speed-line { transform: translateX(8px); opacity: .85; }
          .navui-speed:hover [data-direction="-1"] { transform: translateX(-8px); }
        }
      `}</style>
    </div>
  );
}

export default FastByDefaultIllustration;
