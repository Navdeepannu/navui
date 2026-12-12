"use client";

import { useState } from "react";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/components/accordion";
import { Button } from "@/registry/components/button";

export default function ControlledTopics() {
  const [value, setValue] = useState<string[]>(["overview"]);
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <Accordion value={value} onValueChange={setValue} collapsible={false}>
        <AccordionItem value="overview">
          <AccordionHeader render={<h4 />}>
            <AccordionTrigger>Project overview</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            Start with the project purpose, owner and current status.
          </AccordionPanel>
        </AccordionItem>
        <AccordionItem value="handoff">
          <AccordionHeader render={<h4 />}>
            <AccordionTrigger>Handoff notes</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            Include the next action, relevant files and open questions.
          </AccordionPanel>
        </AccordionItem>
      </Accordion>
      <Button variant="outline" onClick={() => setValue(["overview"])}>
        Return to overview
      </Button>
      <div className="border-t border-border">
        <Accordion disabled>
          <AccordionItem value="restricted">
            <AccordionHeader render={<h4 />}>
              <AccordionTrigger>
                Organization policies · managed by your admin
              </AccordionTrigger>
            </AccordionHeader>
            <AccordionPanel>
              Only an administrator can change these policies.
            </AccordionPanel>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
}
