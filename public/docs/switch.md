# Switch

A compact on/off setting with labelled, disabled and native form behavior.

Documentation: https://navui.dev/components/switch

Registry: https://navui.dev/r/switch.json

Preview: https://navui.dev/preview/components/switch

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/switch

```

## Usage

import { Switch } from "@/components/navui/switch";
import { Field, FieldLabel } from "@/components/navui/field";

export function EmailNotifications() {
  return (
    <Field name="notifications" className="min-h-8 flex-row items-center gap-3 pointer-coarse:min-h-11">
      <FieldLabel>Email notifications</FieldLabel>
      <Switch value="enabled" />
    </Field>
  );
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

Use a visible label that describes the setting in both states.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
