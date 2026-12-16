# Field

Connect form controls to labels, supporting text, and validation feedback.

Documentation: https://navui.dev/components/field

Registry: https://navui.dev/r/field.json

Preview: https://navui.dev/preview/components/field

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/field

```

## Usage

import { Field, FieldDescription, FieldLabel } from "@/components/navui/field";
import { Input } from "@/components/navui/input";

export function ReportEmail() {
  return (
    <Field name="email">
      <FieldLabel>Report email</FieldLabel>
      <Input type="email" autoComplete="email" />
      <FieldDescription>Weekly activity reports go to this address.</FieldDescription>
    </Field>
  );
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

Use one control per Field so the label, description, and errors describe the same input.

Group related controls with FieldSet and a FieldLegend that names the group.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
