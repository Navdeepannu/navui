"use client";

import type { ComponentProps } from "react";
import { Button as SdkButton } from "@ui-sdk/react/button";
import { cn } from "cn";

const variants = {
  default:
    "border-primary bg-primary text-primary-foreground not-disabled:not-aria-disabled:not-data-disabled:hover:bg-primary/90",
  secondary:
    "border-transparent bg-secondary text-secondary-foreground not-disabled:not-aria-disabled:not-data-disabled:hover:bg-accent",
  outline:
    "border-border bg-background text-foreground not-disabled:not-aria-disabled:not-data-disabled:hover:bg-accent",
  ghost:
    "border-transparent bg-transparent text-foreground not-disabled:not-aria-disabled:not-data-disabled:hover:bg-accent",
  destructive:
    "border-transparent bg-destructive text-[color:var(--destructive-foreground,var(--background))] not-disabled:not-aria-disabled:not-data-disabled:hover:bg-[color-mix(in_oklab,var(--destructive),var(--foreground)_6%)]",
  link: "border-transparent bg-transparent text-primary underline-offset-4 not-disabled:not-aria-disabled:not-data-disabled:hover:underline",
};
const sizes = {
  xs: "[--touch-inset:10px] min-h-6 px-2 py-0",
  sm: "[--touch-inset:8px] min-h-7 px-2.5",
  default: "[--touch-inset:6px] min-h-8 px-3",
  lg: "[--touch-inset:2px] min-h-10 px-4",
  icon: "[--touch-inset:6px] size-8 p-0",
  "icon-xs":
    "[--touch-inset:10px] size-6 p-0 [&_svg:not([class*='size-'])]:size-3",
  "icon-sm": "[--touch-inset:8px] size-7 p-0",
  "icon-lg": "[--touch-inset:2px] size-10 p-0",
};

export type ButtonProps = ComponentProps<typeof SdkButton> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function Button({
  variant = "default",
  size = "default",
  className,
  ...props
}: ButtonProps) {
  return (
    <SdkButton
      {...props}
      className={(state) =>
        cn(
          "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border py-0.5 text-[13px] leading-5 font-medium outline-none",
          // Reserve the expanded hit area in flow so adjacent controls cannot overlap.
          "relative pointer-coarse:m-(--touch-inset) pointer-coarse:max-w-[calc(100%-var(--touch-inset)*2)] pointer-coarse:before:absolute pointer-coarse:before:-inset-(--touch-inset) pointer-coarse:before:rounded-[inherit]",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "motion-safe:transition-[background-color,border-color,color,opacity,box-shadow,translate] motion-safe:duration-[100ms,100ms,100ms,150ms,150ms,150ms] motion-safe:active:not-aria-disabled:not-disabled:not-aria-[haspopup]:translate-y-px",
          "disabled:cursor-not-allowed disabled:opacity-65 data-pending:cursor-wait data-pending:opacity-90 data-disabled:cursor-not-allowed data-disabled:opacity-65",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          variants[variant],
          sizes[size],
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
