import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'

import { faqItems } from './faq-section-three-questions'

export default function FAQsThree() {
  return (
    <section className="mx-auto max-w-md py-8 md:max-w-7xl">
      <div
        aria-hidden="true"
        className="hidden min-h-50 grid-cols-3 gap-0 border-x border-t border-dashed md:grid"
      >
        <div className="md:col-span-1"></div>
        <div className="col-span-1 border-b border-l border-dashed"></div>
        <div className="col-span-1 border-b border-l border-dashed"></div>
      </div>

      <div className="grid grid-cols-1 gap-0 md:grid-cols-3 md:gap-[1.5px]">
        <div className="col-span-1 border-x border-t border-dashed px-6 py-10 md:border-t-0 md:border-r-0 md:py-6">
          <span className="items-center gap-2 text-xs font-normal tracking-wide text-muted-foreground uppercase">
            FAQ
          </span>
          <h2 className="mt-8 max-w-sm text-4xl font-medium tracking-tight text-foreground md:text-5xl">
            Small questions. Clear answers.
          </h2>
        </div>

        <div className="col-span-2">
          <Accordion>
            {faqItems.map((item, index) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="border-x border-b border-dashed px-4 md:px-6 md:last:border-b-0"
              >
                <AccordionTrigger className="flex cursor-pointer items-center gap-4 py-4 text-base hover:no-underline">
                  <span className="font-mono text-xs tracking-wide text-muted-foreground">
                    Q{index + 1}
                  </span>
                  <span className="text-base font-medium text-foreground md:text-lg">
                    {item.question}
                  </span>
                </AccordionTrigger>

                <AccordionContent>
                  <p className="py-2 pl-8 text-sm font-normal text-balance text-muted-foreground">
                    {item.answer}
                  </p>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="hidden grid-cols-3 gap-0 border-x border-b border-dashed md:grid md:min-h-50"
      >
        <div className="md:col-span-1"></div>
        <div className="col-span-1 border-t border-l border-dashed"></div>
        <div className="col-span-1 border-t border-l border-dashed"></div>
      </div>
    </section>
  )
}
