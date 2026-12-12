"use client";

import type { ComponentProps } from "react";
import { Textarea as SdkTextarea } from "@ui-sdk/react/textarea";
import { cn } from "cn";

export type TextareaProps = ComponentProps<typeof SdkTextarea>;
export { createInputController } from "@ui-sdk/react/textarea";

export function Textarea({ className, ...props }: TextareaProps) {
  return (
    <SdkTextarea
      {...props}
      className={(state) =>
        cn(
          "min-h-24 w-full min-w-0 resize-y rounded-md border border-input bg-background px-3 py-2 text-base leading-5 text-foreground outline-hidden placeholder:text-muted-foreground sm:pointer-fine:text-[13px]",
          "enabled:not-data-readonly:not-data-invalid:not-aria-invalid:hover:border-ring",
          "focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground data-readonly:bg-muted",
          "aria-invalid:border-destructive aria-invalid:focus-visible:border-destructive aria-invalid:focus-visible:ring-destructive data-invalid:border-destructive data-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive",
          "motion-safe:transition-[color,border-color,box-shadow] motion-safe:duration-[100ms,100ms,150ms]",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
