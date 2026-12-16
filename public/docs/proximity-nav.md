# Proximity Nav

A route-aware sidebar navigation whose guide lines stretch toward the pointer, with controlled active state and a navigation-free preview mode.

Documentation: https://navui.dev/components/proximity-nav

Registry: https://navui.dev/r/proximity-nav.json

Preview: https://navui.dev/preview/components/proximity-nav

Implementation: independent; collection: custom; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/proximity-nav

```

## Usage

import { ProximityNav } from '@/components/navui/proximity-nav'

const items = [
  { title: 'Introduction', href: '/docs/introduction' },
  { title: 'Installation', href: '/docs/installation' },
  { title: 'Components', href: '/docs/components' },
]

export function DocsSidebar() {
  return <ProximityNav items={items} label="Documentation" />
}

## Dependencies

cn, motion

## API

- items (readonly ProximityNavItem[]; default -): Navigation entries containing a title and destination href.

- activeHref (string; default defaultActiveHref / first item): Controlled active destination. When omitted, selection starts at defaultActiveHref or the first item.

- defaultActiveHref (string; default First item href): Initial active destination for the navigation-free, uncontrolled preview mode.

- preventNavigation (boolean; default false): Prevents route changes and prefetching so clicks can demonstrate active state in an embedded preview.

- onActiveHrefChange ((href: string) => void; default -): Called when an item is selected, for controlled state, analytics, or custom navigation behavior.

- label (string; default "Navigation"): Accessible label for the nav landmark.

- className (string; default -): Classes merged onto the navigation container.

Framework-independent native links. Pass activeHref from your router for route tracking. preventNavigation demonstrates local selection. Pointer and focus effects respect reduced motion.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
