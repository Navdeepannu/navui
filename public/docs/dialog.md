# Dialog

A focused modal for reviewing details, editing information, and confirming actions.

Documentation: https://navui.dev/components/dialog

Registry: https://navui.dev/r/dialog.json

Preview: https://navui.dev/preview/components/dialog

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/dialog

```

## Usage

import { Button } from "@/components/navui/button";
import {
  Dialog, DialogBackdrop, DialogClose, DialogContent, DialogDescription,
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/navui/dialog";

export function ProjectDetails() {
  return (
    <Dialog>
      <DialogTrigger render={<Button />}>View project</DialogTrigger>
      <DialogBackdrop />
      <DialogContent className="grid gap-4">
        <DialogHeader>
          <DialogTitle>Launch dashboard</DialogTitle>
          <DialogDescription>The project is ready for release review.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Done</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

## API

- DialogHeader / DialogFooter (Native div props; default —): Lay out the title and description together, and group footer actions with consistent spacing.

Give the dialog a clear title and include a visible close action. Icon-only close buttons need an accessible name.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
