"use client";

import { useId, useState, type CSSProperties } from "react";
import { Paperclip } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { OpenAILogo } from "@/components/ui/svgs/openai";

export type AITokenStreamProps = { className?: string; label?: string };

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

const lines = [
  "A signed session token identifies the user",
  "on each request, while protected routes",
  "verify access before returning data. [1]",
];

export function AITokenStream({
  className,
  label = "Preview token generation",
}: AITokenStreamProps) {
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
        Illustrative grounded response: GPT-4.1 mini explains authentication
        with a citation to auth.md. A one-shot reveal demonstrates streamed
        output. Token usage is sample data. Press to hold or release the
        illustrated state.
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
        <rect x="8" y="12" width="304" height="35" rx="7" fill="var(--muted)" />
        <text x="20" y="34" fontSize="11">
          Explain authentication in one sentence.
        </text>
        <OpenAILogo x="12" y="61" width="46" height="20" />
        <text x="70" y="75" fontSize="10.5" fontWeight="600">
          GPT-4.1 mini
        </text>
        <rect
          x="239"
          y="62"
          width="66"
          height="18"
          rx="5"
          fill={active ? "var(--ai-success-soft)" : "var(--ai-processing-soft)"}
        />
        <text
          x="272"
          y="74"
          textAnchor="middle"
          fontSize="8.5"
          className={active ? "ai-success" : "ai-processing"}
        >
          {active ? "Complete" : "Ready"}
        </text>
        {lines.map((line, i) => (
          <motion.text
            key={line}
            x="13"
            y={102 + i * 18}
            fontSize="11.5"
            initial={false}
            animate={{
              opacity: active || i === 0 ? 1 : 0.65,
              transform:
                active && !reduced ? "translateX(0px)" : "translateX(-1px)",
            }}
            transition={{ ...transition, delay: immediate ? 0 : i * 0.14 }}
          >
            {line}
          </motion.text>
        ))}
        <motion.path
          d="M0 134v13"
          stroke="var(--ai-info)"
          initial={false}
          animate={{
            transform: `translateX(${active && !reduced ? 223 : 111}px)`,
            opacity: active ? 0 : 0.7,
          }}
          transition={transition}
          fill="none"
        />
        <rect
          x="13"
          y="159"
          width="94"
          height="20"
          rx="5"
          fill="var(--ai-info-soft)"
        />
        <Paperclip
          x="20"
          y="164"
          width="10"
          height="10"
          color="var(--ai-info)"
        />
        <text x="36" y="172" fontSize="9" className="ai-info">
          1 · auth.md
        </text>
        <path d="M13 190H306" stroke="var(--border)" fill="none" />
        <text x="13" y="207" fontSize="8.5" className="ai-muted">
          128 input · 32 output tokens
        </text>
        <text
          x="306"
          y="207"
          textAnchor="end"
          fontSize="8.5"
          className="ai-muted"
        >
          Illustrative response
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
