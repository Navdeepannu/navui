"use client";

import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/registry/components/scroll-area";

const activity = [
  {
    id: "0",
    title: "Created project",
    detail: "Workspace activity was initialized.",
  },
  {
    id: "1",
    title: "Updated project details",
    detail: "The project description was clarified.",
  },
  {
    id: "2",
    title: "Added handoff notes",
    detail: "The next action is documented.",
  },
  {
    id: "3",
    title: "Reviewed access",
    detail: "The member list was reviewed.",
  },
  {
    id: "4",
    title: "Attached design files",
    detail: "Reference files were added to the project.",
  },
  {
    id: "5",
    title: "Updated build settings",
    detail: "The build command was reviewed.",
  },
  {
    id: "6",
    title: "Completed review",
    detail: "The changes are ready for the team.",
  },
  {
    id: "7",
    title: "Archived a draft",
    detail: "An unused draft was moved out of the active list.",
  },
];

export default function ActivityFeed() {
  return (
    <div className="w-full max-w-lg rounded-md border border-border">
      <ScrollArea className="h-64 w-full" type="auto">
        <ScrollAreaViewport role="region" aria-label="Project activity">
          <ScrollAreaContent>
            <ol className="flex flex-col divide-y divide-border p-4 pe-6">
              {activity.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0"
                >
                  <p className="font-medium">{item.title}</p>
                  <p className="text-muted-foreground">{item.detail}</p>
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
  );
}
