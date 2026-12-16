export const illustrationDocumentation = {
  "ai-context-window": {
    example:
      'import { AIContextWindow } from "@/components/illustrations/ai-context-window";\n\nexport function Example() {\n  return <AIContextWindow className="w-full max-w-90" />;\n}',
    api: [
      [
        "className",
        "string",
        "—",
        "Compact 320 × 216 composition; responsive up to 360px by default. Set --illustration-surface when the surrounding surface differs from background.",
      ],
      [
        "label",
        "string",
        "Describes the illustrated action",
        "Accessible button name. Hover to explore or press to hold/release the state.",
      ],
    ],
  },
  "ai-semantic-search": {
    example:
      'import { AISemanticSearch } from "@/components/illustrations/ai-semantic-search";\n\nexport function Example() {\n  return <AISemanticSearch className="w-full max-w-90" />;\n}',
    api: [
      [
        "className",
        "string",
        "—",
        "Compact 320 × 216 composition; responsive up to 360px by default. Set --illustration-surface when the surrounding surface differs from background.",
      ],
      [
        "label",
        "string",
        "Describes the illustrated action",
        "Accessible button name. Hover to explore or press to hold/release the state.",
      ],
    ],
  },
  "ai-model-routing": {
    example:
      'import { AIModelRouting } from "@/components/illustrations/ai-model-routing";\n\nexport function Example() {\n  return <AIModelRouting className="w-full max-w-90" />;\n}',
    api: [
      [
        "className",
        "string",
        "—",
        "Compact 320 × 216 composition; responsive up to 360px by default. Set --illustration-surface when the surrounding surface differs from background.",
      ],
      [
        "label",
        "string",
        "Describes the illustrated action",
        "Accessible button name. Hover to explore or press to hold/release the state.",
      ],
    ],
  },
  "ai-document-processing": {
    example:
      'import { AIDocumentProcessing } from "@/components/illustrations/ai-document-processing";\n\nexport function Example() {\n  return <AIDocumentProcessing className="w-full max-w-90" />;\n}',
    api: [
      [
        "className",
        "string",
        "—",
        "Compact 320 × 216 composition; responsive up to 360px by default. Set --illustration-surface when the surrounding surface differs from background.",
      ],
      [
        "label",
        "string",
        "Describes the illustrated action",
        "Accessible button name. Hover to explore or press to hold/release the state.",
      ],
    ],
  },
  "ai-token-stream": {
    example:
      'import { AITokenStream } from "@/components/illustrations/ai-token-stream";\n\nexport function Example() {\n  return <AITokenStream className="w-full max-w-90" />;\n}',
    api: [
      [
        "className",
        "string",
        "—",
        "Compact 320 × 216 composition; responsive up to 360px by default. Set --illustration-surface when the surrounding surface differs from background.",
      ],
      [
        "label",
        "string",
        "Describes the illustrated action",
        "Accessible button name. Hover to explore or press to hold/release the state.",
      ],
    ],
  },
  "ai-agent-handoff": {
    example:
      'import { AIAgentHandoff } from "@/components/illustrations/ai-agent-handoff";\n\nexport function Example() {\n  return <AIAgentHandoff className="w-full max-w-90" />;\n}',
    api: [
      [
        "className",
        "string",
        "—",
        "Compact 320 × 216 composition; responsive up to 360px by default. Set --illustration-surface when the surrounding surface differs from background.",
      ],
      [
        "label",
        "string",
        "Describes the illustrated action",
        "Accessible button name. Hover to explore or press to hold/release the state.",
      ],
    ],
  },
  "growth-sparkline": {
    example:
      'import { GrowthSparkline } from "@/components/illustrations/growth-sparkline";\n\nexport function Example() {\n  return <GrowthSparkline values={[24, 40, 32, 58, 51, 72]} className="w-full max-w-xl" />;\n}',
    api: [
      [
        "values",
        "readonly number[]",
        "Illustrative samples",
        "Ordered measurements. Invalid entries are ignored; empty and constant series remain valid.",
      ],
      [
        "label",
        "string",
        "Trend description",
        "Accessible data description. An empty string marks a decorative chart.",
      ],
      [
        "accent / className",
        "string / string",
        "currentColor / —",
        "Line color and responsive sizing.",
      ],
      [
        "area / animate",
        "boolean / boolean",
        "true / false",
        "Optional subtle area fill and one-time line reveal. Motion springs move the hover inspection line; keyboard inspection is immediate.",
      ],
    ],
  },

  "layer-stack": {
    example:
      'import { LayerStack } from "@/components/illustrations/layer-stack";\n\nexport function Example() {\n  return <LayerStack intensity={0.5} className="max-w-sm" />;\n}',
    api: [
      [
        "intensity",
        "number",
        "0.5",
        "Separation strength, clamped from 0 to 1.",
      ],
      [
        "className / style",
        "string / CSSProperties",
        "—",
        "Size, semantic foreground and --illustration-surface (defaults to --background).",
      ],
      [
        "button props",
        'ComponentProps<"button">',
        "—",
        "Native accessible name, ref, disabled state and event handlers. Press with a pointer or keyboard to hold/release the open pose.",
      ],
    ],
  },
  "contour-stack": {
    example:
      'import { ContourStack } from "@/components/illustrations/contour-stack";\n\nexport function Example() {\n  return <ContourStack intensity={0.5} className="max-w-sm" />;\n}',
    api: [
      [
        "intensity",
        "number",
        "0.5",
        "Terrace separation strength, clamped from 0 to 1.",
      ],
      [
        "className / style",
        "string / CSSProperties",
        "—",
        "Size, semantic foreground and --illustration-surface (defaults to --background).",
      ],
      [
        "button props",
        'ComponentProps<"button">',
        "—",
        "Native accessible name, ref, disabled state and event handlers. Press with a pointer or keyboard to hold/release the open pose.",
      ],
    ],
  },
  "connection-knot": {
    example:
      'import { ConnectionKnot } from "@/components/illustrations/connection-knot";\n\nexport function Example() {\n  return <ConnectionKnot title="Connected workflows" strokeWidth={1.5} className="w-full max-w-md" />;\n}',
    api: [
      ["className", "string", "—", "Layout, semantic color and SVG styling."],
      [
        "title",
        "string",
        "—",
        "Accessible SVG title; decorative when unnamed.",
      ],
      [
        "strokeWidth",
        "number | string",
        "1.25",
        "Width of the sharp foreground strands.",
      ],
      [
        "SVG props",
        "SVGProps<SVGSVGElement>",
        "—",
        "Native width, height, color, style, ref and ARIA properties.",
      ],
    ],
  },
  "brand-connection": {
    example:
      'import { BrandConnection } from "@/components/illustrations/brand-connection";\n\nexport function Example() {\n  return <BrandConnection productName="Linear" customerName="OpenAI" height={280} className="w-full" />;\n}',
    api: [
      [
        "productLogo / customerLogo",
        "ReactNode",
        "Linear / OpenAI",
        "Custom logo elements. Required default SVGs install automatically.",
      ],
      [
        "productName / customerName",
        "string",
        "Linear / OpenAI",
        "Names used in the accessible description.",
      ],
      [
        "width / height",
        "number | string",
        "—",
        "Composition dimensions; numbers use CSS pixels.",
      ],
      [
        "className / logoClassName",
        "string",
        "—",
        "Composition and logo wrapper styling.",
      ],
      [
        "HTML props",
        'ComponentProps<"div">',
        "—",
        "Native style, ref and ARIA properties, including a custom aria-label.",
      ],
    ],
  },
} as const;
