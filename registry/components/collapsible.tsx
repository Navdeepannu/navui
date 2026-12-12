"use client";

import type { ComponentProps } from "react";
import * as Sdk from "@ui-sdk/react/collapsible";
import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";

export {
  Collapsible,
  createCollapsibleController,
} from "@ui-sdk/react/collapsible";
export type {
  CollapsibleOptions,
  CollapsibleController,
  CollapsibleOpenChangeReason,
} from "@ui-sdk/react/collapsible";

export function CollapsibleTrigger({
  className,
  children,
  ...props
}: ComponentProps<typeof Sdk.CollapsibleTrigger>) {
  return (
    <Sdk.CollapsibleTrigger
      {...props}
      className={(state) =>
        cn(
          "group/collapsible-trigger inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-md px-1 py-1 text-start text-[13px] leading-5 font-medium wrap-anywhere outline-none pointer-coarse:min-h-11",
          "not-data-disabled:hover:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-safe:transition-[color,box-shadow] motion-safe:duration-150 data-disabled:cursor-not-allowed data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {(state) => (
        <>
          <ChevronDownIcon
            aria-hidden="true"
            className="size-4 shrink-0 text-muted-foreground group-data-open/collapsible-trigger:rotate-180 motion-safe:transition-transform motion-safe:duration-180"
          />
          {typeof children === "function" ? children(state) : children}
        </>
      )}
    </Sdk.CollapsibleTrigger>
  );
}

export function CollapsiblePanel({
  className,
  children,
  ...props
}: ComponentProps<typeof Sdk.CollapsiblePanel>) {
  return (
    <Sdk.CollapsiblePanel
      {...props}
      className={(state) =>
        cn(
          "h-(--collapsible-panel-height) overflow-hidden text-[13px] leading-5 text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-ending-style:h-0 data-starting-style:h-0 motion-safe:transition-[height] motion-safe:duration-180 motion-safe:ease-out",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {(state) => (
        <div className="min-w-0 px-1 pt-3 pb-1 wrap-anywhere">
          {typeof children === "function" ? children(state) : children}
        </div>
      )}
    </Sdk.CollapsiblePanel>
  );
}
