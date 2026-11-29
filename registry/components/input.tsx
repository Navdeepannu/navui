"use client";

import { Input as SdkInput } from "@ui-sdk/react/input";
import type { ComponentProps } from "react";
import { cn } from "cn";

const controlSizes = {
  xs: "h-6 px-2",
  sm: "h-7 px-2.5",
  default: "h-8 px-3",
  lg: "h-10 px-4",
};

export type InputProps = ComponentProps<typeof SdkInput> & {
  controlSize?: keyof typeof controlSizes;
};

export function Input({
  controlSize = "default",
  className,
  ...props
}: InputProps) {
  return (
    <SdkInput
      data-slot="input"
      {...props}
      className={(state) =>
        cn(
          // Base
          "w-full min-w-0 rounded-md border border-input bg-background py-0 text-base leading-5 text-foreground outline-hidden",
          "placeholder:text-muted-foreground",
          "pointer-coarse:self-center sm:pointer-fine:text-[13px]",

          // Hover
          "enabled:not-data-readonly:not-data-invalid:not-aria-invalid:hover:border-ring",

          // Focus
          "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",

          // Read-only and disabled
          "data-readonly:bg-muted",
          "disabled:cursor-not-allowed disabled:border-input disabled:bg-muted disabled:text-muted-foreground",

          // Invalid
          "data-invalid:border-destructive aria-invalid:border-destructive",
          "data-invalid:focus-visible:border-destructive aria-invalid:focus-visible:border-destructive",
          "data-invalid:focus-visible:ring-destructive aria-invalid:focus-visible:ring-destructive",

          // Transition
          "motion-safe:transition-[color,border-color,box-shadow] motion-safe:duration-[100ms,100ms,150ms]",

          controlSizes[controlSize],
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
