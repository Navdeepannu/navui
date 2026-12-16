"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { cn } from "cn";
import { ChevronRight, Folder, FolderOpen } from "lucide-react";

import type { BlockSourceFile } from "@/registry/types";
import {
  buildBlockSourceTree,
  getBlockSourceDirectoryPaths,
  type BlockSourceTreeNode,
} from "@/components/blocks/block-source-tree";
import { CopyButton } from "@/components/blocks/copy-button";
import { CodeContent } from "@/components/documentation/code-viewer";

type BlockSourceExplorerProps = {
  files: BlockSourceFile[];
};

type FileTreeProps = {
  nodes: readonly BlockSourceTreeNode[];
  selectedPath: string;
  expandedDirectories: Set<string>;
  onSelect: (path: string) => void;
  onToggleDirectory: (path: string) => void;
  depth?: number;
};

function SourceFileIcon({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-3.5 shrink-0 text-[#57c3db]", className)}
      width="100%"
      height="100%"
      viewBox="-10.5 -9.45 21 18.9"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="0" cy="0" r="2" fill="currentColor"></circle>
      <g stroke="currentColor" strokeWidth="1" fill="none">
        <ellipse rx="10" ry="4.5"></ellipse>
        <ellipse rx="10" ry="4.5" transform="rotate(60)"></ellipse>
        <ellipse rx="10" ry="4.5" transform="rotate(120)"></ellipse>
      </g>
    </svg>
  );
}

function FileTree({
  nodes,
  selectedPath,
  expandedDirectories,
  onSelect,
  onToggleDirectory,
  depth = 0,
}: FileTreeProps) {
  return (
    <ul className="flex w-max min-w-full flex-col">
      {nodes.map((node) => {
        const paddingInlineStart = 6 + depth * 9;

        if (node.type === "directory") {
          const isExpanded = expandedDirectories.has(node.path);

          return (
            <li key={node.path}>
              <button
                type="button"
                className="flex min-h-8 w-full items-center gap-1.5 rounded-sm py-1.5 pe-2 text-left text-xs text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
                style={{ paddingInlineStart }}
                aria-expanded={isExpanded}
                title={node.path}
                onClick={() => onToggleDirectory(node.path)}
              >
                <ChevronRight
                  aria-hidden="true"
                  className={cn(
                    "size-3.5 shrink-0 transition-transform motion-reduce:transition-none",
                    isExpanded && "rotate-90",
                  )}
                />
                {isExpanded ? (
                  <FolderOpen
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                  />
                ) : (
                  <Folder aria-hidden="true" className="size-3.5 shrink-0" />
                )}
                <span className="whitespace-nowrap">{node.name}</span>
              </button>

              {isExpanded ? (
                <FileTree
                  nodes={node.children}
                  selectedPath={selectedPath}
                  expandedDirectories={expandedDirectories}
                  onSelect={onSelect}
                  onToggleDirectory={onToggleDirectory}
                  depth={depth + 1}
                />
              ) : null}
            </li>
          );
        }

        const isSelected = node.path === selectedPath;

        return (
          <li key={node.path}>
            <button
              type="button"
              className={cn(
                "flex min-h-8 w-full items-center gap-1.5 rounded-sm py-1.5 pe-2 text-left font-mono text-xs transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none",
                isSelected
                  ? "bg-muted font-medium text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
              style={{ paddingInlineStart: paddingInlineStart + 14 }}
              aria-current={isSelected ? "page" : undefined}
              title={node.path}
              onClick={() => onSelect(node.path)}
            >
              <SourceFileIcon />
              <span className="whitespace-nowrap">{node.name}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function BlockSourceExplorer({
  files: sourceFiles,
}: BlockSourceExplorerProps) {
  const files = useMemo(
    () => [...new Map(sourceFiles.map((file) => [file.target, file])).values()],
    [sourceFiles],
  );
  const tree = useMemo(
    () => buildBlockSourceTree(files.map((file) => file.target)),
    [files],
  );
  const [selectedTarget, setSelectedTarget] = useState(files[0]?.target ?? "");
  const [expandedDirectories, setExpandedDirectories] = useState(
    () =>
      new Set(
        getBlockSourceDirectoryPaths(tree).filter(
          (path) =>
            !/^(?:components\/(?:ui|blocks\/sdk)|lib|hooks)(?:\/|$)/.test(path),
        ),
      ),
  );
  const selectedFile =
    files.find((file) => file.target === selectedTarget) ?? files[0];

  if (!selectedFile) return null;

  function selectFile(path: string) {
    setSelectedTarget(path);
    setExpandedDirectories((current) => {
      const next = new Set(current);
      const segments = path.split("/");

      for (let index = 1; index < segments.length; index += 1) {
        next.add(segments.slice(0, index).join("/"));
      }

      return next;
    });
  }

  function toggleDirectory(path: string) {
    setExpandedDirectories((current) => {
      const next = new Set(current);

      if (next.has(path)) next.delete(path);
      else next.add(path);

      return next;
    });
  }

  function navigateFiles(event: KeyboardEvent<HTMLElement>) {
    if (
      !(event.target instanceof HTMLButtonElement) ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)
    )
      return;

    const buttons = [...event.currentTarget.querySelectorAll("button")];
    const index = buttons.indexOf(event.target);
    if (index < 0) return;
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? buttons.length - 1
          : index + (event.key === "ArrowDown" ? 1 : -1);
    event.preventDefault();
    buttons[next]?.focus();
  }

  return (
    <div
      data-block-source-explorer=""
      className="grid h-[clamp(23rem,72svh,49rem)] min-w-0 grid-cols-[minmax(0,1fr)] overflow-hidden rounded-lg border border-border bg-background md:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)]"
    >
      <aside className="hidden min-h-0 min-w-0 flex-col border-e border-border bg-muted/25 md:flex">
        <div className="flex min-h-11 shrink-0 items-center justify-between border-b border-border px-3 text-xs font-medium">
          Files
          <span className="font-mono text-muted-foreground">
            {files.length}
          </span>
        </div>
        <nav
          aria-label="Source files"
          className="min-h-0 flex-1 overflow-auto overscroll-contain p-1.5"
          onKeyDown={navigateFiles}
        >
          <FileTree
            nodes={tree}
            selectedPath={selectedFile.target}
            expandedDirectories={expandedDirectories}
            onSelect={selectFile}
            onToggleDirectory={toggleDirectory}
          />
        </nav>
      </aside>

      <section
        aria-label="Selected source file"
        className="flex min-h-0 min-w-0 flex-col overflow-hidden"
      >
        <div className="border-b border-border px-3 py-2 md:hidden">
          <label className="flex items-center gap-2 text-xs font-medium">
            Files{" "}
            <span className="text-muted-foreground">({files.length})</span>
            <select
              value={selectedFile.target}
              onChange={(event) => selectFile(event.target.value)}
              aria-label="Select source file"
              className="min-h-9 min-w-0 flex-1 rounded-md border border-border bg-background px-2 font-mono text-xs focus-visible:outline-2 focus-visible:outline-ring"
            >
              {files.map((file) => (
                <option key={file.target} value={file.target}>
                  {file.target}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex min-h-11 shrink-0 items-center gap-2 border-b border-border px-3 py-1">
          <SourceFileIcon />
          <code
            title={selectedFile.target}
            className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground"
          >
            {selectedFile.target}
          </code>
          <CopyButton
            key={selectedFile.target}
            value={selectedFile.code}
            label="Copy selected file"
            copiedLabel="File copied"
            showLabel={false}
            className="shrink-0"
          />
        </div>

        <CodeContent
          key={selectedFile.target}
          className="max-h-none min-h-0 flex-1 overscroll-contain [&_.line]:min-h-6 [&_.line::before]:me-4 [&_.line::before]:opacity-100 [&_.shiki]:px-4 [&_.shiki]:py-3 [&_.shiki]:text-[0.8125rem] [&_.shiki]:leading-6"
          html={selectedFile.highlightedCode}
          label={`Source code for ${selectedFile.target}`}
        />
      </section>
    </div>
  );
}
