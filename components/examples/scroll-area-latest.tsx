"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import {
  createScrollAreaController,
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/registry/components/scroll-area";

const events = [
  "Project created",
  "Description updated",
  "Team invited",
  "Access reviewed",
  "Design attached",
  "Notes added",
  "Build configured",
  "Review requested",
  "Feedback added",
  "Changes reviewed",
  "Draft archived",
  "Handoff prepared",
];

export default function ActivityNavigation() {
  const [controller] = useState(createScrollAreaController);
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => controller.scrollToStart({ behavior: "smooth" })}
        >
          First activity
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => controller.scrollToEnd({ behavior: "smooth" })}
        >
          Latest activity
        </Button>
      </div>
      <div className="rounded-md border border-border">
        <ScrollArea controller={controller} className="h-56 w-full" type="auto">
          <ScrollAreaViewport
            role="region"
            aria-label="Navigable project activity"
          >
            <ScrollAreaContent>
              <ol className="flex flex-col divide-y divide-border p-4 pe-6">
                {events.map((event) => (
                  <li key={event} className="py-3 first:pt-0 last:pb-0">
                    {event}
                  </li>
                ))}
              </ol>
            </ScrollAreaContent>
          </ScrollAreaViewport>
          <ScrollAreaScrollbar>
            <ScrollAreaThumb />
          </ScrollAreaScrollbar>
        </ScrollArea>
      </div>
      <p className="text-[13px] leading-5 text-muted-foreground">
        Smooth navigation follows the SDK controller and becomes instant with
        reduced motion.
      </p>
    </div>
  );
}
