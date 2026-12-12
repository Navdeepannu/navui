"use client";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/components/accordion";

const steps = [
  {
    value: "scope",
    title: "Define the project",
    detail: "Write a short description of the outcome and choose an owner.",
  },
  {
    value: "access",
    title: "Review access",
    detail:
      "Invite the people doing the work and review their permission levels.",
  },
  {
    value: "handoff",
    title: "Prepare the handoff",
    detail:
      "Attach the relevant files and leave a clear next action for the team.",
  },
];

export default function GuidedSetup() {
  return (
    <Accordion defaultValue={["scope"]} className="w-full max-w-lg">
      {steps.map((step, index) => (
        <AccordionItem key={step.value} value={step.value}>
          <AccordionHeader render={<h4 />}>
            <AccordionTrigger>
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground">
                  {index + 1}
                </span>
                {step.title}
              </span>
            </AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>
            <div className="in-[[data-ending-style]]:opacity-0 in-[[data-starting-style]]:opacity-0 motion-safe:transition-[opacity,translate] motion-safe:duration-180 motion-safe:in-[[data-ending-style]]:translate-y-1 motion-safe:in-[[data-starting-style]]:translate-y-1">
              {step.detail}
            </div>
          </AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
