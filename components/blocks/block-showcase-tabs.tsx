"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  ChevronDown,
  Code2,
  Eye,
  Maximize,
  Monitor,
  RotateCcw,
  Smartphone,
  Tablet,
} from "lucide-react";
import { CodeBlock } from "@/components/documentation/code-block";
import { AgentView } from "@/components/documentation/agent-view";
import {
  BlockPreviewFrame,
  type BlockPreviewWidth,
} from "@/components/blocks/block-preview-frame";
import { BlockSourceExplorer } from "@/components/blocks/block-source-explorer";
import { DocumentationCommand } from "@/components/documentation/package-manager-preference";
import type { ComponentPreviewSize } from "@/components/documentation/preview-size";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Toggle, ToggleGroup } from "@/registry/components/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/components/tooltip";
import { cn } from "cn";
import type { BlockInstallCommands } from "@/registry/install";
import { implementationLabels } from "@/registry/block-selection";
import type { BlockImplementation, BlockSourceFile } from "@/registry/types";

type BlockTab = "preview" | "code";
const previewWidths = [
  { value: "full", label: "Desktop", icon: Monitor },
  { value: 768, label: "Tablet", icon: Tablet },
  { value: 390, label: "Mobile", icon: Smartphone },
] satisfies readonly {
  value: BlockPreviewWidth;
  label: string;
  icon: typeof Monitor;
}[];
type Family = keyof typeof implementationLabels;
const implementationFamilies = ["shadcn", "ui-sdk"] as const;
type BlockPresentation = {
  blockId: string;
  implementation: BlockImplementation;
  previewPath: string;
  commands: BlockInstallCommands;
  sourceFiles: BlockSourceFile[];
  dependencies: readonly string[];
  registryDependencies: readonly string[];
};
type BlockShowcaseTabsProps = {
  blockId: string;
  title: string;
  description?: string;
  previewPath: string;
  commands: BlockInstallCommands;
  sourceFiles: BlockSourceFile[];
  exampleSource?: BlockSourceFile;
  previewSize?: ComponentPreviewSize;
  presentations?: BlockPresentation[];
  initialFamily?: Family;
};

export function BlockShowcaseTabs({
  title,
  description,
  exampleSource,
  previewSize,
  presentations,
  initialFamily = "shadcn",
  ...fallback
}: BlockShowcaseTabsProps) {
  function findPresentation(requested: Family) {
    return (
      presentations?.find((item) => item.implementation === requested) ??
      presentations?.find((item) => item.implementation === "independent")
    );
  }
  const availableFamilies = implementationFamilies.filter((value) =>
    findPresentation(value),
  );
  const [family, setFamily] = useState<Family>(() =>
    findPresentation(initialFamily)
      ? initialFamily
      : (availableFamilies[0] ?? initialFamily),
  );
  const presentation = findPresentation(family);
  const { blockId, previewPath, commands, sourceFiles } =
    presentation ?? fallback;
  const [activeTab, setActiveTab] = useState<BlockTab>("preview");
  const [previewWidth, setPreviewWidth] = useState<BlockPreviewWidth>("full");
  const [reloadKey, setReloadKey] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const isComponent = blockId.startsWith("components/");
  function selectPreviewWidth(width: BlockPreviewWidth) {
    setPreviewWidth(width);
    setActiveTab("preview");
  }
  const command = (
    <DocumentationCommand
      key={blockId}
      commands={commands}
      className="showcase-command h-8 min-w-0 w-full overflow-hidden rounded-md border-transparent bg-muted/60"
    />
  );

  return (
    <Tabs
      value={activeTab}
      onValueChange={(value) => {
        if (value === "preview" || value === "code") setActiveTab(value);
      }}
      className="gap-0"
    >
      {!isComponent && (
        <header className="mb-3 flex min-w-0 flex-col gap-3 @min-[42rem]:flex-row @min-[42rem]:items-start @min-[42rem]:justify-between">
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold leading-6">{title}</h2>
            {description && (
              <p className="mt-1 max-w-2xl text-[13px] leading-5 text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          <div className="w-full min-w-0 @min-[42rem]:w-80 @min-[42rem]:shrink-0">
            {command}
          </div>
        </header>
      )}
      <div
        data-foundation-toolbar={isComponent || undefined}
        data-block-toolbar={!isComponent || undefined}
        className={cn(
          "relative mb-3 flex min-w-0 flex-wrap items-center gap-2 py-1",
          isComponent && "mb-2 gap-y-1 py-0 sm:mb-3 sm:gap-y-2 sm:py-1",
        )}
      >
        <TabsList aria-label={`${title} view`}>
          <TabsTrigger value="preview">
            <Eye aria-hidden="true" data-icon="inline-start" />
            Preview
          </TabsTrigger>
          <TabsTrigger value="code">
            <Code2 aria-hidden="true" data-icon="inline-start" />
            Code
          </TabsTrigger>
        </TabsList>
        {presentations && availableFamilies.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  className="min-w-28 justify-between"
                />
              }
              aria-label={`${title} implementation: ${implementationLabels[family]}`}
            >
              {implementationLabels[family]}
              <ChevronDown aria-hidden="true" data-icon="inline-end" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-40">
              <DropdownMenuRadioGroup
                aria-label={`${title} implementation`}
                value={family}
                onValueChange={(value) => {
                  if (value === "shadcn" || value === "ui-sdk")
                    setFamily(value);
                }}
              >
                {availableFamilies.map((value) => (
                  <DropdownMenuRadioItem key={value} value={value} closeOnClick>
                    {implementationLabels[value]}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        {!isComponent ? (
          <>
            <span aria-hidden="true" className="h-4 w-px bg-border" />
            <ToggleGroup
              aria-label="Preview width"
              deselectable={false}
              value={[String(previewWidth)]}
              onValueChange={(values) => {
                const next = values[0];
                if (next === "full" || next === "768" || next === "390")
                  selectPreviewWidth(
                    next === "full" ? "full" : next === "768" ? 768 : 390,
                  );
              }}
              className="gap-0.5"
            >
              {previewWidths.map(({ value, label, icon: Icon }) => (
                <Tooltip key={label}>
                  <TooltipTrigger
                    render={
                      <Toggle
                        size="icon"
                        value={String(value)}
                        aria-label={`${label} preview`}
                      />
                    }
                  >
                    <Icon aria-hidden="true" />
                  </TooltipTrigger>
                  <TooltipContent>{label} preview</TooltipContent>
                </Tooltip>
              ))}
            </ToggleGroup>
          </>
        ) : (
          <div
            role="group"
            aria-label="Preview width"
            data-preview-controls=""
            className="hidden h-9 items-center gap-0.5 rounded-lg bg-muted p-0.75 sm:flex"
          >
            {previewWidths.map(({ value, label, icon: Icon }) => (
              <Button
                key={label}
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`${label} preview`}
                aria-pressed={previewWidth === value}
                title={`${label} preview`}
                className={cn(
                  "rounded-md text-muted-foreground",
                  previewWidth === value &&
                    "bg-background text-foreground shadow-sm hover:bg-background",
                )}
                onClick={() => selectPreviewWidth(value)}
              >
                <Icon aria-hidden="true" />
              </Button>
            ))}
          </div>
        )}
        <div
          className={cn(
            "ms-auto flex min-w-0 items-center gap-2",
            isComponent && "flex-1 max-sm:flex-wrap max-sm:gap-1",
            previewSize && "max-xl:basis-full",
          )}
        >
          {isComponent && command}
          <div
            data-preview-controls=""
            className="flex shrink-0 items-center gap-0.5"
          >
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    render={
                      <Link
                        href={previewPath}
                        target="_blank"
                        rel="noopener noreferrer"
                      />
                    }
                    variant="ghost"
                    size="icon-sm"
                    nativeButton={false}
                    aria-label={`Open ${title} preview in a new tab`}
                  />
                }
              >
                <Maximize aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>Open full-screen preview</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setReloadKey((key) => key + 1)}
                    aria-label={`Reload ${title} preview`}
                  />
                }
              >
                <RotateCcw aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>Reset preview</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
      <TabsContent
        value="preview"
        keepMounted={isComponent}
        className="min-w-0"
      >
        <div
          className={cn(
            "flex min-w-0 flex-col gap-3",
            isComponent && "gap-2 sm:gap-3",
          )}
        >
          <BlockPreviewFrame
            frameRef={frameRef}
            blockId={blockId}
            previewPath={previewPath}
            reloadKey={reloadKey}
            title={title}
            width={previewWidth}
            previewSize={previewSize}
          />
          {isComponent && (
            <AgentView
              key={`${blockId}-${reloadKey}`}
              iframeRef={frameRef}
              previewId={blockId}
              active={activeTab === "preview"}
            />
          )}
        </div>
      </TabsContent>
      <TabsContent value="code" className="flex min-h-0 min-w-0 flex-col">
        {presentation && (
          <details className="mb-3 rounded-md border border-border px-3 py-2 text-xs text-muted-foreground">
            <summary className="w-fit cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-ring">
              Installation dependencies
            </summary>
            <div className="mt-2 flex flex-col gap-1 break-words">
              <p>
                Packages:{" "}
                {presentation.dependencies.join(", ") || "None declared"}
              </p>
              <p>
                Registry items:{" "}
                {presentation.registryDependencies.join(", ") || "None"}
              </p>
            </div>
          </details>
        )}
        {exampleSource ? (
          <CodeBlock file={exampleSource} />
        ) : (
          <BlockSourceExplorer key={blockId} files={sourceFiles} />
        )}
      </TabsContent>
    </Tabs>
  );
}
