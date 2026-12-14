"use client";

import { useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import { Drawer } from "vaul";

import { Button } from "@/registry/components/button";
import { CopyButton } from "@/components/blocks/copy-button";
import { CodeContent } from "@/components/documentation/code-viewer";
import { CommandBlock } from "@/components/documentation/command-block";
import { isCommandShortcut } from "@/components/library/command-search";

import type { IllustrationSource } from "./illustration-source";

export function IllustrationSourceDrawer({
  slug,
  title,
  usage,
  source,
  loading,
  error,
  onRetry,
}: {
  slug: string;
  title: string;
  usage: string;
  source: IllustrationSource | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  const [selectedTarget, setSelectedTarget] = useState("");
  const selectedFile =
    source?.files.find((file) => file.target === selectedTarget) ??
    source?.files[0];
  return (
    <Drawer.Portal>
      <Drawer.Overlay className="fixed inset-0 z-50 bg-foreground/20 motion-reduce:animate-none! motion-reduce:transition-none!" />
      <Drawer.Content
        data-illustration-source-drawer=""
        onKeyDown={(event) => {
          if (isCommandShortcut(event.nativeEvent)) {
            event.preventDefault();
            event.stopPropagation();
          }
        }}
        className="fixed inset-x-0 bottom-0 z-50 flex h-[50dvh] max-h-[50dvh] flex-col rounded-t-2xl border border-border bg-background text-foreground shadow-xl outline-none motion-reduce:animate-none! motion-reduce:transition-none!"
      >
        <div className="shrink-0 pt-3">
          <Drawer.Handle className="mx-auto mb-2 h-1 w-10 rounded-full bg-muted-foreground/30" />
          <div className="flex min-w-0 items-start justify-between gap-4 border-b border-border px-4 pb-3 sm:px-6">
            <div className="min-w-0">
              <Drawer.Title className="text-base font-medium tracking-tight">
                {title}
              </Drawer.Title>
              <Drawer.Description className="mt-1 text-xs text-muted-foreground">
                Install the illustration or copy its complete source files.
              </Drawer.Description>
            </div>
            <Drawer.Close asChild>
              <button
                type="button"
                aria-label="Close illustration code"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </Drawer.Close>
          </div>
        </div>
        {loading && (
          <p role="status" className="p-6 text-sm text-muted-foreground">
            Loading source…
          </p>
        )}
        {error && (
          <div
            role="alert"
            className="grid justify-items-start gap-3 p-6 text-sm"
          >
            <p>{error}</p>
            <Button variant="outline" size="sm" onClick={onRetry}>
              Try again
            </Button>
          </div>
        )}
        {source && selectedFile && (
          <div
            data-vaul-no-drag=""
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain md:grid md:grid-cols-[minmax(20rem,0.8fr)_minmax(0,1.2fr)] md:overflow-hidden"
          >
            <section
              aria-label={`${title} installation`}
              className="grid content-start gap-4 p-4 sm:p-6 md:min-h-0 md:overflow-y-auto md:overscroll-contain"
            >
              <h3 className="text-sm font-medium">Installation</h3>
              <CommandBlock
                commands={source.commands}
                highlighted={source.highlightedCommands}
              />
              <p className="text-sm leading-relaxed text-muted-foreground">
                {usage}
              </p>
              {source.dependencies.length > 0 && (
                <p className="text-xs leading-5 text-muted-foreground">
                  Packages: {source.dependencies.join(", ")}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <CopyButton
                  value={source.prompt}
                  label={`Copy prompt: ${title}`}
                  copiedLabel="Prompt copied"
                />
                <Link
                  href={`/illustrations/${slug}`}
                  className="rounded-sm text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Full documentation
                </Link>
              </div>
            </section>
            <section
              aria-label={`${title} source files`}
              className="flex min-h-64 min-w-0 flex-col border-t border-border md:min-h-0 md:border-s md:border-t-0"
            >
              <div className="flex min-w-0 shrink-0 flex-wrap items-center gap-2 border-b border-border px-4 py-2">
                <h3 className="me-auto text-sm font-medium">Source</h3>
                <CopyButton
                  key={selectedFile.target}
                  value={selectedFile.code}
                  label="Copy selected file"
                  showLabel={false}
                />
              </div>
              {source.files.length > 1 ? (
                <label className="flex min-w-0 shrink-0 flex-wrap items-center gap-2 border-b border-border px-4 py-2 text-xs text-muted-foreground">
                  File
                  <select
                    aria-label="Source file"
                    value={selectedFile.target}
                    onChange={(event) => setSelectedTarget(event.target.value)}
                    className="min-h-8 min-w-0 flex-1 rounded-md border border-border bg-background px-2 font-mono text-xs text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {source.files.map((file) => (
                      <option key={file.target} value={file.target}>
                        {file.target}
                      </option>
                    ))}
                  </select>
                </label>
              ) : (
                <p className="shrink-0 border-b border-border px-4 py-2 font-mono text-xs wrap-anywhere text-muted-foreground">
                  {selectedFile.target}
                </p>
              )}
              <CodeContent
                html={selectedFile.highlightedCode}
                label={`Source code for ${selectedFile.target}`}
                className="max-h-80 min-h-0 flex-1 rounded-none pb-[env(safe-area-inset-bottom)] md:max-h-none"
              />
            </section>
          </div>
        )}
      </Drawer.Content>
    </Drawer.Portal>
  );
}
