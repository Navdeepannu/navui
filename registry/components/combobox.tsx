"use client";

import * as Sdk from "@ui-sdk/react/combobox";
import type { ComponentProps } from "react";
import { cn } from "cn";

export type * from "@ui-sdk/react/combobox";
export {
  Combobox,
  ComboboxValue,
  ComboboxItemText,
  ComboboxItemIcon,
  ComboboxValueIcon,
  ComboboxStatus,
  ComboboxChipsOverflow,
  createComboboxController,
} from "@ui-sdk/react/combobox";

export function ComboboxInput({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxInput>) {
  return (
    <Sdk.ComboboxInput
      {...props}
      className={(state) =>
        cn(
          "h-8 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base leading-5 text-foreground outline-hidden placeholder:text-muted-foreground pointer-coarse:self-center sm:pointer-fine:text-[13px] in-[[data-slot=combobox-chips]]:h-6 in-[[data-slot=combobox-chips]]:border-0 in-[[data-slot=combobox-chips]]:bg-transparent in-[[data-slot=combobox-chips]]:focus-visible:ring-0 in-[[data-slot=combobox-chips]]:focus-visible:ring-offset-0 enabled:not-data-readonly:not-data-invalid:not-aria-invalid:hover:border-ring focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-readonly:bg-muted disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground data-invalid:border-destructive aria-invalid:border-destructive data-invalid:focus-visible:border-destructive aria-invalid:focus-visible:border-destructive data-invalid:focus-visible:ring-destructive aria-invalid:focus-visible:ring-destructive motion-safe:transition-[color,border-color,box-shadow] motion-safe:duration-[100ms,100ms,150ms]",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ComboboxLabel({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxLabel>) {
  return (
    <Sdk.ComboboxLabel
      {...props}
      className={(state) =>
        cn(
          "w-fit text-[13px] leading-5 font-medium data-disabled:text-muted-foreground",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ComboboxTrigger({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxTrigger>) {
  return (
    <Sdk.ComboboxTrigger
      {...props}
      className={(state) =>
        cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-md border border-input bg-background text-muted-foreground outline-hidden not-data-disabled:not-data-readonly:hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-disabled:cursor-not-allowed data-disabled:opacity-50 relative pointer-coarse:m-1.5 pointer-coarse:before:absolute pointer-coarse:before:-inset-1.5 pointer-coarse:before:rounded-[inherit] [&_svg]:size-4 [&_svg]:shrink-0 motion-safe:transition-[background-color,box-shadow] motion-safe:duration-[100ms,150ms] data-open:[&_svg]:rotate-180 motion-safe:[&_svg]:transition-transform motion-safe:[&_svg]:duration-150",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ComboboxContent({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxContent>) {
  return (
    <Sdk.ComboboxContent
      {...props}
      className={(state) =>
        cn(
          "max-h-[min(var(--available-height),20rem)] min-w-(--anchor-width) max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md outline-none motion-safe:transition-[opacity,scale] motion-safe:duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0 motion-safe:data-starting-style:scale-[0.98] motion-safe:data-ending-style:scale-[0.98] origin-(--transform-origin)",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ComboboxList({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxList>) {
  return (
    <Sdk.ComboboxList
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

export function ComboboxEmpty({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxEmpty>) {
  return (
    <Sdk.ComboboxEmpty
      {...props}
      className={(state) =>
        cn(
          "px-3 py-6 text-center text-[13px] leading-5 text-muted-foreground empty:hidden",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ComboboxGroup({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxGroup>) {
  return (
    <Sdk.ComboboxGroup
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

export function ComboboxGroupLabel({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxGroupLabel>) {
  return (
    <Sdk.ComboboxGroupLabel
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

export function ComboboxItemIndicator({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxItemIndicator>) {
  return (
    <Sdk.ComboboxItemIndicator
      {...props}
      className={(state) =>
        cn(
          "ms-auto flex size-4 shrink-0 items-center justify-center not-data-selected:opacity-0 motion-safe:transition-opacity motion-safe:duration-150 [&_svg]:size-4",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ComboboxChips({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxChips>) {
  return (
    <Sdk.ComboboxChips
      {...props}
      className={(state) =>
        cn(
          "flex min-h-8 min-w-0 flex-wrap items-center gap-1.5 rounded-md border border-input bg-background p-0.5 text-[13px] leading-5 has-[[data-slot=combobox-input]:focus-visible]:border-ring has-[[data-slot=combobox-input]:focus-visible]:ring-2 has-[[data-slot=combobox-input]:focus-visible]:ring-ring has-[[data-slot=combobox-input]:focus-visible]:ring-offset-2 has-[[data-slot=combobox-input]:focus-visible]:ring-offset-background has-[[data-invalid]]:border-destructive has-[[aria-invalid=true]]:border-destructive has-[[data-invalid]]:has-[[data-slot=combobox-input]:focus-visible]:ring-destructive has-[[aria-invalid=true]]:has-[[data-slot=combobox-input]:focus-visible]:ring-destructive data-disabled:bg-muted data-readonly:bg-muted motion-safe:transition-[border-color,box-shadow] motion-safe:duration-150",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ComboboxChipRemove({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxChipRemove>) {
  return (
    <Sdk.ComboboxChipRemove
      {...props}
      className={(state) =>
        cn(
          "inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-hidden not-data-disabled:not-data-readonly:hover:bg-accent not-data-disabled:not-data-readonly:hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-disabled:cursor-not-allowed data-disabled:opacity-50 relative pointer-coarse:m-1 pointer-coarse:before:absolute pointer-coarse:before:-inset-1 pointer-coarse:before:rounded-[inherit] [&_svg]:size-3",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ComboboxClear({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxClear>) {
  return (
    <Sdk.ComboboxClear
      {...props}
      className={(state) =>
        cn(
          "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-hidden not-data-disabled:not-data-readonly:hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-disabled:opacity-50 relative pointer-coarse:m-1.5 pointer-coarse:before:absolute pointer-coarse:before:-inset-1.5 pointer-coarse:before:rounded-[inherit] [&_svg]:size-4",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ComboboxItem<T = string>({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxItem<T>>) {
  return (
    <Sdk.ComboboxItem<T>
      {...props}
      className={(state) =>
        cn(
          "flex min-h-8 min-w-0 cursor-default items-center gap-1.5 rounded-sm px-3 py-1.5 text-[13px] leading-5 wrap-anywhere outline-none pointer-coarse:min-h-10 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-selected:font-normal data-disabled:opacity-50 motion-safe:transition-colors motion-safe:duration-100",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}

export function ComboboxChip<T = string>({
  className,
  ...props
}: ComponentProps<typeof Sdk.ComboboxChip<T>>) {
  return (
    <Sdk.ComboboxChip<T>
      {...props}
      className={(state) =>
        cn(
          "inline-flex min-w-0 max-w-full items-center gap-1 rounded-sm bg-secondary ps-2 text-[13px] leading-5 text-secondary-foreground wrap-anywhere data-disabled:opacity-50",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
