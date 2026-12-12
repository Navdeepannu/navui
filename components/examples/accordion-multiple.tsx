"use client";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/components/accordion";

export default function GroupedSettings() {
  return (
    <Accordion
      multiple
      defaultValue={["visibility", "notifications"]}
      className="w-full max-w-lg"
    >
      <AccordionItem value="visibility">
        <AccordionHeader render={<h4 />}>
          <AccordionTrigger>Project visibility</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          Keep internal work private and review access before sharing a project.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="notifications">
        <AccordionHeader render={<h4 />}>
          <AccordionTrigger>Notification preferences</AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          Group routine updates into a daily summary and keep direct mentions
          enabled.
        </AccordionPanel>
      </AccordionItem>
      <AccordionItem value="billing" disabled>
        <AccordionHeader render={<h4 />}>
          <AccordionTrigger>
            Billing settings · owner access required
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionPanel>
          Billing is managed by the workspace owner.
        </AccordionPanel>
      </AccordionItem>
    </Accordion>
  );
}
