"use client";

import { useState } from "react";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
  createAccordionController,
} from "@/registry/components/accordion";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/components/collapsible";
import {
  createScrollAreaController,
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/registry/components/scroll-area";

type Section = "general" | "retention";

export default function DisclosureConsumer() {
  const [value, setValue] = useState<Section[]>(["general"]);
  const [controller] = useState(createAccordionController<Section>);
  const [scroll] = useState(createScrollAreaController);
  const [open, setOpen] = useState(true);
  return (
    <main>
      <h1>Independent disclosure and scrolling consumer</h1>
      <Accordion<Section>
        value={value}
        onValueChange={setValue}
        multiple
        controller={controller}
      >
        <AccordionItem<Section> value="general">
          <AccordionHeader>
            <AccordionTrigger>General project settings</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            Project identity and workspace defaults.
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem<Section>
          value="retention"
          onOpenChange={(next, details) => {
            if (!next) details.cancel();
          }}
        >
          <AccordionHeader>
            <AccordionTrigger>Retention settings</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            Review retention before archiving work.
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger render={<button title="Technical settings" />}>
          Build information
        </CollapsibleTrigger>
        <CollapsiblePanel keepMounted>
          Build command: pnpm build
        </CollapsiblePanel>
      </Collapsible>
      <ScrollArea controller={scroll} type="auto" className="h-48 w-64">
        <ScrollAreaViewport role="region" aria-label="Package activity">
          <ScrollAreaContent className="min-w-96">
            <ul>
              {Array.from({ length: 12 }, (_, i) => (
                <li key={i} className="py-3">
                  Project activity {i + 1}
                </li>
              ))}
            </ul>
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar>
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaCorner />
      </ScrollArea>
    </main>
  );
}
