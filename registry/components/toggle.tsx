"use client";

import type { ComponentProps } from "react";
import * as Sdk from "@ui-sdk/react/toggle";
import { cn } from "cn";

export type * from "@ui-sdk/react/toggle";
export {
  ToggleIcon,
  createToggleController,
  createToggleGroupController,
} from "@ui-sdk/react/toggle";

const sizes = {
  xs: "[--touch-inset:10px] min-h-6 px-2 py-0",
  sm: "[--touch-inset:8px] min-h-7 px-2.5",
  default: "[--touch-inset:6px] min-h-8 px-3",
  lg: "[--touch-inset:2px] min-h-10 px-4",
  icon: "[--touch-inset:6px] size-8 p-0",
};
export type ToggleProps = ComponentProps<typeof Sdk.Toggle> & {
  size?: keyof typeof sizes;
};

export function Toggle({ className, size = "default", ...props }: ToggleProps) {
  return (
    <Sdk.Toggle
      {...props}
      className={(state) =>
        cn(
          "relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-transparent py-0.5 text-[13px] leading-5 font-medium text-muted-foreground outline-none pointer-coarse:m-(--touch-inset) pointer-coarse:before:absolute pointer-coarse:before:-inset-(--touch-inset) pointer-coarse:before:rounded-[inherit]",
          "not-data-disabled:hover:bg-accent not-data-disabled:hover:text-accent-foreground data-pressed:border-input data-pressed:bg-background data-pressed:text-foreground data-pressed:shadow-xs",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-disabled:cursor-not-allowed data-disabled:opacity-50",
          "motion-safe:transition-[color,background-color,border-color,box-shadow,translate] motion-safe:duration-150 motion-safe:active:not-data-disabled:translate-y-px [&_svg]:size-4 [&_svg]:shrink-0",
          sizes[size],
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ToggleGroup<T extends string = string>({
  className,
  ...props
}: ComponentProps<typeof Sdk.ToggleGroup<T>>) {
  return (
    <Sdk.ToggleGroup<T>
      {...props}
      className={(state) =>
        cn(
          "flex max-w-full items-center gap-1 data-[orientation=vertical]:flex-col",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
