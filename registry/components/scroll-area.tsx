"use client";

import type { ComponentProps } from "react";
import * as Sdk from "@ui-sdk/react/scroll-area";
import { cn } from "cn";

export {
  createScrollAreaController,
  ScrollAreaScrollToEnd,
} from "@ui-sdk/react/scroll-area";
export type {
  ScrollAreaOptions,
  ScrollAreaController,
  ScrollAreaType,
} from "@ui-sdk/react/scroll-area";

export function ScrollArea({
  className,
  ...props
}: ComponentProps<typeof Sdk.ScrollArea>) {
  return (
    <Sdk.ScrollArea
      {...props}
      className={(state) =>
        cn(
          "relative min-h-0 min-w-0 overflow-hidden rounded-md",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ScrollAreaViewport({
  className,
  ...props
}: ComponentProps<typeof Sdk.ScrollAreaViewport>) {
  return (
    <Sdk.ScrollAreaViewport
      {...props}
      className={(state) =>
        cn(
          "size-full min-w-0 rounded-[inherit] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ScrollAreaContent({
  className,
  ...props
}: ComponentProps<typeof Sdk.ScrollAreaContent>) {
  return (
    <Sdk.ScrollAreaContent
      {...props}
      className={(state) =>
        cn(
          "min-w-0 text-[13px] leading-5",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ScrollAreaScrollbar({
  className,
  orientation = "vertical",
  ...props
}: ComponentProps<typeof Sdk.ScrollAreaScrollbar>) {
  return (
    <Sdk.ScrollAreaScrollbar
      {...props}
      orientation={orientation}
      className={(state) =>
        cn(
          "flex touch-none p-0.5 opacity-0 select-none data-visible:opacity-100 data-[orientation=horizontal]:h-2.5 data-[orientation=vertical]:w-2.5 motion-safe:transition-opacity motion-safe:duration-150 pointer-coarse:data-[orientation=horizontal]:h-4 pointer-coarse:data-[orientation=vertical]:w-4",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ScrollAreaThumb({
  className,
  ...props
}: ComponentProps<typeof Sdk.ScrollAreaThumb>) {
  return (
    <Sdk.ScrollAreaThumb
      {...props}
      className={(state) =>
        cn(
          "relative shrink-0 rounded-full bg-muted-foreground/80 hover:bg-muted-foreground data-dragging:bg-muted-foreground data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full motion-safe:transition-colors motion-safe:duration-100",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ScrollAreaCorner(
  props: ComponentProps<typeof Sdk.ScrollAreaCorner>,
) {
  return <Sdk.ScrollAreaCorner {...props} />;
}
