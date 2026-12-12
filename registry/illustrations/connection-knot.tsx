"use client";

import { useId, type SVGProps } from "react";
import { cn } from "cn";

export type ConnectionKnotProps = SVGProps<SVGSVGElement> & { title?: string };

export function ConnectionKnot({
  className,
  title,
  strokeWidth = 1.25,
  ...props
}: ConnectionKnotProps) {
  const id = useId();

  const strands = [
    `M40 60
     C64 60 72 42 92 42
     C111 42 111 76 130 76
     C149 76 151 46 169 46
     C184 46 184 60 200 60`,

    `M40 60
     C64 60 74 78 94 78
     C113 78 111 44 130 44
     C149 44 151 72 169 72
     C184 72 184 60 200 60`,

    `M40 60
     C66 60 84 64 101 64
     C118 64 105 43 122 43
     C140 43 142 77 126 77
     C110 77 137 58 154 58
     C171 58 184 60 200 60`,
  ];

  const connector = "M0 60H40M200 60H240";

  return (
    <svg
      aria-hidden={
        title || props["aria-label"] || props["aria-labelledby"]
          ? undefined
          : true
      }
      role={title ? "img" : undefined}
      viewBox="0 0 240 120"
      fill="none"
      className={cn(
        "block w-full overflow-visible mask-x-from-80% text-muted-foreground",
        className,
      )}
      {...props}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient
          id={`${id}-stroke`}
          x1="0"
          y1="60"
          x2="240"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="currentColor" stopOpacity="0.55" />
          <stop offset=".2" stopColor="currentColor" stopOpacity=".95" />
          <stop offset=".5" stopColor="currentColor" stopOpacity="1" />
          <stop offset=".8" stopColor="currentColor" stopOpacity=".95" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".55" />
        </linearGradient>

        <radialGradient id={`${id}-glow`}>
          <stop offset="0" stopColor="currentColor" stopOpacity=".12" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>

        <filter
          id={`${id}-blur`}
          filterUnits="userSpaceOnUse"
          x="-20"
          y="-20"
          width="280"
          height="160"
        >
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      {/* Subtle ambient glow */}
      <ellipse
        cx="120"
        cy="60"
        rx="76"
        ry="32"
        fill={`url(#${id}-glow)`}
        className="opacity-30 dark:opacity-100"
      />

      {/* Continuous glow, including both ends */}
      <g
        stroke={`url(#${id}-stroke)`}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        filter={`url(#${id}-blur)`}
        className="opacity-[0.12] dark:opacity-70"
      >
        <path d={connector} />

        {strands.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>

      {/* Sharp foreground strands */}
      <g
        stroke={`url(#${id}-stroke)`}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={connector} />

        {strands.map((path, index) => (
          <path key={path} d={path} opacity={index === 2 ? 0.8 : 1} />
        ))}
      </g>
    </svg>
  );
}
