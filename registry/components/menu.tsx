"use client";

import * as Sdk from "@ui-sdk/react/menu";
import type { ComponentProps } from "react";
import { cn } from "cn";

export {
  Menu,
  MenuTrigger,
  MenuContextTrigger,
  MenuSub,
  MenuRadioGroup,
  createMenuController,
} from "@ui-sdk/react/menu";
export type * from "@ui-sdk/react/menu";

export function MenuContent<Payload = unknown>({
  className,
  sideOffset = 6,
  ...props
}: ComponentProps<typeof Sdk.MenuContent<Payload>>) {
  return (
    <Sdk.MenuContent<Payload>
      sideOffset={sideOffset}
      {...props}
      className={(state) =>
        cn(
          "max-h-[min(var(--available-height),24rem)] min-w-48 max-w-[calc(100vw-2rem)] origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover p-1 text-[13px] leading-5 text-popover-foreground shadow-md outline-hidden data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-150 motion-safe:data-starting-style:scale-[0.98] motion-safe:data-ending-style:scale-[0.98]",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuSubContent<Payload = unknown>({
  className,
  sideOffset = 4,
  ...props
}: ComponentProps<typeof Sdk.MenuSubContent<Payload>>) {
  return (
    <Sdk.MenuSubContent<Payload>
      sideOffset={sideOffset}
      {...props}
      className={(state) =>
        cn(
          "max-h-[min(var(--available-height),24rem)] min-w-48 max-w-[calc(100vw-2rem)] origin-(--transform-origin) overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover p-1 text-[13px] leading-5 text-popover-foreground shadow-md outline-hidden data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-150 motion-safe:data-starting-style:scale-[0.98] motion-safe:data-ending-style:scale-[0.98]",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuItem({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuItem>) {
  return (
    <Sdk.MenuItem
      {...props}
      className={(state) =>
        cn(
          "flex min-h-8 min-w-0 cursor-default items-center gap-1.5 wrap-anywhere rounded-sm px-3 py-1.5 outline-none pointer-coarse:min-h-10 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pending:cursor-wait data-pending:opacity-65 motion-safe:transition-colors motion-safe:duration-100 [&_svg]:size-4 [&_svg]:shrink-0 data-destructive:text-destructive data-destructive:data-highlighted:bg-destructive/10 data-destructive:data-highlighted:text-destructive",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuCheckboxItem({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuCheckboxItem>) {
  return (
    <Sdk.MenuCheckboxItem
      {...props}
      className={(state) =>
        cn(
          "flex min-h-8 min-w-0 cursor-default items-center gap-1.5 wrap-anywhere rounded-sm px-3 py-1.5 outline-none pointer-coarse:min-h-10 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pending:cursor-wait data-pending:opacity-65 motion-safe:transition-colors motion-safe:duration-100 [&_svg]:size-4 [&_svg]:shrink-0",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuRadioItem({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuRadioItem>) {
  return (
    <Sdk.MenuRadioItem
      {...props}
      className={(state) =>
        cn(
          "flex min-h-8 min-w-0 cursor-default items-center gap-1.5 wrap-anywhere rounded-sm px-3 py-1.5 outline-none pointer-coarse:min-h-10 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pending:cursor-wait data-pending:opacity-65 motion-safe:transition-colors motion-safe:duration-100 [&_svg]:size-4 [&_svg]:shrink-0",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuSubTrigger({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuSubTrigger>) {
  return (
    <Sdk.MenuSubTrigger
      {...props}
      className={(state) =>
        cn(
          "flex min-h-8 min-w-0 cursor-default items-center gap-1.5 wrap-anywhere rounded-sm px-3 py-1.5 outline-none pointer-coarse:min-h-10 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50 data-pending:cursor-wait data-pending:opacity-65 motion-safe:transition-colors motion-safe:duration-100 [&_svg]:size-4 [&_svg]:shrink-0 data-open:bg-accent",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuGroup({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuGroup>) {
  return (
    <Sdk.MenuGroup
      {...props}
      className={(state) =>
        cn(
          "min-w-0",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuGroupLabel({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuGroupLabel>) {
  return (
    <Sdk.MenuGroupLabel
      {...props}
      className={(state) =>
        cn(
          "px-3 py-1.5 text-[13px] leading-5 font-medium text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuSeparator({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuSeparator>) {
  return (
    <Sdk.MenuSeparator
      {...props}
      className={(state) =>
        cn(
          "my-1 h-px bg-border",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuShortcut({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuShortcut>) {
  return (
    <Sdk.MenuShortcut
      {...props}
      className={(state) =>
        cn(
          "ms-auto ps-4 font-mono text-xs leading-4 text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuItemIcon({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuItemIcon>) {
  return (
    <Sdk.MenuItemIcon
      {...props}
      className={(state) =>
        cn(
          "flex size-4 shrink-0 items-center justify-center [&_svg]:size-4",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function MenuItemIndicator({
  className,
  ...props
}: ComponentProps<typeof Sdk.MenuItemIndicator>) {
  return (
    <Sdk.MenuItemIndicator
      {...props}
      className={(state) =>
        cn(
          "flex size-4 shrink-0 items-center justify-center data-unchecked:opacity-0 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:transition-opacity motion-safe:duration-150 [&_svg]:size-4",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
