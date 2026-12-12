"use client";

import type { ReactNode } from "react";

import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/components/tabs";

export function InstallationTabs({
  command,
  manual,
}: {
  command: ReactNode;
  manual: ReactNode;
}) {
  return (
    <Tabs defaultValue="cli">
      <TabsList variant="underline" aria-label="Installation method">
        <TabsTab value="cli">Command</TabsTab>
        <TabsTab value="manual">Manual</TabsTab>
      </TabsList>
      <TabsPanel value="cli">
        <div className="flex flex-col gap-4">{command}</div>
      </TabsPanel>
      <TabsPanel value="manual">
        <div className="flex flex-col gap-5">{manual}</div>
      </TabsPanel>
    </Tabs>
  );
}
