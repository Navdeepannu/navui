"use client";

import { useId, useState, type CSSProperties } from "react";
import { BookOpen, Check, FileCode2, FileText } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export type AIContextWindowProps = { className?: string; label?: string };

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

const sources = [
  {
    name: "product.pdf",
    kind: "PDF · 8 pages",
    Icon: FileText,
    color: "var(--ai-processing)",
  },
  {
    name: "auth.md",
    kind: "MD · 2.1k tokens",
    Icon: FileCode2,
    color: "var(--ai-info)",
  },
  {
    name: "Knowledge",
    kind: "Workspace · 24 articles",
    Icon: BookOpen,
    color: "var(--ai-intelligence)",
  },
];
const fragments = [
  ["product.pdf · p. 3", "Workspace access policies"],
  ["auth.md · § Sessions", "Sessions expire after 24 hours."],
  ["Knowledge · Security", "SSO requires a verified domain."],
];

export function AIContextWindow({
  className,
  label = "Assemble context",
}: AIContextWindowProps) {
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
        Illustrative context assembly: product.pdf, auth.md and a knowledge base
        supply selected fragments. Context usage is 12.4k of 32k tokens. Press
        to hold or release the illustrated state.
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
        <path
          d="M108 49C130 49 124 77 143 77M108 105H143M108 161C130 161 124 133 143 133"
          stroke="var(--border)"
          fill="none"
        />
        {sources.map(({ name, kind, Icon, color }, index) => (
          <g key={name}>
            <rect
              x="4"
              y={24 + index * 56}
              width="104"
              height="44"
              rx="7"
              fill="var(--ai-panel)"
              stroke="var(--border)"
            />
            <Icon
              x="12"
              y={32 + index * 56}
              width="13"
              height="13"
              color={color}
              strokeWidth="1.5"
            />
            <text x="31" y={42 + index * 56} fontSize="10" fontWeight="500">
              {name}
            </text>
            <text x="12" y={57 + index * 56} fontSize="9" className="ai-muted">
              {kind}
            </text>
          </g>
        ))}
        <rect
          x="143"
          y="12"
          width="173"
          height="188"
          rx="9"
          fill="var(--ai-panel)"
          stroke="var(--border)"
        />
        <text x="155" y="32" fontWeight="600">
          Selected context
        </text>
        <rect
          x="269"
          y="22"
          width="36"
          height="15"
          rx="4"
          fill="var(--ai-info-soft)"
        />
        <text
          x="287"
          y="32.5"
          textAnchor="middle"
          fontSize="8"
          className="ai-info"
        >
          3 files
        </text>
        <path d="M143 43H316" stroke="var(--border)" fill="none" />
        {fragments.map(([source, text], index) => (
          <motion.g
            key={source}
            initial={false}
            animate={{
              opacity: active ? 1 : 0.72,
              transform:
                active && !reduced ? "translateX(0px)" : "translateX(-2px)",
            }}
            transition={{ ...transition, delay: immediate ? 0 : index * 0.08 }}
          >
            <rect
              x="153"
              y={53 + index * 36}
              width="153"
              height="30"
              rx="4"
              fill={index === 1 ? "var(--ai-info-soft)" : "var(--muted)"}
            />
            <text
              x="160"
              y={65 + index * 36}
              fontSize="8.5"
              className="ai-info"
            >
              {source}
            </text>
            <text x="160" y={76 + index * 36} fontSize="9">
              {text}
            </text>
          </motion.g>
        ))}
        <motion.rect
          x="0"
          y="104"
          width="13"
          height="3"
          rx="1.5"
          fill="var(--ai-info)"
          initial={false}
          animate={{
            transform: `translateX(${active && !reduced ? 135 : 111}px)`,
            opacity: active ? 1 : 0.2,
          }}
          transition={transition}
        />
        <text x="155" y="177" fontSize="9" className="ai-muted">
          12.4k / 32k tokens
        </text>
        <Check
          x="292"
          y="165"
          width="12"
          height="12"
          color="var(--ai-success)"
        />
        <rect
          x="155"
          y="185"
          width="149"
          height="4"
          rx="2"
          fill="var(--muted)"
        />
        <motion.rect
          x="155"
          y="185"
          width="58"
          height="4"
          rx="2"
          fill="var(--ai-info)"
          initial={false}
          animate={{ opacity: active ? 1 : 0.6 }}
          transition={transition}
        />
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
