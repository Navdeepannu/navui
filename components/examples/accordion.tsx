"use client";

import {
  Accordion,
  AccordionHeader,
  AccordionItem,
  AccordionPanel,
  AccordionTrigger,
} from "@/registry/components/accordion";

const questions = [
  {
    value: "name",
    title: "Can I change the project name?",
    answer:
      "Open project settings and update the name. Use a clear name that helps your team recognize the work.",
  },
  {
    value: "archive",
    title: "When should I archive a project?",
    answer:
      "Archive completed work when it no longer belongs in the active project list. Keep the project available for reference.",
  },
  {
    value: "sharing",
    title: "Where should I review access?",
    answer:
      "Review the members and permissions in project settings before sharing work outside your team.",
  },
];

export default function ProductQuestions() {
  return (
    <Accordion className="w-full max-w-lg" defaultValue={["name"]}>
      {questions.map((item) => (
        <AccordionItem key={item.value} value={item.value}>
          <AccordionHeader>
            <AccordionTrigger>{item.title}</AccordionTrigger>
          </AccordionHeader>
          <AccordionPanel>{item.answer}</AccordionPanel>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
