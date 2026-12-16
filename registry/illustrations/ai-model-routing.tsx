"use client";

import { useId, useState, type CSSProperties } from "react";
import { Check, Cpu, GitBranch, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { OpenAILogo } from "@/components/ui/svgs/openai";

export type AIModelRoutingProps = { className?: string; label?: string };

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

export function AIModelRouting({
  className,
  label = "Explore model routing",
}: AIModelRoutingProps) {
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
        Illustrative model routing: a summarization request is routed to GPT-4.1
        mini. Claude Sonnet and Gemini Flash are alternative model profiles,
        shown with generic icons. Press to hold or release the illustrated
        state.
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
          x="6"
          y="14"
          width="115"
          height="47"
          rx="7"
          fill="var(--ai-panel)"
          stroke="var(--border)"
        />
        <text x="16" y="31" fontSize="9" className="ai-muted">
          Incoming request
        </text>
        <text x="16" y="49" fontSize="10.5" fontWeight="500">
          Summarize this PDF
        </text>
        <path
          d="M63 61V90M82 112H140M140 112C154 112 145 53 167 53M140 112H167M140 112C154 112 145 171 167 171"
          stroke="var(--border)"
          fill="none"
        />
        <rect
          x="29"
          y="91"
          width="68"
          height="42"
          rx="7"
          fill="var(--ai-intelligence-soft)"
          stroke="var(--ai-intelligence)"
          strokeOpacity=".25"
        />
        <GitBranch
          x="39"
          y="102"
          width="14"
          height="14"
          color="var(--ai-intelligence)"
        />
        <text x="59" y="113" fontSize="9.5" className="ai-intelligence">
          Router
        </text>
        <text x="7" y="157" fontSize="8.5" className="ai-muted">
          Policy
        </text>
        <text x="7" y="171" fontSize="10">
          Low latency
        </text>
        <text x="7" y="188" fontSize="10">
          Document tasks
        </text>
        <motion.circle
          cx="0"
          cy="112"
          r="2.5"
          fill="var(--ai-intelligence)"
          initial={false}
          animate={{
            transform: `translateX(${active && !reduced ? 156 : 111}px)`,
            opacity: active ? 1 : 0.4,
          }}
          transition={transition}
        />
        {[23, 82, 141].map((y, i) => (
          <g key={y}>
            <rect
              x="167"
              y={y}
              width="147"
              height="49"
              rx="7"
              fill={i === 1 ? "var(--ai-success-soft)" : "var(--ai-panel)"}
              stroke={i === 1 ? "var(--ai-success)" : "var(--border)"}
              strokeOpacity={i === 1 ? 0.35 : 1}
            />
            {i === 0 ? (
              <Cpu
                x="176"
                y={y + 9}
                width="12"
                height="12"
                color="var(--ai-intelligence)"
              />
            ) : i === 1 ? (
              <OpenAILogo x="176" y={y + 7} width="38" height="16" />
            ) : (
              <Sparkles
                x="176"
                y={y + 9}
                width="12"
                height="12"
                color="var(--ai-info)"
              />
            )}
            <text
              x={i === 1 ? 221 : 195}
              y={y + 19}
              fontSize={i === 1 ? 9 : 10}
              fontWeight="500"
            >
              {["Claude Sonnet", "GPT-4.1 mini", "Gemini Flash"][i]}
            </text>
            <text x="177" y={y + 37} fontSize="8.5" className="ai-muted">
              {
                [
                  "Reasoning profile",
                  "Fast summarization",
                  "Multimodal profile",
                ][i]
              }
            </text>
            {i === 1 && (
              <Check
                x="294"
                y={y + 29}
                width="11"
                height="11"
                color="var(--ai-success)"
              />
            )}
          </g>
        ))}
        <text x="167" y="208" fontSize="8.5" className="ai-success">
          {active
            ? "Request routed · ready to generate"
            : "Selected for this task"}
        </text>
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
