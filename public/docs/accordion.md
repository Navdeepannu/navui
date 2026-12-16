# Accordion

Expandable sections for product questions, setup guides and grouped settings.

Documentation: https://navui.dev/components/accordion

Registry: https://navui.dev/r/accordion.json

Preview: https://navui.dev/preview/components/accordion

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/accordion

```

## Usage

import { Accordion, AccordionItem, AccordionHeader, AccordionTrigger, AccordionPanel } from "@/components/navui/accordion";

export function Questions() {
  return <Accordion defaultValue={["project"]}>
    <AccordionItem value="project">
      <AccordionHeader><AccordionTrigger>What belongs in a project?</AccordionTrigger></AccordionHeader>
      <AccordionPanel>Keep related work and handoff notes together.</AccordionPanel>
    </AccordionItem>
  </Accordion>;
}

## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn, lucide-react

The SDK value is always an array, including single expansion. Use multiple for independent panels, and collapsible=false when one panel must remain open.

AccordionHeader renders h3; use render to choose a heading level appropriate to your document. Triggers support Tab, Enter and Space. The installed SDK deliberately does not implement Arrow/Home/End navigation for Accordion.

Root, item and trigger disabled states remain focusable for discovery. onValueChange and item onOpenChange supply details.cancel(); controlled state stays in the consuming application.

Panel height uses --accordion-panel-height with SDK starting/ending presence attributes. keepMounted preserves fields while closed; reduced motion removes transitions. The chevron is decorative.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
