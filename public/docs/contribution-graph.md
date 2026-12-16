# Contribution Graph

A clean, accessible contribution calendar with built-in data normalization, keyboard navigation, day tooltips, and responsive latest-day visibility.

Documentation: https://navui.dev/components/contribution-graph

Registry: https://navui.dev/r/contribution-graph.json

Preview: https://navui.dev/preview/components/contribution-graph

Implementation: independent; collection: custom; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/contribution-graph

```

## Usage

import { ContributionGraph } from '@/components/navui/contribution-graph'

export function Example() {
  return (
    <ContributionGraph
      aria-label="Project activity"
      data={{ days: [{ date: '2026-11-01', count: 3 }, { date: '2026-11-03', count: 7 }] }}
    />
  )
}

## Dependencies

cn

## API

- data (ContributionGraphData; default -): Daily { date, count } values. Intensity, total, and date range are calculated when omitted.

- emptyMessage (string; default Contextual fallback message): Message rendered when the daily data array is empty.

- title / description (string / string; default Contribution activity / -): Visible heading with optional supporting context.

- showHeader (boolean; default true): Hides the visible heading and total for compact embeds while preserving an accessible summary.

- className / figure props (string / ComponentPropsWithoutRef<"figure">; default -): Classes and native figure attributes, including aria-label, forwarded to the root.

Pass { date, count }; missing days and intensity are filled automatically.

Use arrow keys, Home, and End to review individual days. Counts are named in text as well as shown by intensity. Empty data renders a fallback.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
