"use client";

import type { ComponentProps } from "react";
import * as Sdk from "@ui-sdk/react/accordion";
import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";

export {
  Accordion,
  AccordionHeader,
  createAccordionController,
} from "@ui-sdk/react/accordion";
export type {
  AccordionOptions,
  AccordionController,
  AccordionValueChangeReason,
} from "@ui-sdk/react/accordion";

type AccordionItemProps<T extends string> = Omit<
  ComponentProps<typeof Sdk.AccordionItem<string>>,
  "value"
> & { value?: T };

export function AccordionItem<T extends string = string>({
  className,
  ...props
}: AccordionItemProps<T>) {
  return (
    <Sdk.AccordionItem
      {...props}
      className={(state) =>
        cn(
          "min-w-0 border-b border-border last:border-b-0",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof Sdk.AccordionTrigger>) {
  return (
    <Sdk.AccordionTrigger
      {...props}
      className={(state) =>
        cn(
          "group/accordion-trigger flex min-h-10 w-full items-center justify-between gap-3 rounded-md py-3 text-start text-[13px] leading-5 font-medium wrap-anywhere outline-none pointer-coarse:min-h-11",
          "not-data-disabled:hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:transition-[color,box-shadow] motion-safe:duration-150 data-disabled:cursor-not-allowed data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {(state) => (
        <>
          {typeof children === "function" ? children(state) : children}
          <ChevronDownIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground group-data-open/accordion-trigger:rotate-180 motion-safe:transition-transform motion-safe:duration-180"
          />
        </>
      )}
    </Sdk.AccordionTrigger>
  );
}

export function AccordionPanel({
  className,
  children,
  ...props
}: ComponentProps<typeof Sdk.AccordionPanel>) {
  return (
    <Sdk.AccordionPanel
      {...props}
      className={(state) =>
        cn(
          "h-(--accordion-panel-height) overflow-hidden text-[13px] leading-5 text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-ending-style:h-0 data-starting-style:h-0 motion-safe:transition-[height] motion-safe:duration-180 motion-safe:ease-out",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {(state) => (
        <div className="min-w-0 px-1 pt-1 pb-4 wrap-anywhere">
          {typeof children === "function" ? children(state) : children}
        </div>
      )}
    </Sdk.AccordionPanel>
  );
}
