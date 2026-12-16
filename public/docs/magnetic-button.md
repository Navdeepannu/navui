# Magnetic Button

A shadcn-compatible button that subtly follows the cursor using spring-based motion.

Documentation: https://navui.dev/components/magnetic-button

Registry: https://navui.dev/r/magnetic-button.json

Preview: https://navui.dev/preview/components/magnetic-button

Implementation: ui-sdk; collection: custom; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/magnetic-button

```

## Usage

import { MagneticButton } from '@/components/navui/magnetic-button'

export function Example() {
  return <MagneticButton movement={8} variant="outline" render={<a href="/docs" />}>Documentation</MagneticButton>
}

## Dependencies

cn, motion, @ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, @navui/button

## API

- movement (number; default 6): How far (in px) the button drifts toward the cursor on hover.

- wrapperClassName (string; default -): Classes applied to the animated wrapper without changing button styles.

- springOptions (SpringOptions; default { stiffness: 180, damping: 10, mass: 0.5 }): Custom Motion spring configuration for cursor movement and settling.

- ...props (React.ComponentProps<typeof Button>; default -): The complete shadcn Button API, including variant, size, render, refs, event handlers, disabled, and native button props.

Pointer enhancement over canonical NavUI Button. Disabled and reduced-motion states return the wrapper to its origin.

Breaking change: use render instead of asChild. Button callbacks, refs, form props, pending, and disabled semantics use the installed SDK.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
