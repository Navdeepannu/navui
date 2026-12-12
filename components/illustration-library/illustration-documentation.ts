export const illustrationDocumentation = {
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
