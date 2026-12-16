# Rail Nav

A compact motion rail that preserves its line-to-link reveal while supporting anchors, application routes, custom observer targets, and controlled state.

Documentation: https://navui.dev/components/rail-nav

Registry: https://navui.dev/r/rail-nav.json

Preview: https://navui.dev/preview/components/rail-nav

Implementation: independent; collection: custom; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/rail-nav

```

## Usage

import { RailNav } from '@/components/navui/rail-nav'

const items = [
  { label: 'Introduction', href: '#introduction' },
  { label: 'Installation', href: '#installation' },
  { label: 'Usage', href: '#usage' },
]

export function Example() {
  return (
    <RailNav
      items={items}
      label="On this page"
      className="fixed top-28 right-8"
    />
  )
}

## Dependencies

@radix-ui/react-use-controllable-state, cn, motion

## API

- RailNav (React.ComponentProps<"aside"> & RailNavProps; default trackActive: true; defaultExpanded: false): Responsive rail with native aside props, the original reveal motion, and controlled active/expanded state.

- items (readonly RailNavItem[]; default -): Navigation entries with React labels, any link href, optional heading depth, tracking targets, classes, and click handlers.

- value / defaultValue / onValueChange (string / string / (value: string) => void; default First item href): Controlled or uncontrolled active navigation value for anchors and application routes.

- expanded / defaultExpanded / onExpandedChange (boolean / boolean / (expanded: boolean) => void; default false): Controlled or uncontrolled expansion without changing the original hover and focus animation.

- trackActive / observerOptions (boolean / IntersectionObserverInit; default true / tuned viewport margins): Optional section tracking with configurable IntersectionObserver behavior and per-item selectors.

- preventNavigation (boolean; default false): Keeps selection local for embedded previews while preserving controlled active state.

- touchToggle (boolean; default false): Adds a compact explicit disclosure control for touch-first layouts.

Hover or keyboard focus expands the rail. Native anchors, controlled selection, optional scroll tracking, and reduced motion are preserved. Items without depth keep the original indicator lengths. Responsive visibility is left to the consumer.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
