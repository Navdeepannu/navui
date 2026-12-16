# Input

A native input that pairs with Field and matches Button’s four control sizes.

Documentation: https://navui.dev/components/input

Registry: https://navui.dev/r/input.json

Preview: https://navui.dev/preview/components/input

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/input

```

## Usage

import { Input } from "@/components/navui/input";

export function WorkEmail() {
  return (
    <Input
      name="email"
      aria-label="Work email"
      type="email"
      autoComplete="email"
      placeholder="you@example.com"
    />
  );
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

## API

- controlSize ("xs" | "sm" | "default" | "lg" | "icon"; default "default"): Sets the input height to 24, 28, 32, or 40 pixels. Match Button and SelectTrigger’s size prop to align them. The native numeric size attribute remains available.

Give each input a visible label where possible. A placeholder is only a hint.

Use readOnly for values people may need to focus, copy, or submit. Use disabled to exclude a control from keyboard navigation and form submission.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
