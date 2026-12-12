import Link from "next/link";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { faqItems } from "./faq-two-questions";

export default function FAQsTwo() {
  return (
    <section className="relative overflow-hidden py-16 md:py-24">
      <div className="relative mx-auto max-w-5xl px-6">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-foreground">
            Frequently asked questions
          </h2>

          <p className="mt-4 text-lg text-balance text-muted-foreground">
            Everything you need to know before using this section in your
            project.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-border bg-background p-2 shadow-xs backdrop-blur">
          <Accordion className="space-y-2">
            {faqItems.map((item) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="group rounded-xl border-transparent px-4 transition-colors data-[state=open]:bg-muted"
              >
                <AccordionTrigger className="cursor-pointer gap-4 text-left hover:no-underline">
                  <span className="text-base font-medium text-foreground">
                    {item.question}
                  </span>
                </AccordionTrigger>

                <AccordionContent className="pb-4">
                  <p className="text-sm leading-6 text-pretty text-muted-foreground">
                    {item.answer}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <p className="mx-auto mt-8 max-w-xl text-center text-sm text-muted-foreground">
          Still have questions? Reach out to our{" "}
          <Link
            href="#"
            className="font-medium text-foreground underline underline-offset-2"
          >
            support team
          </Link>
          .
        </p>
      </div>
    </section>
  );
}
