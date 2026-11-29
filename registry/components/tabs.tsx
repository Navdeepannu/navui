"use client";

import {
  TabsList as SdkList,
  TabsTab as SdkTab,
  TabsPanel as SdkPanel,
  TabsIndicator as SdkIndicator,
} from "@ui-sdk/react/tabs";
import type { ComponentProps } from "react";
import { cn } from "cn";

export { Tabs } from "@ui-sdk/react/tabs";

const listVariants = {
  filled: "gap-1 rounded-lg bg-muted p-1",
  underline:
    "gap-0.5 border-b border-border data-[orientation=vertical]:border-e data-[orientation=vertical]:border-b-0",
};

export type TabsListProps = ComponentProps<typeof SdkList> & {
  variant?: keyof typeof listVariants;
};

export function TabsList({
  className,
  children,
  variant = "filled",
  ...props
}: TabsListProps) {
  return (
    <SdkList
      {...props}
      data-variant={variant}
      className={(state) =>
        cn(
          "group/tabs-list relative isolate flex w-fit max-w-full overflow-x-auto data-[orientation=vertical]:flex-col",
          listVariants[variant],
          typeof className === "function" ? className(state) : className,
        )
      }
    >
      {children}
    </SdkList>
  );
}
export function TabsTab({
  className,
  ...props
}: ComponentProps<typeof SdkTab>) {
  return (
    <SdkTab
      {...props}
      className={(state) =>
        cn(
          "relative z-10 inline-flex min-h-8 shrink-0 items-center justify-center gap-1.5 rounded-md px-3 py-0.5 text-[13px] leading-5 font-medium whitespace-nowrap text-muted-foreground outline-none data-[orientation=vertical]:justify-start pointer-coarse:min-h-10 [&_svg]:size-4 [&_svg]:shrink-0",
          "not-data-disabled:hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[selected]:bg-background data-[selected]:text-foreground data-[selected]:shadow-xs data-disabled:cursor-not-allowed data-disabled:opacity-50",
          "group-has-[[data-slot=tabs-indicator]]/tabs-list:data-[selected]:bg-transparent group-has-[[data-slot=tabs-indicator]]/tabs-list:data-[selected]:shadow-none",
          "group-data-[variant=underline]/tabs-list:rounded-none group-data-[variant=underline]/tabs-list:data-[selected]:bg-transparent group-data-[variant=underline]/tabs-list:data-[selected]:shadow-none",
          "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 group-data-[variant=underline]/tabs-list:data-[selected]:after:bg-foreground group-has-[[data-slot=tabs-indicator]]/tabs-list:after:hidden data-[orientation=vertical]:after:inset-y-0 data-[orientation=vertical]:after:inset-s-auto data-[orientation=vertical]:after:h-auto data-[orientation=vertical]:after:w-0.5",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function TabsIndicator({
  className,
  ...props
}: ComponentProps<typeof SdkIndicator>) {
  return (
    <SdkIndicator
      {...props}
      className={(state) =>
        cn(
          "pointer-events-none absolute top-0 left-0 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top) rounded-md bg-background shadow-xs motion-safe:transition-[translate,width,height] motion-safe:duration-180 motion-safe:ease-out motion-safe:data-[activation-direction=none]:transition-none",
          "group-data-[variant=underline]/tabs-list:top-auto group-data-[variant=underline]/tabs-list:bottom-0 group-data-[variant=underline]/tabs-list:h-0.5 group-data-[variant=underline]/tabs-list:translate-y-0 group-data-[variant=underline]/tabs-list:rounded-none group-data-[variant=underline]/tabs-list:bg-foreground group-data-[variant=underline]/tabs-list:shadow-none",
          "group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:inset-e-0 group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:inset-s-auto group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:top-0 group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:bottom-auto group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:h-(--active-tab-height) group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:w-0.5 group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:translate-x-0 group-data-[variant=underline]/tabs-list:data-[orientation=vertical]:translate-y-(--active-tab-top)",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
export function TabsPanel({
  className,
  ...props
}: ComponentProps<typeof SdkPanel>) {
  return (
    <SdkPanel
      {...props}
      className={(state) =>
        cn(
          "min-w-0 rounded-md py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          typeof className === "function" ? className(state) : className,
        )
      }
    />
  );
}
