"use client";

import { useId, useState, type CSSProperties } from "react";
import { Check, FileText, Search } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export type AISemanticSearchProps = { className?: string; label?: string };

const palette: CSSProperties & Record<`--${string}`, string> = {
  "--ai-panel": "var(--illustration-surface, var(--background))",
  "--ai-info": "light-dark(#1d4ed8, #93c5fd)",
  "--ai-success": "light-dark(#047857, #6ee7b7)",
  "--ai-processing": "light-dark(#b45309, #fcd34d)",
  "--ai-intelligence": "light-dark(#6d28d9, #c4b5fd)",
  "--ai-info-soft": "color-mix(in oklab, var(--ai-info) 8%, var(--ai-panel))",
  "--ai-success-soft":
    "color-mix(in oklab, var(--ai-success) 8%, var(--ai-panel))",
  "--ai-processing-soft":
    "color-mix(in oklab, var(--ai-processing) 8%, var(--ai-panel))",
  "--ai-intelligence-soft":
    "color-mix(in oklab, var(--ai-intelligence) 8%, var(--ai-panel))",
};

const results = [
  ["auth.md", "Authentication / Getting started", "98%"],
  ["sessions.md", "Sessions / Token lifecycle", "94%"],
  ["security.pdf", "Security / Access policies", "87%"],
];

export function AISemanticSearch({
  className,
  label = "Find a semantic match",
}: AISemanticSearchProps) {
  const descriptionId = useId();
  const [instant, setInstant] = useState(false);
  const [held, setHeld] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reduced = useReducedMotion() ?? true;
  const immediate = reduced || instant;
  const active = held || hovered;
  const transition = {
    duration: immediate ? 0 : 0.6,
    ease: [0.77, 0, 0.175, 1] as const,
  };
  return (
    <button
      type="button"
      aria-label={label}
      aria-describedby={descriptionId}
      aria-pressed={held}
      className={`navui-ai block w-full max-w-90 rounded-md text-foreground scheme-light outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring dark:scheme-dark ${className ?? ""}`}
      style={palette}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          setInstant(false);
          setHovered(true);
        }
      }}
      onPointerLeave={() => setHovered(false)}
      onClick={(event) => {
        setInstant(event.detail === 0);
        setHeld(!held);
      }}
    >
      <span className="sr-only" id={descriptionId}>
        Illustrative semantic retrieval for How does authentication work?
        Results: auth.md 98 percent, sessions.md 94 percent, and security.pdf 87
        percent relevance. Press to hold or release the illustrated state.
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 320 216"
        fill="none"
        className="block h-auto w-full"
        fontFamily="ui-sans-serif, system-ui, sans-serif"
        strokeWidth=".8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect
          x="5"
          y="12"
          width="310"
          height="34"
          rx="8"
          fill="var(--ai-panel)"
          stroke="var(--border)"
        />
        <Search
          x="16"
          y="22"
          width="13"
          height="13"
          color="var(--ai-info)"
          strokeWidth="1.6"
        />
        <text x="37" y="33" fontSize="11">
          How does authentication work?
        </text>
        <rect
          x="5"
          y="58"
          width="310"
          height="28"
          rx="5"
          fill="var(--ai-intelligence-soft)"
        />
        <text x="15" y="76" fontSize="9.5" className="ai-intelligence">
          Embedding
        </text>
        {Array.from({ length: 23 }, (_, i) => (
          <motion.rect
            key={i}
            initial={false}
            x={82 + i * 6}
            y={64 + (i % 3) * 2}
            width="3"
            height={16 - (i % 3) * 4}
            rx="1.5"
            fill="var(--ai-intelligence)"
            animate={{
              opacity: active ? 0.35 + (i % 4) * 0.16 : 0.18 + (i % 3) * 0.1,
            }}
            transition={{ ...transition, delay: immediate ? 0 : i * 0.012 }}
          />
        ))}
        <text
          x="303"
          y="76"
          textAnchor="end"
          fontSize="8.5"
          className="ai-intelligence"
        >
          1,536 dims
        </text>
        {results.map(([name, detail, score], i) => (
          <motion.g
            key={name}
            initial={false}
            animate={{
              transform:
                active && !reduced
                  ? "translateY(0px)"
                  : `translateY(${i + 1}px)`,
              opacity: active ? 1 : 0.85,
            }}
            transition={{ ...transition, delay: immediate ? 0 : i * 0.075 }}
          >
            <rect
              x="5"
              y={98 + i * 33}
              width="310"
              height="29"
              rx="5"
              fill={i === 0 ? "var(--ai-info-soft)" : "var(--ai-panel)"}
              stroke={i === 0 ? "var(--ai-info)" : "var(--border)"}
              strokeOpacity={i === 0 ? 0.4 : 1}
            />
            <FileText
              x="15"
              y={106 + i * 33}
              width="12"
              height="12"
              color={i === 0 ? "var(--ai-info)" : "var(--muted-foreground)"}
              strokeWidth="1.5"
            />
            <text x="34" y={110 + i * 33} fontSize="10" fontWeight="500">
              {name}
            </text>
            <text x="34" y={121 + i * 33} fontSize="8.5" className="ai-muted">
              {detail}
            </text>
            <text
              x="301"
              y={116 + i * 33}
              textAnchor="end"
              fontSize="11"
              fontWeight="600"
              className={i === 0 ? "ai-info" : "ai-muted"}
            >
              {score}
            </text>
          </motion.g>
        ))}
        <text x="7" y="211" fontSize="8.5" className="ai-muted">
          Illustrative relevance scores
        </text>
        <Check x="301" y="201" width="11" height="11" color="var(--ai-info)" />
      </svg>
      <style>{`
        .navui-ai text { fill: var(--foreground); }
        .navui-ai .ai-muted { fill: var(--muted-foreground); }
        .navui-ai .ai-info { fill: var(--ai-info); }
        .navui-ai .ai-success { fill: var(--ai-success); }
        .navui-ai .ai-processing { fill: var(--ai-processing); }
        .navui-ai .ai-intelligence { fill: var(--ai-intelligence); }
      `}</style>
    </button>
  );
}
