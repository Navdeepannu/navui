"use client";

import { useId, useState } from "react";

import { Button } from "@/registry/components/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/components/collapsible";
import { Input } from "@/registry/components/input";

export default function AdvancedSettings() {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger>Advanced deployment settings</CollapsibleTrigger>
        <CollapsiblePanel keepMounted>
          <div className="flex flex-col gap-2">
            <label htmlFor={id} className="font-medium text-foreground">
              Build command
            </label>
            <Input
              id={id}
              defaultValue="pnpm build"
              aria-describedby={`${id}-hint`}
            />
            <p id={`${id}-hint`}>
              The draft stays mounted when this section is closed.
            </p>
          </div>
        </CollapsiblePanel>
      </Collapsible>
      <div>
        <Button
          variant="outline"
          onClick={() => setOpen(false)}
          disabled={!open}
        >
          Close advanced settings
        </Button>
      </div>
      <Collapsible disabled>
        <CollapsibleTrigger>
          Organization defaults · managed by your admin
        </CollapsibleTrigger>
        <CollapsiblePanel>
          Ask your administrator to change the organization defaults.
        </CollapsiblePanel>
      </Collapsible>
    </div>
  );
}
