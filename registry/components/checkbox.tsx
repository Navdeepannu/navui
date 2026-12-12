"use client";

import type { ComponentProps } from "react";
import {
  CheckboxIndicator,
  Checkbox as SdkCheckbox,
} from "@ui-sdk/react/checkbox";
import { cn } from "cn";
import { CheckIcon, MinusIcon } from "lucide-react";

export type { CheckedState } from "@ui-sdk/react/checkbox";
export type CheckboxProps = ComponentProps<typeof SdkCheckbox>;

export function Checkbox({ className, children, ...props }: CheckboxProps) {
  return (
    <SdkCheckbox
      data-slot="checkbox"
      {...props}
      className={(state) =>
        cn(
          // Base
          "relative inline-flex size-4 shrink-0 items-center justify-center rounded-[calc(var(--radius)*0.4)] border border-input bg-background text-primary-foreground outline-hidden",

          // Interaction target
          "before:absolute before:top-1/2 before:left-1/2 before:size-7 before:-translate-1/2 pointer-coarse:before:size-11",

          // Checked and indeterminate
          "not-data-unchecked:bg-primary not-data-unchecked:not-data-invalid:not-aria-invalid:border-primary",

          // Hover
          "data-unchecked:not-data-disabled:not-data-readonly:hover:bg-accent",
          "not-data-unchecked:not-data-disabled:not-data-readonly:hover:bg-primary/90",

          // Focus
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",

          // Disabled
          "data-readonly:data-unchecked:bg-muted data-disabled:cursor-not-allowed data-disabled:opacity-50",

          // Invalid
          "aria-invalid:border-destructive data-invalid:border-destructive",
          "aria-invalid:focus-visible:ring-destructive data-invalid:focus-visible:ring-destructive",

          // Transitions
          "motion-safe:transition-[background-color,border-color,color,box-shadow] motion-safe:duration-150",

          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {children ?? (
        <CheckboxIndicator
          keepMounted
          aria-hidden="true"
          className="group/indicator pointer-events-none grid place-items-center motion-safe:transition-[opacity,scale] motion-safe:duration-150 data-unchecked:scale-90 data-unchecked:opacity-0"
        >
          <CheckIcon
            strokeWidth={2.75}
            className="col-start-1 row-start-1 size-3 group-data-indeterminate/indicator:opacity-0 motion-safe:transition-opacity motion-safe:duration-100"
          />

          <MinusIcon
            strokeWidth={2.75}
            className="col-start-1 row-start-1 size-3 opacity-0 group-data-indeterminate/indicator:opacity-100 motion-safe:transition-opacity motion-safe:duration-100"
          />
        </CheckboxIndicator>
      )}
    </SdkCheckbox>
  );
}

export { CheckboxIndicator } from "@ui-sdk/react/checkbox";
