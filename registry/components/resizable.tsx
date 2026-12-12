"use client";

import type { ComponentProps } from "react";
import * as Sdk from "@ui-sdk/react/resizable";
import { cn } from "cn";

export type * from "@ui-sdk/react/resizable";
export { createResizableController } from "@ui-sdk/react/resizable";

export function Resizable({
  className,
  ...props
}: ComponentProps<typeof Sdk.Resizable>) {
  return (
    <Sdk.Resizable
      {...props}
      className={(state) =>
        cn(
          "flex w-full min-w-0 data-[orientation=vertical]:flex-col",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ResizablePanel({
  className,
  ...props
}: ComponentProps<typeof Sdk.ResizablePanel>) {
  return (
    <Sdk.ResizablePanel
      {...props}
      className={(state) =>
        cn(
          "min-w-0 overflow-hidden",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ResizableHandle({
  className,
  children,
  ...props
}: ComponentProps<typeof Sdk.ResizableHandle>) {
  return (
    <Sdk.ResizableHandle
      {...props}
      className={(state) =>
        cn(
          "group/resize relative flex w-3 shrink-0 items-center justify-center self-stretch bg-background outline-none data-[orientation=vertical]:h-3 data-[orientation=vertical]:w-auto",
          "before:absolute before:inset-y-0 before:start-1/2 before:w-px before:bg-border data-[orientation=vertical]:before:inset-x-0 data-[orientation=vertical]:before:top-1/2 data-[orientation=vertical]:before:h-px data-[orientation=vertical]:before:w-auto",
          "focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset data-dragging:bg-accent data-hovering:bg-muted motion-safe:transition-colors motion-safe:duration-100 data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {children ?? (
        <span
          aria-hidden="true"
          className="relative h-7 w-1 rounded-full bg-input group-focus-visible/resize:bg-foreground group-data-dragging/resize:bg-foreground group-data-[orientation=vertical]/resize:h-1 group-data-[orientation=vertical]/resize:w-7"
        />
      )}
    </Sdk.ResizableHandle>
  );
}
