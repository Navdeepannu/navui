# Radio Group

Visible single-choice options with keyboard navigation and native form participation.

Documentation: https://navui.dev/components/radio-group

Registry: https://navui.dev/r/radio-group.json

Preview: https://navui.dev/preview/components/radio-group

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/radio-group

```

## Usage

"use client";
import { Radio, RadioGroup } from "@/components/navui/radio-group";
import { FieldSet, FieldLegend } from "@/components/navui/field";
import { useId } from "react";

export default function Example() {
  const id = useId();
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend id={id}>Notification frequency</FieldLegend>
      <RadioGroup name="frequency" aria-labelledby={id} defaultValue="Daily">
        {["Instant", "Daily", "Weekly"].map((value) => (
          <label
            key={value}
            className="flex min-h-11 w-fit items-center gap-3 text-[13px]"
          >
            <Radio value={value} />
            {value}
          </label>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}


## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

Use FieldSet and FieldLegend to name related choices. Each radio needs its own accessible label. Install NavUI Field for these examples.

Arrow keys select enabled options. Read-only groups keep their value submitted; disabled groups submit nothing.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
