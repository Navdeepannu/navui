"use client";

import type { ComponentProps, ReactNode } from "react";
import {
  NavigationMenu as Menu,
  NavigationMenuContent as MenuContent,
  NavigationMenuItem as MenuItem,
  NavigationMenuLink as MenuLink,
  NavigationMenuList as MenuList,
  NavigationMenuTrigger as MenuTrigger,
  NavigationMenuViewport,
} from "@ui-sdk/react/navigation-menu";
import { cn } from "cn";
import { ChevronDownIcon } from "lucide-react";

type StyledProps<T extends React.ElementType> = Omit<
  ComponentProps<T>,
  "className" | "children"
> & { className?: string; children?: ReactNode };

export function NavigationMenu({
  className,
  children,
  ...props
}: StyledProps<typeof Menu>) {
  return (
    <Menu
      aria-label="Primary navigation"
      openOnHover
      closeOnSelect
      className={cn(
        "relative flex max-w-max flex-1 items-center justify-center",
        className,
      )}
      {...props}
    >
      {children}
      <NavigationMenuViewport
        align="start"
        sideOffset={8}
        className="z-50 overflow-hidden rounded-lg border border-border bg-popover text-popover-foreground shadow outline-none data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-safe:transition-[opacity,scale] motion-safe:duration-200"
      />
    </Menu>
  );
}

export function NavigationMenuList({
  className,
  ...props
}: StyledProps<typeof MenuList>) {
  return (
    <MenuList
      className={cn(
        "flex flex-1 list-none items-center justify-center gap-0",
        className,
      )}
      {...props}
    />
  );
}

export function NavigationMenuItem({
  className,
  ...props
}: StyledProps<typeof MenuItem>) {
  return <MenuItem className={cn("relative", className)} {...props} />;
}

export function NavigationMenuTrigger({
  className,
  children,
  ...props
}: StyledProps<typeof MenuTrigger>) {
  return (
    <MenuTrigger
      className={cn(
        "group inline-flex h-9 w-max items-center justify-center rounded-md px-4 py-2 text-sm font-medium outline-none hover:bg-muted focus:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 motion-safe:transition-colors data-open:bg-muted/50",
        className,
      )}
      {...props}
    >
      {children}{" "}
      <ChevronDownIcon
        aria-hidden="true"
        className="relative top-px ml-1 size-3 group-data-open:rotate-180 motion-safe:transition-transform motion-safe:duration-300"
      />
    </MenuTrigger>
  );
}

export function NavigationMenuContent({
  className,
  ...props
}: StyledProps<typeof MenuContent>) {
  return (
    <MenuContent
      className={cn("h-full w-auto p-2 pr-2.5", className)}
      {...props}
    />
  );
}

export function NavigationMenuLink({
  className,
  ...props
}: StyledProps<typeof MenuLink>) {
  return (
    <MenuLink
      className={cn(
        "flex items-center gap-1.5 rounded-md p-2 text-sm outline-none hover:bg-muted focus:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 motion-safe:transition-colors",
        className,
      )}
      {...props}
    />
  );
}
