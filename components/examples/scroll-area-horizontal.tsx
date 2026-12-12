"use client";

import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/registry/components/scroll-area";

const components = [
  "Button",
  "Input",
  "Select",
  "Combobox",
  "Accordion",
  "Collapsible",
  "Scroll Area",
];

export default function ComponentCollection() {
  return (
    <div className="w-full max-w-lg rounded-md border border-border">
      <ScrollArea className="h-28 w-full" type="auto">
        <ScrollAreaViewport role="region" aria-label="Component collection">
          <ScrollAreaContent>
            <ul className="flex w-max gap-4 p-4 pb-6">
              {components.map((name) => (
                <li
                  key={name}
                  className="flex min-h-14 w-36 shrink-0 items-center rounded-md bg-muted px-3 font-medium"
                >
                  {name}
                </li>
              ))}
            </ul>
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
      </ScrollArea>
    </div>
  );
}
