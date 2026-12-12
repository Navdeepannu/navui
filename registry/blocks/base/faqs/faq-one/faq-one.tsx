import Link from "next/link";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import { faqItems } from "./faq-one-questions";

export default function FAQsOne() {
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto max-w-5xl px-6">
        <div className="grid gap-8 lg:grid-cols-5 lg:gap-12">
          <div className="lg:col-span-2">
            <h2 className="text-4xl font-semibold text-foreground">FAQs</h2>
            <p className="mt-4 text-lg text-balance text-muted-foreground">
              Everything you need to know
            </p>
            <p className="mt-6 hidden text-muted-foreground lg:block">
              Still have questions? Reach out to our{" "}
              <Link
                href="#"
                className="font-medium text-blue-500 hover:underline"
              >
                support team
              </Link>
            </p>
          </div>

          <div className="min-w-0 lg:col-span-3">
            <Accordion>
              {faqItems.map((item) => (
                <AccordionItem
                  key={item.id}
                  value={item.id}
                  className="border-b border-dashed last:border-0"
                >
                  <AccordionTrigger className="cursor-pointer text-base hover:no-underline">
                    {item.question}
                  </AccordionTrigger>

                  <AccordionContent>
                    <p className="text-sm font-normal text-pretty text-muted-foreground">
                      {item.answer}
                    </p>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <p className="mt-6 text-muted-foreground lg:hidden">
            Still have questions? Reach out to our{" "}
            <Link
              href="#"
              className="font-medium text-blue-500 hover:underline"
            >
              support team
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
