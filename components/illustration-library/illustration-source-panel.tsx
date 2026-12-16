"use client";

import Link from "next/link";
import { X } from "lucide-react";

import { Button } from "@/registry/components/button";
import { CopyButton } from "@/components/blocks/copy-button";
import { CodeContent } from "@/components/documentation/code-viewer";
import { CommandBlock } from "@/components/documentation/command-block";

import type { IllustrationSource } from "./illustration-source";

export type IllustrationSourceState = {
  source?: IllustrationSource;
  loading?: boolean;
  error?: string;
};

export function IllustrationSourcePanel({
  slug,
  title,
  state,
  onClose,
  onRetry,
  selectedTarget,
  onSelectFile,
}: {
  slug: string;
  title: string;
  state: IllustrationSourceState;
  onClose: () => void;
  onRetry: () => void;
  selectedTarget?: string;
  onSelectFile: (target: string) => void;
}) {
  const { source, loading, error } = state;
  const selectedFile =
    source?.files.find((file) => file.target === selectedTarget) ??
    source?.files[0];
  return (
    <div
      data-illustration-source-panel=""
      className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden bg-background text-foreground"
    >
      <header className="flex min-w-0 shrink-0 items-center justify-between gap-2 border-b px-3 py-2">
        <h2 className="min-w-0 truncate text-sm font-medium">{title}</h2>
        <button
          type="button"
          aria-label="Close illustration code"
          onClick={onClose}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-11"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </header>
      {loading && (
        <p role="status" className="p-3 text-sm text-muted-foreground">
          Loading source…
        </p>
      )}
      {error && (
        <div
          role="alert"
          className="grid justify-items-start gap-2 p-3 text-sm"
        >
          <p>{error}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
      {source && selectedFile && (
        <>
          <section
            aria-label={`${title} installation`}
            className="max-h-[40%] shrink-0 overflow-y-auto overscroll-contain border-b p-3"
          >
            <CommandBlock
              commands={source.commands}
              highlighted={source.highlightedCommands}
            />
            {source.dependencies.length > 0 && (
              <p className="mt-2 text-xs leading-5 wrap-anywhere text-muted-foreground">
                Dependencies: {source.dependencies.join(", ")}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <CopyButton
                value={source.prompt}
                label={`Copy prompt: ${title}`}
                copiedLabel="Prompt copied"
              />
              <Link
                href={`/illustrations/${slug}`}
                className="rounded-sm text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                Documentation
              </Link>
            </div>
          </section>
          <section
            aria-label={`${title} source files`}
            className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
          >
            <div className="flex min-w-0 shrink-0 items-center gap-2 border-b px-3 py-1.5">
              {source.files.length > 1 ? (
                <label className="flex min-w-0 flex-1 items-center gap-2 text-xs text-muted-foreground">
                  File
                  <select
                    aria-label="Source file"
                    value={selectedFile.target}
                    onChange={(event) => onSelectFile(event.target.value)}
                    className="min-h-8 min-w-0 flex-1 rounded-md border bg-background px-2 font-mono text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {source.files.map((file) => (
                      <option key={file.target} value={file.target}>
                        {file.target}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <p
                  className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground"
                  title={selectedFile.target}
                >
                  {selectedFile.target}
                </p>
              )}
              <CopyButton
                key={selectedFile.target}
                value={selectedFile.code}
                label="Copy selected file"
                showLabel={false}
              />
            </div>
            <CodeContent
              key={`${slug}:${selectedFile.target}`}
              html={selectedFile.highlightedCode}
              label={`Source code for ${selectedFile.target}`}
              className="max-h-none min-h-0 flex-1 rounded-none pb-[env(safe-area-inset-bottom)]"
            />
          </section>
        </>
      )}
    </div>
  );
}
