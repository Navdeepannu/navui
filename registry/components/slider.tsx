"use client";

import type { ComponentProps } from "react";
import * as Sdk from "@ui-sdk/react/slider";
import { cn } from "cn";

export { Slider, createSliderController } from "@ui-sdk/react/slider";
export type {
  SliderOptions,
  SliderController,
  SliderValueChangeDetails,
  SliderValueCommitDetails,
} from "@ui-sdk/react/slider";

export function SliderControl({
  className,
  ...props
}: ComponentProps<typeof Sdk.SliderControl>) {
  return (
    <Sdk.SliderControl
      {...props}
      className={(state) =>
        cn(
          "flex h-8 w-full items-center justify-center px-3.5 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-40 data-[orientation=vertical]:w-8 data-[orientation=vertical]:px-0 data-[orientation=vertical]:py-3.5 pointer-coarse:h-11 pointer-coarse:px-5.5 pointer-coarse:data-[orientation=vertical]:h-full pointer-coarse:data-[orientation=vertical]:w-11 pointer-coarse:data-[orientation=vertical]:px-0 pointer-coarse:data-[orientation=vertical]:py-5.5 data-disabled:cursor-not-allowed data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function SliderTrack({
  className,
  ...props
}: ComponentProps<typeof Sdk.SliderTrack>) {
  return (
    <Sdk.SliderTrack
      {...props}
      className={(state) =>
        cn(
          "relative h-1 w-full rounded-full bg-input data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function SliderIndicator({
  className,
  ...props
}: ComponentProps<typeof Sdk.SliderIndicator>) {
  return (
    <Sdk.SliderIndicator
      {...props}
      className={(state) =>
        cn(
          "h-full rounded-full bg-primary data-[orientation=vertical]:w-full",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function SliderThumb({
  className,
  ...props
}: ComponentProps<typeof Sdk.SliderThumb>) {
  return (
    <Sdk.SliderThumb
      {...props}
      className={(state) =>
        cn(
          "size-4 rounded-full border border-input bg-background outline-none has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background motion-safe:transition-[background-color,border-color,box-shadow] motion-safe:duration-150 data-disabled:cursor-not-allowed",
          state.readOnly
            ? "cursor-default bg-muted"
            : "cursor-grab data-dragging:cursor-grabbing",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function SliderValue({
  className,
  ...props
}: ComponentProps<typeof Sdk.SliderValue>) {
  return (
    <Sdk.SliderValue
      {...props}
      className={(state) =>
        cn(
          "text-[13px] leading-5 wrap-anywhere text-muted-foreground tabular-nums",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
