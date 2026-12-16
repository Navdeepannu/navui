# Popover

A compact floating surface for focused settings and contextual editing.

Documentation: https://navui.dev/components/popover

Registry: https://navui.dev/r/popover.json

Preview: https://navui.dev/preview/components/popover

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/popover

```

## Usage

import { Button } from "@/components/navui/button";
import { Popover, PopoverTrigger, PopoverContent, PopoverTitle, PopoverDescription } from "@/components/navui/popover";

export function Preferences() {
  return <Popover>
    <PopoverTrigger render={<Button variant="outline" />}>Preferences</PopoverTrigger>
    <PopoverContent><PopoverTitle>Preferences</PopoverTitle><PopoverDescription>Choose how your workspace looks.</PopoverDescription></PopoverContent>
  </Popover>;
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

Name interactive content with PopoverTitle and keep its description concise. SDK owns focus entry, Escape, positioning and focus return.

Compose triggers and close controls with Button using render. All examples use NavUI Button; preferences also use Field and Switch.

Content defaults to a 6px gap and start alignment. Its origin-aware transition follows SDK presence and is disabled under reduced motion.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
