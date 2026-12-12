import type { ReactNode } from "react";

import type { BlockSourceFile } from "@/registry/types";

import { CodeBlock } from "./code-block";

export function CompactExample({
  children,
  file,
}: {
  children: ReactNode;
  file: BlockSourceFile;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-xl bg-showcase-frame p-1.5 shadow-inner">
      {/* Component preview */}
      <div className="grid min-h-36 min-w-0 place-items-center rounded-lg bg-showcase-surface p-6 shadow-sm sm:min-h-40 sm:p-8">
        {children}
      </div>

      {/* Source code */}
      <CodeBlock
        file={file}
        collapsible
        compact
        expandOnly
        frameClassName="rounded-none bg-transparent p-0 shadow-none"
      />
    </div>
  );
}
