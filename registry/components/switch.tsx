"use client";

import { Switch as SdkSwitch, SwitchThumb } from "@ui-sdk/react/switch";
import type { ComponentProps } from "react";
import { cn } from "cn";
export type SwitchProps = ComponentProps<typeof SdkSwitch>;
export function Switch({ className, children, ...props }: SwitchProps) {
  return (
    <SdkSwitch
      {...props}
      className={(state) =>
        cn(
          "relative inline-flex h-5 w-8.5 shrink-0 items-center rounded-full border border-input bg-muted outline-none",
          "before:absolute before:top-1/2 before:left-1/2 before:h-7 before:w-full before:-translate-1/2 pointer-coarse:before:size-11",
          "data-checked:not-data-invalid:not-aria-invalid:border-primary data-checked:bg-primary data-unchecked:not-data-disabled:not-data-readonly:hover:bg-accent data-checked:not-data-disabled:not-data-readonly:hover:bg-primary/90",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-disabled:cursor-not-allowed data-disabled:opacity-50 data-invalid:border-destructive aria-invalid:border-destructive data-invalid:focus-visible:ring-destructive aria-invalid:focus-visible:ring-destructive data-readonly:data-unchecked:bg-muted motion-safe:transition-colors motion-safe:duration-150",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {children ?? (
        <SwitchThumb className="pointer-events-none ms-0.5 block size-3.5 rounded-full bg-muted-foreground data-checked:translate-x-3.5 data-checked:bg-primary-foreground rtl:data-checked:-translate-x-3.5 motion-safe:transition-[translate,background-color] motion-safe:duration-150 motion-safe:ease-out" />
      )}
    </SdkSwitch>
  );
}

export { SwitchThumb } from "@ui-sdk/react/switch";
