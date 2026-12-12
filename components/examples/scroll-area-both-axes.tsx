"use client";

import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/registry/components/scroll-area";

const packages = [
  "workspace-app",
  "documentation",
  "project-dashboard",
  "component-tests",
  "consumer-fixture",
  "registry-build",
  "activity-feed",
  "project-settings",
];

export default function DependencyMatrix() {
  return (
    <div className="w-full max-w-lg rounded-md border border-border">
      <ScrollArea className="h-60 w-full" type="auto">
        <ScrollAreaViewport
          role="region"
          aria-label="Workspace package checks"
          className="overscroll-contain"
        >
          <ScrollAreaContent>
            <div className="p-4 pe-6 pb-6">
              <table className="min-w-[36rem] text-start">
                <caption className="mb-3 text-start font-medium">
                  Workspace package checks
                </caption>
                <thead>
                  <tr className="border-b border-border">
                    {["Package", "Typecheck", "Tests", "Build"].map((name) => (
                      <th
                        key={name}
                        scope="col"
                        className="px-3 py-2 text-start font-medium"
                      >
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {packages.map((name) => (
                    <tr
                      key={name}
                      className="border-b border-border last:border-0"
                    >
                      <th
                        scope="row"
                        className="px-3 py-3 text-start font-normal"
                      >
                        {name}
                      </th>
                      <td className="px-3 py-3">Ready</td>
                      <td className="px-3 py-3">Ready</td>
                      <td className="px-3 py-3">Ready</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ScrollAreaContent>
        </ScrollAreaViewport>
        <ScrollAreaScrollbar>
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaScrollbar orientation="horizontal">
          <ScrollAreaThumb />
        </ScrollAreaScrollbar>
        <ScrollAreaCorner />
      </ScrollArea>
    </div>
  );
}
