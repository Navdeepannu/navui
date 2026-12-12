"use client";

import type { ComponentProps } from "react";
import * as Sdk from "@ui-sdk/react/progress";
import { cn } from "cn";

export type { ProgressOptions } from "@ui-sdk/react/progress";

export function Progress({
  className,
  ...props
}: ComponentProps<typeof Sdk.Progress>) {
  return (
    <Sdk.Progress
      {...props}
      className={(state) =>
        cn(
          "grid w-full min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ProgressLabel({
  className,
  ...props
}: ComponentProps<typeof Sdk.ProgressLabel>) {
  return (
    <Sdk.ProgressLabel
      {...props}
      className={(state) =>
        cn(
          "min-w-0 text-[13px] leading-5 font-medium wrap-anywhere",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ProgressValue({
  className,
  children,
  ...props
}: ComponentProps<typeof Sdk.ProgressValue>) {
  return (
    <Sdk.ProgressValue
      {...props}
      className={(state) =>
        cn(
          "text-end text-[13px] leading-5 wrap-anywhere text-muted-foreground tabular-nums",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {children ??
        ((state) => (state.value === null ? "Working…" : state.text))}
    </Sdk.ProgressValue>
  );
}

export function ProgressTrack({
  className,
  ...props
}: ComponentProps<typeof Sdk.ProgressTrack>) {
  return (
    <Sdk.ProgressTrack
      {...props}
      className={(state) =>
        cn(
          "relative col-span-2 h-1.5 w-full overflow-hidden rounded-full bg-muted",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ProgressIndicator({
  className,
  ...props
}: ComponentProps<typeof Sdk.ProgressIndicator>) {
  return (
    <Sdk.ProgressIndicator
      {...props}
      className={(state) =>
        cn(
          "h-full rounded-full bg-primary data-indeterminate:mx-auto data-indeterminate:w-1/3 motion-safe:transition-[width] motion-safe:duration-180 motion-safe:data-indeterminate:animate-pulse",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
