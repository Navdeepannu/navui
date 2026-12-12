"use client";

import { Button } from "@/registry/components/button";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/components/collapsible";

export default function CustomDisclosureTrigger() {
  return (
    <Collapsible className="w-full max-w-lg">
      <CollapsibleTrigger render={<Button variant="outline" />}>
        Dependency details
      </CollapsibleTrigger>
      <CollapsiblePanel>
        <p>
          The SDK rendering API composes one button. Its expanded state,
          accessible name and panel association remain owned by the disclosure.
        </p>
      </CollapsiblePanel>
    </Collapsible>
  );
}
