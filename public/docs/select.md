# Select

Composable typed single and multiple selection with SDK keyboard and form behavior.

Documentation: https://navui.dev/components/select

Registry: https://navui.dev/r/select.json

Preview: https://navui.dev/preview/components/select

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/select

```

## Usage

"use client";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
} from "@/components/navui/select";
import {
  Field,
  FieldLabel,
} from "@/components/navui/field";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
const regions = ["Canada", "Europe", "United States"];
export default function Example() {
  return (
    <Field className="w-full max-w-sm p-6">
      <FieldLabel>Region</FieldLabel>
      <Select items={regions} defaultValue="Canada">
        <SelectTrigger>
          <SelectValue />
          <ChevronDownIcon aria-hidden="true" />
        </SelectTrigger>
        <SelectContent sideOffset={6}>
          <SelectGroup>
            {regions.map((value) => (
              <SelectItem key={value} value={value}>
                {value}
                <SelectItemIndicator>
                  <CheckIcon aria-hidden="true" />
                </SelectItemIndicator>
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  );
}


## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

## API

- size ("xs" | "sm" | "default" | "lg" | "icon"; default "default"): Set on SelectTrigger to match Button and Input at 24, 28, 32, or 40 pixels.

Use a visible associated label. Field wires labels, descriptions and visible errors without manual IDs.

Validation policy belongs to the consuming form. Reset is native; controlled controls reset their state in the consuming form.

Styles use neutral semantic tokens. Motion is CSS only and gated by prefers-reduced-motion.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
