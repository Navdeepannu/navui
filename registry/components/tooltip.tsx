"use client";

import * as Sdk from "@ui-sdk/react/tooltip";
import type { ComponentProps } from "react";
import { cn } from "cn";

export {
  Tooltip,
  TooltipTrigger,
  createTooltipController,
} from "@ui-sdk/react/tooltip";
export type * from "@ui-sdk/react/tooltip";

export function TooltipContent<Payload = unknown>({
  className,
  sideOffset = 6,
  ...props
}: ComponentProps<typeof Sdk.TooltipContent<Payload>>) {
  return (
    <Sdk.TooltipContent<Payload>
      sideOffset={sideOffset}
      {...props}
      className={(state) =>
        cn(
          "flex max-w-[min(16rem,calc(100vw-2rem))] origin-(--transform-origin) items-center gap-2 rounded-md bg-foreground px-2.5 py-1.5 text-xs leading-5 text-background shadow-sm",
          "data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:transition-[opacity,translate] motion-safe:duration-120 data-instant:transition-none",
          "motion-safe:data-[side=top]:data-starting-style:translate-y-1 motion-safe:data-[side=top]:data-ending-style:translate-y-1 motion-safe:data-[side=bottom]:data-starting-style:-translate-y-1 motion-safe:data-[side=bottom]:data-ending-style:-translate-y-1 motion-safe:data-[side=left]:data-starting-style:translate-x-1 motion-safe:data-[side=left]:data-ending-style:translate-x-1 motion-safe:data-[side=right]:data-starting-style:-translate-x-1 motion-safe:data-[side=right]:data-ending-style:-translate-x-1",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function TooltipShortcut({
  className,
  ...props
}: ComponentProps<typeof Sdk.TooltipShortcut>) {
  return (
    <Sdk.TooltipShortcut
      {...props}
      className={(state) =>
        cn(
          "ms-auto shrink-0 font-mono text-[11px] opacity-75",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function TooltipArrow({
  className,
  ...props
}: ComponentProps<typeof Sdk.TooltipArrow>) {
  return (
    <Sdk.TooltipArrow
      {...props}
      className={(state) =>
        cn(
          "size-2 rotate-45 bg-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
