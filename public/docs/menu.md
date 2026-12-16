# Menu

Action menus with grouped commands, selectable settings and nested navigation.

Documentation: https://navui.dev/components/menu

Registry: https://navui.dev/r/menu.json

Preview: https://navui.dev/preview/components/menu

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/menu

```

## Usage

"use client";
import { Button } from "@/components/navui/button";
import { Menu, MenuTrigger, MenuContent, MenuGroup, MenuItem } from "@/components/navui/menu";

export function Actions() {
  return <Menu onAction={value => console.log(value)}>
    <MenuTrigger render={<Button variant="outline" />}>Actions</MenuTrigger>
    <MenuContent><MenuGroup><MenuItem value="rename">Rename</MenuItem><MenuItem value="duplicate">Duplicate</MenuItem></MenuGroup></MenuContent>
  </Menu>;
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

Use MenuItem for actions, MenuCheckboxItem for independent settings, and MenuRadioGroup for one choice. Disabled items remain focusable for discovery but cannot run. SDK owns keyboard movement, typeahead, selection and focus return.

Compose triggers with NavUI Button through render. Icons in the examples use Lucide.

Return a Promise from onAction or onSelect for SDK pending/error behavior. Keep destructive confirmation in the consuming application.

Use the styled parts for NavUI appearance. A data-only SDK menu renders bare parts. Presence transitions and item highlighting respect reduced motion.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
