"use client";

import {
  DialogBackdrop as SdkBackdrop,
  DialogContent as SdkContent,
  DialogTitle as SdkTitle,
  DialogDescription as SdkDescription,
} from "@ui-sdk/react/dialog";
import type { ComponentProps } from "react";
import { cn } from "cn";

export { Dialog, DialogTrigger, DialogClose } from "@ui-sdk/react/dialog";

export function DialogBackdrop({
  className,
  ...props
}: ComponentProps<typeof SdkBackdrop>) {
  return (
    <SdkBackdrop
      {...props}
      className={(state) =>
        cn(
          "fixed inset-0 bg-foreground/45 dark:bg-background/65 motion-safe:transition-opacity motion-safe:duration-180 motion-safe:ease-out motion-safe:data-starting-style:opacity-0 motion-safe:data-ending-style:opacity-0",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function DialogContent({
  className,
  render,
  ...props
}: ComponentProps<typeof SdkContent>) {
  return (
    <SdkContent
      {...props}
      render={render}
      className={(state) =>
        cn(
          "fixed inset-0 m-auto h-fit max-h-[min(calc(var(--visual-viewport-height,100dvh)_-_2rem),42rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-xl border border-border bg-popover p-5 text-popover-foreground shadow-lg outline-none",
          "motion-safe:duration-180 motion-safe:ease-out motion-safe:data-starting-style:opacity-0 motion-safe:data-ending-style:opacity-0",
          render
            ? "motion-safe:transition-opacity"
            : "motion-safe:transition-[opacity,scale] motion-safe:data-starting-style:scale-98 motion-safe:data-ending-style:scale-98",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn("flex min-w-0 shrink-0 flex-col gap-1.5", className)}
    />
  );
}

export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn("flex shrink-0 flex-wrap justify-end gap-2", className)}
    />
  );
}

export function DialogTitle({
  className,
  ...props
}: ComponentProps<typeof SdkTitle>) {
  return (
    <SdkTitle
      {...props}
      className={(state) =>
        cn(
          "text-base leading-6 font-semibold tracking-tight",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof SdkDescription>) {
  return (
    <SdkDescription
      {...props}
      className={(state) =>
        cn(
          "text-[13px] leading-5 text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
