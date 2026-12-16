"use client";

import { useId, useState, type CSSProperties } from "react";
import { Braces, Check, FileText } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

export type AIDocumentProcessingProps = { className?: string; label?: string };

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

const fields = [
  ["invoice_id", '"INV-024"'],
  ["total", "248.00"],
  ["due_date", '"Dec 20"'],
];

export function AIDocumentProcessing({
  className,
  label = "Extract document structure",
}: AIDocumentProcessingProps) {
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
        Illustrative invoice extraction: invoice-024.pdf yields invoice ID
        INV-024, a total of $248.00, and a due date of Dec 20. The example
        demonstrates structured extraction, not a measured success rate. Press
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
        <rect
          x="11"
          y="20"
          width="122"
          height="176"
          rx="7"
          fill="var(--ai-panel)"
          stroke="var(--border)"
        />
        <FileText
          x="22"
          y="32"
          width="12"
          height="12"
          color="var(--ai-processing)"
        />
        <text x="40" y="42" fontSize="9.5" fontWeight="500">
          invoice-024.pdf
        </text>
        <path d="M22 52H122" stroke="var(--border)" fill="none" />
        <text x="22" y="73" fontSize="9" className="ai-muted">
          INVOICE
        </text>
        <text x="22" y="92" fontSize="12" fontWeight="600">
          INV-024
        </text>
        <text x="22" y="115" fontSize="9" className="ai-muted">
          Amount due
        </text>
        <text x="22" y="136" fontSize="17" fontWeight="600">
          $248.00
        </text>
        <text x="22" y="160" fontSize="9" className="ai-muted">
          Due Dec 20
        </text>
        <text x="22" y="182" fontSize="8.5" className="ai-muted">
          1 page · PDF
        </text>
        <motion.g
          initial={false}
          animate={{
            transform: `translateY(${active && !reduced ? 184 : 54}px)`,
          }}
          transition={transition}
        >
          <rect
            x="18"
            y="0"
            width="108"
            height="8"
            rx="2"
            fill="var(--ai-processing-soft)"
            opacity=".35"
          />
          <path
            d="M18 8H126"
            stroke="var(--ai-processing)"
            strokeOpacity=".6"
            fill="none"
          />
        </motion.g>
        <path
          d="M134 107H161"
          stroke="var(--border)"
          strokeDasharray="2 3"
          fill="none"
        />
        <rect
          x="161"
          y="38"
          width="148"
          height="149"
          rx="8"
          fill="var(--ai-panel)"
          stroke="var(--border)"
        />
        <Braces
          x="172"
          y="49"
          width="12"
          height="12"
          color="var(--ai-intelligence)"
        />
        <text x="191" y="59" fontSize="10" fontWeight="500">
          Structured output
        </text>
        {fields.map(([key, value], i) => (
          <motion.g
            key={key}
            initial={false}
            animate={{ opacity: active ? 1 : 0.75 }}
            transition={{ ...transition, delay: immediate ? 0 : i * 0.09 }}
          >
            <text x="172" y={83 + i * 30} fontSize="8.5" className="ai-muted">
              {key}
            </text>
            <text
              x="172"
              y={96 + i * 30}
              fontSize="10.5"
              fontFamily="ui-monospace,monospace"
            >
              {value}
            </text>
            <Check
              x="287"
              y={86 + i * 30}
              width="10"
              height="10"
              color="var(--ai-success)"
            />
          </motion.g>
        ))}
        <text
          x="172"
          y="175"
          fontSize="8.5"
          className={active ? "ai-success" : "ai-processing"}
        >
          {active ? "3 fields validated" : "Extraction preview"}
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
