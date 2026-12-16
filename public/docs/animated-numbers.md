# Animated Numbers

An accessible number counter that animates into view with locale-aware formatting, prefixes, suffixes, decimals, delays, and reduced-motion support.

Documentation: https://navui.dev/components/animated-numbers

Registry: https://navui.dev/r/animated-numbers.json

Preview: https://navui.dev/preview/components/animated-numbers

Implementation: independent; collection: custom; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/animated-numbers

```

## Usage

import { AnimatedNumber } from '@/components/navui/animated-numbers'

export function Example() {
  return (
    <div className="flex gap-8 text-4xl font-semibold">
      <AnimatedNumber value={38} suffix="%" />
      <AnimatedNumber value={3.2} suffix="×" decimalPlaces={1} />
      <AnimatedNumber value={125000} prefix="$" duration={1.4} />
    </div>
  )
}

## Dependencies

cn, motion

## API

- value (number; default -): The final numeric value displayed when the animation completes.

- from (number; default 0): The starting value used before the component enters the viewport.

- prefix / suffix (string / string; default "" / ""): Text rendered immediately before or after the formatted number.

- decimalPlaces (number; default 0): The fixed minimum and maximum number of fraction digits.

- duration / delay (number / number; default 1 / 0): Animation duration and start delay in seconds.

- locale (string; default "en-US"): Locale passed to Intl.NumberFormat for separators and decimal formatting.

- ...props (React.ComponentPropsWithoutRef<"span">; default -): Native span attributes and className. Children are omitted because the formatted value is managed by the component.

The final formatted value is exposed to screen readers; intermediate animation frames are decorative. Respects reduced motion.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
