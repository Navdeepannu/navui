"use client";

import * as Sdk from "@ui-sdk/react/radio";
import type { ComponentProps } from "react";
import { cn } from "cn";

export { createRadioGroupController } from "@ui-sdk/react/radio";
export type {
  RadioGroupOptions,
  RadioGroupState,
  RadioState,
} from "@ui-sdk/react/radio";
export type RadioGroupProps<T extends string = string> = ComponentProps<
  typeof Sdk.RadioGroup<T>
>;
export type RadioProps = ComponentProps<typeof Sdk.Radio>;

export function RadioGroup<T extends string = string>({
  className,
  ...props
}: RadioGroupProps<T>) {
  return (
    <Sdk.RadioGroup<T>
      {...props}
      className={(state) =>
        cn(
          "group/radio-group grid min-w-0 gap-3",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function Radio({ className, children, ...props }: RadioProps) {
  return (
    <Sdk.Radio
      {...props}
      className={(state) =>
        cn(
          "relative inline-flex size-4 shrink-0 items-center justify-center rounded-full border border-ring/85 bg-background text-primary outline-hidden",
          "before:absolute before:top-1/2 before:left-1/2 before:size-7 before:-translate-1/2 pointer-coarse:before:size-11",
          "data-checked:border-primary data-unchecked:not-data-disabled:not-data-readonly:hover:bg-accent",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-readonly:bg-muted",
          "group-data-invalid/radio-group:border-destructive group-aria-invalid/radio-group:border-destructive group-data-invalid/radio-group:focus-visible:ring-destructive group-aria-invalid/radio-group:focus-visible:ring-destructive data-invalid:border-destructive aria-invalid:border-destructive data-invalid:focus-visible:ring-destructive aria-invalid:focus-visible:ring-destructive",
          "motion-safe:transition-[color,background-color,border-color,box-shadow] motion-safe:duration-150",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {children ?? <RadioIndicator keepMounted aria-hidden="true" />}
    </Sdk.Radio>
  );
}

export function RadioIndicator({
  className,
  ...props
}: ComponentProps<typeof Sdk.RadioIndicator>) {
  return (
    <Sdk.RadioIndicator
      {...props}
      className={(state) =>
        cn(
          "pointer-events-none size-2 rounded-full bg-current data-unchecked:scale-75 data-unchecked:opacity-0 data-starting-style:scale-75 data-starting-style:opacity-0 data-ending-style:scale-75 data-ending-style:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-150",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
