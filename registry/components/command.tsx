"use client";

import type { ComponentProps } from "react";
import * as Sdk from "@ui-sdk/react/command";
import { cn } from "cn";

export type * from "@ui-sdk/react/command";
export {
  CommandItemText,
  CommandItemIcon,
  CommandPage,
  CommandStatus,
  createCommandController,
} from "@ui-sdk/react/command";

export function Command({
  className,
  ...props
}: ComponentProps<typeof Sdk.Command>) {
  return (
    <Sdk.Command
      {...props}
      className={(state) =>
        cn(
          "flex w-full min-w-0 flex-col text-popover-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function CommandInput({
  className,
  ...props
}: ComponentProps<typeof Sdk.CommandInput>) {
  return (
    <Sdk.CommandInput
      {...props}
      className={(state) =>
        cn(
          "h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base leading-5 outline-none placeholder:text-muted-foreground read-only:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive motion-safe:transition-shadow motion-safe:duration-150 sm:pointer-fine:text-[13px]",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function CommandList({
  className,
  ...props
}: ComponentProps<typeof Sdk.CommandList>) {
  return (
    <Sdk.CommandList
      {...props}
      className={(state) =>
        cn(
          "mt-3 max-h-72 min-w-0 overflow-y-auto overscroll-contain p-1",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function CommandItem({
  className,
  ...props
}: ComponentProps<typeof Sdk.CommandItem>) {
  return (
    <Sdk.CommandItem
      {...props}
      className={(state) =>
        cn(
          "flex min-h-8 min-w-0 cursor-default items-center gap-2 rounded-md px-3 py-2 text-[13px] leading-5 wrap-anywhere outline-none data-highlighted:bg-accent data-highlighted:text-accent-foreground data-pending:cursor-wait motion-safe:transition-colors motion-safe:duration-100 pointer-coarse:min-h-11 data-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function CommandGroup({
  className,
  ...props
}: ComponentProps<typeof Sdk.CommandGroup>) {
  return (
    <Sdk.CommandGroup
      {...props}
      className={(state) =>
        cn(
          "mb-3 last:mb-0",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function CommandGroupLabel({
  className,
  ...props
}: ComponentProps<typeof Sdk.CommandGroupLabel>) {
  return (
    <Sdk.CommandGroupLabel
      {...props}
      className={(state) =>
        cn(
          "px-3 py-2 text-xs font-medium text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function CommandEmpty({
  className,
  ...props
}: ComponentProps<typeof Sdk.CommandEmpty>) {
  return (
    <Sdk.CommandEmpty
      {...props}
      className={(state) =>
        cn(
          "py-6 text-center text-sm text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function CommandShortcut({
  className,
  ...props
}: ComponentProps<typeof Sdk.CommandShortcut>) {
  return (
    <Sdk.CommandShortcut
      {...props}
      className={(state) =>
        cn(
          "ms-auto shrink-0 font-mono text-xs text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
