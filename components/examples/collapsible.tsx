"use client";

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/components/collapsible";

export default function TechnicalInformation() {
  return (
    <Collapsible className="w-full max-w-lg">
      <p className="text-[13px] leading-5 text-muted-foreground">
        The project uses the workspace defaults.
      </p>
      <CollapsibleTrigger>Advanced project information</CollapsibleTrigger>
      <CollapsiblePanel>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
          <dt>Environment</dt>
          <dd className="text-foreground">Preview</dd>
          <dt>Build command</dt>
          <dd>
            <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[13px] leading-5 text-foreground">
              pnpm build
            </code>
          </dd>
          <dt>Output</dt>
          <dd>
            <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[13px] leading-5 text-foreground">
              .next
            </code>
          </dd>
        </dl>
      </CollapsiblePanel>
    </Collapsible>
  );
}
