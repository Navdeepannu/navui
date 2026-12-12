"use client";

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/components/collapsible";

export default function BuildDiagnostics() {
  return (
    <Collapsible className="w-full max-w-lg">
      <p className="text-[13px] leading-5 text-muted-foreground">
        Build checks are ready for review.
      </p>
      <CollapsibleTrigger>View build diagnostics</CollapsibleTrigger>
      <CollapsiblePanel>
        <div className="in-[[data-ending-style]]:opacity-0 in-[[data-starting-style]]:opacity-0 motion-safe:transition-[opacity,translate] motion-safe:duration-180 motion-safe:in-[[data-ending-style]]:translate-y-1 motion-safe:in-[[data-starting-style]]:translate-y-1">
          <ol className="flex list-decimal flex-col gap-2 ps-5">
            <li>Confirm the required environment variables.</li>
            <li>Run type checking before the production build.</li>
            <li>Review the output and resolve any failed checks.</li>
          </ol>
        </div>
      </CollapsiblePanel>
    </Collapsible>
  );
}
