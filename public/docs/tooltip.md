# Tooltip

A concise hint for pointer and keyboard users, with subtle directional feedback.

Documentation: https://navui.dev/components/tooltip

Registry: https://navui.dev/r/tooltip.json

Preview: https://navui.dev/preview/components/tooltip

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/tooltip

```

## Usage

import { Button } from "@/components/navui/button";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/navui/tooltip";

export function Hint() {
  return <Tooltip>
    <TooltipTrigger render={<Button variant="outline" />}>Export</TooltipTrigger>
    <TooltipContent>Download the current view</TooltipContent>
  </Tooltip>;
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

Keep tooltip text brief and non-interactive. Use a Popover for links, forms or longer content.

Name icon-only triggers explicitly. For disabled-action explanations, compose a focusableWhenDisabled Button; native disabled buttons cannot receive keyboard focus.

Tooltip shortcuts are hints; the consuming application binds the action. The shortcut example does both.

Content fades and moves four pixels toward its positioned side; reduced motion removes the transition.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
