# Toggle

Pressed-state actions with consistent geometry, grouped selection, and quiet tactile feedback.

Documentation: https://navui.dev/components/toggle

Registry: https://navui.dev/r/toggle.json

Preview: https://navui.dev/preview/components/toggle

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/toggle

```

## Usage

import { ToggleGroup, Toggle } from "@/components/navui/toggle";
export function Example() {
  return <ToggleGroup multiple aria-label="Text style"><Toggle value="bold">Bold</Toggle><Toggle value="italic">Italic</Toggle></ToggleGroup>;
}

## Dependencies

cn, @ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17

## API

- size ("xs" | "sm" | "default" | "lg" | "icon"; default "default"): Shared 24/28/32/40px visuals and a 32px icon control; coarse-pointer hit areas reserve surrounding space.

Arrow keys move focus; Enter or Space changes the pressed state. SDK owns selection and cancelable changes.

The default CSS press and state transitions respect reduced motion. Coarse-pointer targets reserve space for 44px hit areas while preserving the visible geometry.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
