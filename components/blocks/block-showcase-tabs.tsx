"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import {
  Asterisk,
  Bot,
  Box,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Eye,
  FileDown,
  Maximize,
  Monitor,
  RotateCcw,
  Slash,
  Smartphone,
  Sparkles,
  Tablet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Button as SdkButton } from "@/registry/components/button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "@/registry/components/menu";
import { Toggle, ToggleGroup } from "@/registry/components/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/components/tooltip";
import { implementationLabels } from "@/registry/block-selection";
import type { BlockInstallCommands } from "@/registry/install";
import type { BlockImplementation, BlockSourceFile } from "@/registry/types";
import {
  getBlockAppLinks,
  getBlockMarkdown,
  type BlockDocumentation,
} from "@/components/blocks/block-documentation";
import {
  BlockPreviewFrame,
  type BlockPreviewWidth,
} from "@/components/blocks/block-preview-frame";
import type { BlockPreviewEstimate } from "@/components/blocks/block-preview-height";
import { BlockSourceExplorer } from "@/components/blocks/block-source-explorer";
import { AgentView } from "@/components/documentation/agent-view";
import { CodeBlock } from "@/components/documentation/code-block";
import { DocumentationCommand } from "@/components/documentation/package-manager-preference";
import type { ComponentPreviewSize } from "@/components/documentation/preview-size";
import { GitHubIcon } from "@/components/icons/github-icon";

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
const appIcons = {
  v0: Code2,
  chatgpt: Bot,
  claude: Asterisk,
  cursor: Box,
  grok: Slash,
  scira: Sparkles,
};

type BlockPresentation = {
  blockId: string;
  implementation: BlockImplementation;
  previewPath: string;
  previewEstimate?: BlockPreviewEstimate;
  commands: BlockInstallCommands;
  sourceFiles: BlockSourceFile[];
  dependencies: readonly string[];
  registryDependencies: readonly string[];
  documentation?: BlockDocumentation;
};

type BlockShowcaseTabsProps = {
  blockId: string;
  title: string;
  description?: string;
  previewPath: string;
  previewEstimate?: BlockPreviewEstimate;
  commands: BlockInstallCommands;
  sourceFiles: BlockSourceFile[];
  exampleSource?: BlockSourceFile;
  previewSize?: ComponentPreviewSize;
  showAgent?: boolean;
  presentations?: BlockPresentation[];
  initialFamily?: Family;
};

export function BlockShowcaseTabs({
  title,
  exampleSource,
  previewSize,
  showAgent = true,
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
  const { blockId, previewPath, previewEstimate, commands, sourceFiles } =
    presentation ?? fallback;
  const [activeTab, setActiveTab] = useState<BlockTab>("preview");
  const [previewWidth, setPreviewWidth] = useState<BlockPreviewWidth>("full");
  const [reloadKey, setReloadKey] = useState(0);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const isComponent = blockId.startsWith("components/");
  const [copyFeedback, setCopyFeedback] = useState<{
    blockId: string;
    status: "copied" | "error";
  } | null>(null);

  const copyStatus =
    copyFeedback?.blockId === blockId ? copyFeedback.status : null;
  const copyRequest = useRef(0);
  const documentation = presentation?.documentation;
  const blockMarkdown =
    documentation && presentation
      ? getBlockMarkdown({ ...presentation, title, documentation })
      : undefined;
  const appLinks =
    documentation && presentation
      ? getBlockAppLinks(documentation, presentation.implementation)
      : [];

  useEffect(() => {
    if (!copyFeedback) return;
    const timer = setTimeout(() => setCopyFeedback(null), 1800);
    return () => clearTimeout(timer);
  }, [copyFeedback]);

  async function copyValue(value: string) {
    const request = ++copyRequest.current;
    let status: "copied" | "error" = "copied";
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      status = "error";
    }
    if (request === copyRequest.current) {
      setCopyFeedback({ blockId, status });
    }
  }

  function selectPreviewWidth(width: BlockPreviewWidth) {
    setPreviewWidth(width);
    setActiveTab("preview");
  }
  const command = (
    <DocumentationCommand key={blockId} commands={commands} compact />
  );

  return (
    <div className="flex min-w-0 flex-col gap-0">
      <div
        data-showcase-toolbar=""
        data-foundation-toolbar={isComponent || undefined}
        data-block-toolbar={!isComponent || undefined}
        className={cn(
          "relative mb-3 flex min-w-0 flex-wrap items-center gap-2 py-1 [&_svg]:size-4",
          isComponent && "mb-2 gap-y-1 py-0 sm:mb-3 sm:gap-y-2 sm:py-1",
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-9.5 w-24 shrink-0 justify-center gap-1.5 rounded-full bg-muted px-3 pl-1.5 text-[13px] whitespace-nowrap dark:bg-neutral-800"
          aria-label={activeTab === "preview" ? "Show code" : "Show preview"}
          onClick={() =>
            setActiveTab((current) =>
              current === "preview" ? "code" : "preview",
            )
          }
        >
          {activeTab === "preview" ? (
            <>
              <Code2
                aria-hidden="true"
                data-icon="inline-start"
                className="size-4 shrink-0"
              />
              Code
            </>
          ) : (
            <>
              <Eye
                aria-hidden="true"
                data-icon="inline-start"
                className="size-4 shrink-0"
              />
              Preview
            </>
          )}
        </Button>

        <ToggleGroup
          className="inline-flex h-auto w-fit max-w-full flex-none flex-wrap items-center gap-0.5 rounded-full bg-muted p-0.75 dark:bg-neutral-800"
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
          data-showcase-segments=""
        >
          {previewWidths.map(({ value, label, icon: Icon }) => (
            <Tooltip key={label}>
              <TooltipTrigger
                render={
                  <Toggle
                    className="focus-visible:-outline-offset- relative m-0 inline-flex h-8 min-h-8 items-center justify-center gap-1.5 rounded-full! border-0 bg-transparent text-[13px] leading-5 font-medium whitespace-nowrap text-muted-foreground not-data-disabled:hover:bg-transparent not-data-disabled:hover:text-foreground focus-visible:outline-1 focus-visible:outline-ring focus-visible:outline-solid motion-safe:transition-[color,background-color,box-shadow]! motion-safe:duration-150 motion-safe:ease-[ease] pointer-coarse:m-0 pointer-coarse:h-11 pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:before:hidden [[data-active],[data-pressed],[aria-current=true]]:bg-card [[data-active],[data-pressed],[aria-current=true]]:text-foreground [[data-active],[data-pressed],[aria-current=true]]:[box-shadow:var(--shadow-xs),inset_0_1px_0_color-mix(in_oklch,var(--background)_80%,transparent)][dark:[[data-active],[data-pressed],[aria-current=true]]:bg-accent[dark:[[data-active],[data-pressed],[aria-current=true]]:shadow-none([data-active],[data-pressed],[aria-current=true]):hover]:bg-card dark:[&:is([data-active],[data-pressed],[aria-current=true]):hover]:bg-accent [&:not([data-disabled],:disabled):hover]:text-foreground"
                    size="icon"
                    value={String(value)}
                    aria-label={`${label} preview`}
                    data-showcase-segment=""
                  />
                }
              >
                <Icon aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>{label} preview</TooltipContent>
            </Tooltip>
          ))}
        </ToggleGroup>

        {presentations && availableFamilies.length > 0 && (
          <ToggleGroup
            className="inline-flex h-auto w-fit max-w-full flex-none flex-wrap items-center gap-0.5 rounded-full! bg-muted p-0.75 dark:bg-neutral-800"
            aria-label={`${title} implementation`}
            deselectable={false}
            value={[family]}
            onValueChange={(values) => {
              const next = values[0];
              if (
                (next === "shadcn" || next === "ui-sdk") &&
                findPresentation(next)
              ) {
                copyRequest.current++;
                setCopyFeedback(null);
                setFamily(next);
              }
            }}
            data-showcase-segments=""
          >
            {implementationFamilies.map((value) => (
              <Toggle
                className="relative m-0 inline-flex h-8 min-h-8 items-center justify-center gap-1.5 rounded-full! border-0 bg-transparent text-[13px] leading-5 font-medium whitespace-nowrap text-muted-foreground shadow-none not-data-disabled:hover:bg-transparent not-data-disabled:hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid motion-safe:transition-[color,background-color,box-shadow]! motion-safe:duration-150 motion-safe:ease-[ease] pointer-coarse:m-0 pointer-coarse:h-11 pointer-coarse:min-h-11 pointer-coarse:min-w-11 pointer-coarse:before:hidden [[data-active],[data-pressed],[aria-current=true]]:bg-card [[data-active],[data-pressed],[aria-current=true]]:text-foreground([[data-active],[data-pressed],[aria-current=true]]:[box-shadow:var(--shadow-xs),inset_0_1px_0_color-mix(in_oklch,var(--background)_80%,transparent)][dark:[[data-active],[data-pressed],[aria-current=true]]:bg-accent[&:is([data-active],[data-pressed],[aria-current=true])]:shadow-none [&:is([data-active],[data-pressed],[aria-current=true]):hover]:bg-card dark:[&:is([data-active],[data-pressed],[aria-current=true]):hover]:bg-accent [&:not([data-disabled],:disabled):hover]:text-foreground"
                key={value}
                value={value}
                disabled={!findPresentation(value)}
                data-showcase-segment=""
              >
                {implementationLabels[value]}
              </Toggle>
            ))}
          </ToggleGroup>
        )}
        <div
          className={cn(
            "ms-auto flex max-w-full min-w-0 flex-1 flex-wrap items-center justify-end gap-2",
            previewSize && "max-xl:basis-full",
            !isComponent && "min-w-[min(100%,16rem)]",
          )}
        >
          {command}
          <div
            data-preview-controls=""
            className={cn(
              "flex shrink-0 items-center gap-0.5 pointer-coarse:gap-3 pointer-coarse:p-1.5",
              !isComponent &&
                "rounded-full bg-neutral-100 p-0.75 dark:bg-neutral-800",
            )}
          >
            {!isComponent && documentation && blockMarkdown && (
              <div
                data-block-copy-actions=""
                className="flex items-center rounded-full bg-background shadow-xs dark:bg-background"
              >
                <SdkButton
                  variant="ghost"
                  className="cursor-pointer rounded-l-full rounded-r-none not-disabled:not-aria-disabled:not-data-disabled:hover:bg-muted"
                  aria-label={`Copy prompt: ${title}`}
                  onClick={() => copyValue(blockMarkdown)}
                >
                  {copyStatus === "copied" ? (
                    <Check aria-hidden="true" />
                  ) : (
                    <Copy aria-hidden="true" />
                  )}
                  Copy for AI
                </SdkButton>
                <span aria-hidden="true" className="h-4 w-px bg-border" />
                <Menu>
                  <MenuTrigger
                    aria-label={`${title} block actions`}
                    render={
                      <SdkButton
                        variant="ghost"
                        size="icon"
                        className="rouned-l-none group rounded-r-full transition-all duration-200 ease-in-out"
                      />
                    }
                  >
                    <ChevronDown
                      aria-hidden="true"
                      className="transition-transform duration-150 group-data-open:rotate-180 motion-reduce:transition-none"
                    />
                  </MenuTrigger>
                  <MenuContent
                    align="end"
                    aria-label={`${title} block actions`}
                  >
                    <MenuItem
                      value="markdown"
                      render={
                        <Link
                          href={documentation.markdownPath}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    >
                      <FileDown aria-hidden="true" /> View as Markdown
                    </MenuItem>
                    <MenuItem
                      value="github"
                      render={
                        <Link
                          href={documentation.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                    >
                      <GitHubIcon aria-hidden="true" /> Open in GitHub
                    </MenuItem>
                    {appLinks.map(({ id, label, href }) => {
                      const Icon = appIcons[id];
                      return (
                        <MenuItem
                          key={id}
                          value={id}
                          render={
                            <Link
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                            />
                          }
                        >
                          <Icon aria-hidden="true" /> {label}
                        </MenuItem>
                      );
                    })}
                  </MenuContent>
                </Menu>
                <span role="status" className="sr-only">
                  {copyStatus === "copied"
                    ? "Block copied"
                    : copyStatus === "error"
                      ? "Could not copy. Try again."
                      : ""}
                </span>
              </div>
            )}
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
                    className="rounded-full hover:bg-popover hover:shadow-sm"
                    nativeButton={false}
                    aria-label={`Enter Full Screen ${title} `}
                  />
                }
              >
                <Maximize aria-hidden="true" />
              </TooltipTrigger>
              <TooltipContent>Enter Fullscreen</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="rounded-full hover:bg-popover hover:shadow-sm"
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

      <div hidden={activeTab !== "preview"} className="min-w-0">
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
            previewEstimate={previewEstimate}
            active={activeTab === "preview"}
          />
          {isComponent && showAgent && (
            <AgentView
              key={`${blockId}-${reloadKey}`}
              iframeRef={frameRef}
              previewId={blockId}
              active={activeTab === "preview"}
            />
          )}
        </div>
      </div>

      {activeTab === "code" && (
        <div className="flex min-h-0 min-w-0 flex-col">
          {exampleSource ? (
            <CodeBlock file={exampleSource} />
          ) : (
            <BlockSourceExplorer key={blockId} files={sourceFiles} />
          )}
        </div>
      )}
    </div>
  );
}
