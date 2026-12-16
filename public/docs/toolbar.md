# Toolbar

A shared keyboard focus order for grouped actions, toggles, and fields.

Documentation: https://navui.dev/components/toolbar

Registry: https://navui.dev/r/toolbar.json

Preview: https://navui.dev/preview/components/toolbar

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/toolbar

```

## Usage

import { Toolbar, ToolbarButton } from "@/components/navui/toolbar";
export function Example() {
  return <Toolbar aria-label="Document"><ToolbarButton onClick={() => {}}>Save draft</ToolbarButton></Toolbar>;
}

## Dependencies

cn, @ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, @navui/button

UI SDK owns one tab stop, arrow navigation, orientation, disabled discovery, and cancellation. Render inputs and links through the appropriate toolbar parts.

Compose Tooltip with icon-only controls and keep accessible names explicit.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
