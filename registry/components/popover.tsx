"use client";

import * as Sdk from "@ui-sdk/react/popover";
import type { ComponentProps } from "react";
import { cn } from "cn";

export {
  Popover,
  PopoverTrigger,
  PopoverClose,
  PopoverShortcut,
  createPopoverController,
} from "@ui-sdk/react/popover";
export type * from "@ui-sdk/react/popover";

export function PopoverContent<Payload = unknown>({
  className,
  sideOffset = 6,
  align = "start",
  ...props
}: ComponentProps<typeof Sdk.PopoverContent<Payload>>) {
  return (
    <Sdk.PopoverContent<Payload>
      sideOffset={sideOffset}
      align={align}
      {...props}
      className={(state) =>
        cn(
          "flex w-80 max-w-[calc(100vw-2rem)] max-h-(--available-height) min-w-0 origin-(--transform-origin) flex-col gap-4 overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover p-4 text-[13px] leading-5 text-popover-foreground shadow-md outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-150 motion-safe:data-starting-style:scale-[0.98] motion-safe:data-ending-style:scale-[0.98]",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function PopoverTitle({
  className,
  ...props
}: ComponentProps<typeof Sdk.PopoverTitle>) {
  return (
    <Sdk.PopoverTitle
      {...props}
      className={(state) =>
        cn(
          "text-sm leading-5 font-medium",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function PopoverDescription({
  className,
  ...props
}: ComponentProps<typeof Sdk.PopoverDescription>) {
  return (
    <Sdk.PopoverDescription
      {...props}
      className={(state) =>
        cn(
          "text-[13px] leading-5 text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
