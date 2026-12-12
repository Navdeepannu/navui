"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import {
  createResizableController,
  Resizable,
  ResizableHandle,
  ResizablePanel,
} from "@/registry/components/resizable";

export default function ResizableExample() {
  const [layout] = useState(createResizableController);
  return (
    <div className="flex w-full max-w-xl flex-col gap-4">
      <div className="rounded-lg border border-border">
        <Resizable controller={layout} className="min-h-48">
          <ResizablePanel
            defaultSize={35}
            minSize={20}
            maxSize={55}
            collapsible
          >
            <div className="p-4 text-sm">Source files</div>
          </ResizablePanel>
          <ResizableHandle aria-label="Resize source panel" />
          <ResizablePanel defaultSize={65} minSize={35}>
            <div className="p-4 text-sm">Document preview</div>
          </ResizablePanel>
        </Resizable>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          onClick={() =>
            layout.isCollapsed(0) ? layout.expand(0) : layout.collapse(0)
          }
        >
          Toggle source panel
        </Button>
        <Button variant="ghost" onClick={() => layout.setLayout([35, 65])}>
          Restore layout
        </Button>
      </div>
    </div>
  );
}
