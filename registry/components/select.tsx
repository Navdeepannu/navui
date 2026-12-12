"use client";

import type { ComponentProps } from "react";
import * as Sdk from "@ui-sdk/react/select";
import { cn } from "cn";

export { Select } from "@ui-sdk/react/select";
export type {
  SelectProps,
  SelectOptions,
  ListData,
} from "@ui-sdk/react/select";

const triggerSizes = {
  xs: "min-h-6 px-2 py-0",
  sm: "min-h-7 px-2.5",
  default: "min-h-8 px-3",
  lg: "min-h-10 px-4",
};

export type SelectTriggerProps = ComponentProps<typeof Sdk.SelectTrigger> & {
  size?: keyof typeof triggerSizes;
};

export function SelectTrigger({
  size = "default",
  className,
  ...props
}: SelectTriggerProps) {
  return (
    <Sdk.SelectTrigger
      data-slot="select-trigger"
      {...props}
      className={(state) =>
        cn(
          // Base
          "flex w-full min-w-0 items-center justify-between gap-1.5 rounded-md border border-input bg-background py-0.5 text-[13px] leading-5 text-foreground outline-hidden",
          // Hover
          "enabled:not-data-disabled:not-data-readonly:not-data-invalid:not-aria-invalid:hover:border-ring",
          // Focus
          "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          // Open state
          "aria-expanded:not-data-invalid:not-aria-invalid:border-ring",
          // Disabled
          "data-readonly:bg-muted data-disabled:cursor-not-allowed data-disabled:border-input data-disabled:bg-muted data-disabled:text-muted-foreground",
          // Invalid
          "aria-invalid:border-destructive data-invalid:border-destructive",
          "aria-invalid:focus-visible:border-destructive data-invalid:focus-visible:border-destructive",
          "aria-invalid:focus-visible:ring-destructive data-invalid:focus-visible:ring-destructive",
          // Transitions
          "motion-safe:transition-[color,background-color,border-color,box-shadow] motion-safe:duration-[100ms,100ms,100ms,150ms]",
          // Icons
          "[&_svg]:size-4 [&_svg]:shrink-0",
          triggerSizes[size],
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function SelectValue({
  className,
  ...props
}: ComponentProps<typeof Sdk.SelectValue>) {
  return (
    <Sdk.SelectValue
      {...props}
      className={(state) =>
        cn(
          "min-w-0 truncate text-start data-placeholder:text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function SelectContent({
  className,
  ...props
}: ComponentProps<typeof Sdk.SelectContent>) {
  return (
    <Sdk.SelectContent
      {...props}
      className={(state) =>
        cn(
          "max-h-[min(var(--available-height),20rem)] max-w-[calc(100vw-2rem)] min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-150 motion-safe:data-ending-style:scale-[0.98] motion-safe:data-starting-style:scale-[0.98]",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function SelectGroup({
  className,
  ...props
}: ComponentProps<typeof Sdk.SelectGroup>) {
  return (
    <Sdk.SelectGroup
      {...props}
      className={(state) =>
        cn(
          "min-w-0",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function SelectGroupLabel({
  className,
  ...props
}: ComponentProps<typeof Sdk.SelectGroupLabel>) {
  return (
    <Sdk.SelectGroupLabel
      {...props}
      className={(state) =>
        cn(
          "px-3 py-1.5 text-[13px] leading-5 font-medium text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function SelectItemIndicator({
  className,
  ...props
}: ComponentProps<typeof Sdk.SelectItemIndicator>) {
  return (
    <Sdk.SelectItemIndicator
      {...props}
      className={(state) =>
        cn(
          "ms-auto flex size-4 shrink-0 items-center justify-center not-data-selected:opacity-0 motion-safe:transition-opacity motion-safe:duration-150 [&_svg]:size-4",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function SelectItem<T = string>({
  className,
  ...props
}: ComponentProps<typeof Sdk.SelectItem<T>>) {
  return (
    <Sdk.SelectItem<T>
      {...props}
      className={(state) =>
        cn(
          "flex min-h-8 min-w-0 cursor-default items-center gap-1.5 rounded-sm px-3 py-1.5 text-[13px] leading-5 wrap-anywhere outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground motion-safe:transition-colors motion-safe:duration-100 pointer-coarse:min-h-10 data-selected:font-normal data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
