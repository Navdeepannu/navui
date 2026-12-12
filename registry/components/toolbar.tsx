"use client";

import type { ComponentProps } from "react";
import * as Sdk from "@ui-sdk/react/toolbar";
import { cn } from "cn";

import { Button } from "./button";

export type * from "@ui-sdk/react/toolbar";
export { ToolbarInput, ToolbarLink } from "@ui-sdk/react/toolbar";

export function Toolbar({
  className,
  ...props
}: ComponentProps<typeof Sdk.Toolbar>) {
  return (
    <Sdk.Toolbar
      {...props}
      className={(state) =>
        cn(
          "flex max-w-full items-center gap-1 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-sm data-[orientation=vertical]:w-fit data-[orientation=vertical]:flex-col",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ToolbarGroup({
  className,
  ...props
}: ComponentProps<typeof Sdk.ToolbarGroup>) {
  return (
    <Sdk.ToolbarGroup
      {...props}
      className={(state) =>
        cn(
          "flex min-w-0 items-center gap-1 data-[orientation=vertical]:flex-col",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ToolbarSeparator({
  className,
  ...props
}: ComponentProps<typeof Sdk.ToolbarSeparator>) {
  return (
    <Sdk.ToolbarSeparator
      {...props}
      className={(state) =>
        cn(
          "mx-1 h-5 w-px shrink-0 bg-border data-[orientation=horizontal]:mx-0 data-[orientation=horizontal]:my-1 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ToolbarButton(props: ComponentProps<typeof Sdk.ToolbarButton>) {
  return <Sdk.ToolbarButton render={<Button variant="ghost" />} {...props} />;
}
