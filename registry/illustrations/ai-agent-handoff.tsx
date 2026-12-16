"use client";

import { useId, useState, type CSSProperties } from "react";
import { ArrowRight, Check, Code2, Workflow } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export type AIAgentHandoffProps = { className?: string; label?: string };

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

const steps = [
  ["read_file", "auth.md"],
  ["apply_patch", "auth-guard.ts"],
  ["run_check", "typecheck"],
];

export function AIAgentHandoff({
  className,
  label = "Pass work between agents",
}: AIAgentHandoffProps) {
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
        Illustrative agent workflow: a planner hands an authentication
        implementation task to a coding agent. The coding agent reads auth.md,
        applies a change and verifies the result. Press to hold or release the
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
        <rect
          x="7"
          y="13"
          width="132"
          height="62"
          rx="8"
          fill="var(--ai-panel)"
          stroke="var(--border)"
        />
        <Workflow
          x="17"
          y="25"
          width="14"
          height="14"
          color="var(--ai-intelligence)"
        />
        <text x="38" y="36" fontSize="11" fontWeight="600">
          Planner
        </text>
        <text x="17" y="57" fontSize="9.5" className="ai-muted">
          Define auth guard
        </text>
        <rect
          x="180"
          y="13"
          width="132"
          height="62"
          rx="8"
          fill="var(--ai-panel)"
          stroke="var(--border)"
        />
        <Code2 x="190" y="25" width="14" height="14" color="var(--ai-info)" />
        <text x="211" y="36" fontSize="11" fontWeight="600">
          Coding agent
        </text>
        <text
          x="190"
          y="57"
          fontSize="9.5"
          className={active ? "ai-success" : "ai-processing"}
        >
          {active ? "Task verified" : "Task received"}
        </text>
        <path d="M139 44H179" stroke="var(--border)" fill="none" />
        <motion.g
          initial={false}
          animate={{
            transform: `translateX(${active && !reduced ? 11 : 0}px)`,
          }}
          transition={transition}
        >
          <ArrowRight
            x="149"
            y="37"
            width="14"
            height="14"
            color="var(--ai-info)"
          />
        </motion.g>
        <rect
          x="7"
          y="91"
          width="305"
          height="112"
          rx="8"
          fill="var(--ai-panel)"
          stroke="var(--border)"
        />
        <text x="18" y="110" fontSize="9" className="ai-muted">
          TOOL EXECUTION
        </text>
        <text
          x="300"
          y="110"
          textAnchor="end"
          fontSize="8.5"
          className="ai-muted"
        >
          Example run
        </text>
        <path d="M25 127V182" stroke="var(--border)" fill="none" />
        {steps.map(([action, detail], i) => (
          <motion.g
            key={action}
            initial={false}
            animate={{ opacity: active ? 1 : i === 0 ? 1 : 0.55 }}
            transition={{ ...transition, delay: immediate ? 0 : i * 0.1 }}
          >
            <circle
              cx="25"
              cy={130 + i * 26}
              r="7"
              fill={
                active || i === 0
                  ? "var(--ai-success-soft)"
                  : "var(--ai-processing-soft)"
              }
            />
            {active || i === 0 ? (
              <Check
                x="20"
                y={125 + i * 26}
                width="10"
                height="10"
                color="var(--ai-success)"
              />
            ) : (
              <circle
                cx="25"
                cy={130 + i * 26}
                r="2"
                fill="var(--ai-processing)"
              />
            )}
            <text
              x="40"
              y={133 + i * 26}
              fontSize="10.5"
              fontFamily="ui-monospace,monospace"
            >
              {action}
            </text>
            <text
              x="300"
              y={133 + i * 26}
              textAnchor="end"
              fontSize="9"
              className="ai-muted"
            >
              {detail}
            </text>
          </motion.g>
        ))}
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
