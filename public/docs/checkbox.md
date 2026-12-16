# Checkbox

A styled checkbox with checked, mixed, required and native form states.

Documentation: https://navui.dev/components/checkbox

Registry: https://navui.dev/r/checkbox.json

Preview: https://navui.dev/preview/components/checkbox

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/checkbox

```

## Usage

import { Checkbox } from "@/components/navui/checkbox";
import { Field, FieldLabel } from "@/components/navui/field";

export function DeploymentNotifications() {
  return (
    <Field name="deployments" className="min-h-8 flex-row items-center gap-3 pointer-coarse:min-h-11">
      <Checkbox value="enabled" />
      <FieldLabel>Deployment notifications</FieldLabel>
    </Field>
  );
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn, lucide-react

Use a visible label and place supporting text in FieldDescription.

Use UI SDK’s parent checkbox to expose mixed state and select the group with one action.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
