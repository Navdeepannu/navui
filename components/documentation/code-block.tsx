"use client";

import { useRef } from "react";
import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@ui-sdk/react/collapsible";
import { cn } from "cn";

import { Button } from "@/registry/components/button";
import type { BlockSourceFile } from "@/registry/types";
import { CopyButton } from "@/components/blocks/copy-button";

import { CodeContent, CodeFrame, CodeSurface } from "./code-viewer";

type CodeBlockProps = {
  file: BlockSourceFile;
  collapsible?: boolean;
  lineNumbers?: boolean;
  compact?: boolean;
  expandOnly?: boolean;
  frameClassName?: string;
};

export function CodeBlock({
  file,
  collapsible = false,
  lineNumbers = true,
  compact = false,
  expandOnly = false,
  frameClassName,
}: CodeBlockProps) {
  const copyRef = useRef<HTMLDivElement>(null);

  const copy = (
    <div ref={copyRef} className="absolute inset-e-2 top-2 z-20">
      <CopyButton
        value={file.code}
        label={`Copy ${file.target}`}
        showLabel={false}
        className="bg-background/90"
      />
    </div>
  );

  const content = (
    <CodeContent
      html={file.highlightedCode}
      label={`Code for ${file.target}`}
      lineNumbers={lineNumbers}
      compact={compact}
      className={cn(collapsible && !expandOnly && "pt-10")}
    />
  );

  if (!collapsible) {
    return (
      <CodeFrame className={frameClassName}>
        <CodeSurface>
          {copy}
          {content}
        </CodeSurface>
      </CodeFrame>
    );
  }

  return (
    <Collapsible className="group/code min-w-0">
      <CodeFrame className={frameClassName}>
        <CodeSurface>
          {copy}

          {/* Faded code preview */}
          <div
            aria-hidden="true"
            inert
            data-compact={compact || undefined}
            className={cn(
              "code-content code-teaser pointer-events-none h-20 max-h-112 min-h-32 min-w-0 overflow-hidden [mask-image:linear-gradient(#000,transparent)] blur-[0.3px] outline-none select-none",
              "group-data-open/code:hidden",
              lineNumbers && "code-line-numbers",
            )}
            dangerouslySetInnerHTML={{
              __html: file.highlightedCode,
            }}
          />

          {/* Expanded source */}
          <CollapsiblePanel>{content}</CollapsiblePanel>

          {/* Overlay controls */}
          <div
            className={cn(
              "pointer-events-none absolute inset-0 z-10",
              "flex items-center justify-center",
              expandOnly
                ? "group-data-open/code:hidden"
                : "group-data-open/code:items-start group-data-open/code:justify-end group-data-open/code:pe-12 group-data-open/code:pt-2",
            )}
          >
            <CollapsibleTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="default"
                  className="pointer-events-auto cursor-pointer bg-background shadow-sm"
                  onClick={(event) => {
                    if (
                      expandOnly &&
                      document.activeElement === event.currentTarget
                    ) {
                      copyRef.current
                        ?.querySelector("button")
                        ?.focus({ preventScroll: true });
                    }
                  }}
                />
              }
            >
              <span className="group-data-open/code:hidden">View code</span>

              {!expandOnly && (
                <span className="hidden group-data-open/code:inline">
                  Collapse code
                </span>
              )}

              <span className="sr-only"> for {file.target}</span>
            </CollapsibleTrigger>
          </div>
        </CodeSurface>
      </CodeFrame>
    </Collapsible>
  );
}
