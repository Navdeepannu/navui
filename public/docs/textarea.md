# Textarea

A native multiline control for messages, notes, and descriptions.

Documentation: https://navui.dev/components/textarea

Registry: https://navui.dev/r/textarea.json

Preview: https://navui.dev/preview/components/textarea

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/textarea

```

## Usage

import { Textarea } from "@/components/navui/textarea";

export default function Example() {
  return (
    <Textarea
      aria-label="Message"
      placeholder="Write a message…"
      className="w-full max-w-sm"
    />
  );
}


## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

Name the textarea with FieldLabel or aria-label. Install NavUI Field and Button for the composed examples.

Native rows, maxLength, required, autoResize, render, and change cancellation use the inherited SDK API.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
