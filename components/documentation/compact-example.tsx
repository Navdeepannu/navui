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
    <div className="min-w-0 rounded-xl border border-border">
      {/* Component preview */}
      <div className="grid min-h-36 min-w-0 place-items-center p-6 sm:min-h-40 sm:p-8">
        {children}
      </div>

      {/* Source code */}
      <CodeBlock
        file={file}
        collapsible
        compact
        expandOnly
        frameClassName="rounded-t-none shadow-none"
      />
    </div>
  );
}
