# Button

A neutral UI SDK action with native form behavior, pending feedback, and composable rendering.

Documentation: https://navui.dev/components/button

Registry: https://navui.dev/r/button.json

Preview: https://navui.dev/preview/components/button

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/button

```

## Usage

import { Button } from '@/components/navui/button'

export function Example() {
  return <Button>Save changes</Button>
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

## API

- variant ("default" | "secondary" | "outline" | "ghost" | "destructive" | "link"; default "default"): Semantic appearance.

- size ("xs" | "sm" | "default" | "lg" | "icon" | "icon-xs" | "icon-sm" | "icon" | "icon-lg"; default "default"): Text buttons and square icon buttons use 24, 28, 32, or 40 pixels. The minimum target is 44 pixels on touch-first devices.

UI SDK owns press, native form, pending, disabled, and render behavior. Icon-only controls require an accessible name.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
