"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/registry/components/tabs";

export default function ReviewQueueTabs() {
  const [view, setView] = useState<"all" | "assigned">("all");

  return (
    <Tabs
      value={view}
      onValueChange={(next) => {
        if (next) setView(next);
      }}
      activation="manual"
      className="w-full max-w-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <TabsList aria-label="Review queue">
          <TabsTab value="all">All reviews</TabsTab>
          <TabsTab value="assigned">Assigned to me</TabsTab>
          <TabsIndicator />
        </TabsList>
        <Button variant="outline" onClick={() => setView("assigned")}>
          Show my reviews
        </Button>
      </div>
      <TabsPanel value="all" className="text-sm">
        Five items are ready for review.
      </TabsPanel>
      <TabsPanel value="assigned" className="text-sm">
        Two reviews are assigned to you.
      </TabsPanel>
    </Tabs>
  );
}
