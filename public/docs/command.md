# Command

Searchable actions with SDK filtering, highlight navigation, disabled states, and asynchronous action feedback.

Documentation: https://navui.dev/components/command

Registry: https://navui.dev/r/command.json

Preview: https://navui.dev/preview/components/command

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/command

```

## Usage

import { Command, CommandInput, CommandList, CommandGroup, CommandItem, CommandEmpty } from "@/components/navui/command";
export function Example() {
  return <Command onAction={(value) => console.log(value)}>
    <CommandInput aria-label="Find actions" />
    <CommandEmpty>No matching actions.</CommandEmpty>
    <CommandList><CommandGroup aria-label="Document actions"><CommandItem value="draft">Create draft</CommandItem></CommandGroup></CommandList>
  </Command>;
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

The input keeps focus while arrows move the active command; Enter activates it. SDK owns search, disabled skipping, pending actions, cancellation, and accessible state.

Compose with Dialog for a command palette. Give both dialog and input accessible names. Scope shortcuts to the consuming interface rather than registering page-wide shortcuts by default.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
