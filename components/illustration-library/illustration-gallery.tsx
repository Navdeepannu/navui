"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowUpRight, Check, Code2, Copy, Terminal } from "lucide-react";
import { Drawer } from "vaul";

import type { IllustrationSlug } from "@/registry/illustration-catalog";
import type { BlockInstallCommands } from "@/registry/install";
import { usePackageManagerPreference } from "@/components/documentation/package-manager-preference";

import { IllustrationGalleryPreview } from "./illustration-gallery-preview";
import type { IllustrationSource } from "./illustration-source";
import { IllustrationSourceDrawer } from "./illustration-source-drawer";

export type IllustrationGalleryItem = {
  slug: IllustrationSlug;
  title: string;
  description: string;
  usage: string;
  commands: BlockInstallCommands;
};

function IllustrationCard({ item }: { item: IllustrationGalleryItem }) {
  const [manager] = usePackageManagerPreference();
  const [open, setOpen] = useState(false);
  const [source, setSource] = useState<IllustrationSource | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "cli" | "prompt";
    message: string;
    success: boolean;
  } | null>(null);
  const pending = useRef<Promise<IllustrationSource | null> | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => setFeedback(null), 2200);
    return () => clearTimeout(timer);
  }, [feedback]);

  function loadSource(): Promise<IllustrationSource | null> {
    if (source) return Promise.resolve(source);
    if (pending.current) return pending.current;
    const request = new AbortController();
    controller.current = request;
    setLoading(true);
    setError(null);
    pending.current = (async () => {
      try {
        const response = await fetch(
          `/illustrations/${item.slug}/source?format=json`,
          { signal: request.signal },
        );
        if (!response.ok) throw new Error("Source unavailable");
        const data: IllustrationSource = await response.json();
        if (data.slug !== item.slug || !data.files?.length)
          throw new Error("Source unavailable");
        if (request.signal.aborted) return null;
        setSource(data);
        return data;
      } catch {
        if (!request.signal.aborted)
          setError("Source couldn’t load. Try again.");
        return null;
      } finally {
        pending.current = null;
        if (!request.signal.aborted) setLoading(false);
      }
    })();
    return pending.current;
  }

  async function copy(kind: "cli" | "prompt") {
    let value = item.commands[manager];
    if (kind === "prompt") {
      const data = await loadSource();
      if (!data) return;
      value = data.prompt;
    }
    try {
      await navigator.clipboard.writeText(value);
      setFeedback({
        kind,
        message: kind === "cli" ? "Install command copied" : "Prompt copied",
        success: true,
      });
    } catch {
      setFeedback({
        kind,
        message: "Couldn’t copy. Try again.",
        success: false,
      });
    }
  }

  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) void loadSource();
      }}
      direction="bottom"
      handleOnly
      autoFocus
      fixed
      noBodyStyles
      shouldScaleBackground={false}
      repositionInputs={false}
    >
      <article
        data-illustration-card={item.slug}
        className={cn(
          "group/illustration relative flex min-w-0 flex-col rounded-2xl bg-muted/60 p-1.5 ring-1 ring-foreground/10 focus-within:ring-ring/60 hover:ring-foreground/20 dark:bg-accent",
          [
            "connection-knot",
            "growth-sparkline",
            "dotted-world-map",
            "designed-for-focus",
          ].includes(item.slug)
            ? "@min-[70rem]:col-span-4"
            : "@min-[70rem]:col-span-2",
          [
            "floating-logos",
            "connected-nodes",
            "latency-visualization",
            "revision-cycles",
            "release-workflow",
            "spend-workflow",
          ].includes(item.slug) && "@min-[70rem]:col-span-3",
          item.slug === "flexible-at-scale" && "@min-[70rem]:col-span-6",
        )}
      >
        <div className="flex min-h-72 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-xl bg-background p-3 sm:p-5">
          <IllustrationGalleryPreview slug={item.slug} />
        </div>
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 px-3 pt-3 pb-2">
          <h2 className="min-w-0 text-sm font-medium tracking-tight">
            <Link
              href={`/illustrations/${item.slug}`}
              className="inline-flex items-center gap-1.5 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {item.title}
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 shrink-0 text-muted-foreground"
              />
            </Link>
          </h2>
          <div
            aria-label={`${item.title} actions`}
            role="group"
            className="flex shrink-0 items-center gap-1 rounded-full border border-border bg-background p-1 group-focus-within/illustration:opacity-100 group-hover/illustration:opacity-100 motion-safe:transition-opacity motion-safe:duration-150 [@media(hover:hover)_and_(pointer:fine)]:opacity-0"
          >
            <Drawer.Trigger asChild>
              <button
                type="button"
                aria-label={`View code: ${item.title}`}
                title="View code"
                className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
              >
                <Code2 aria-hidden="true" className="size-4" />
              </button>
            </Drawer.Trigger>
            <button
              type="button"
              aria-label={`Copy install command: ${item.title}`}
              title={`Copy ${manager} install command`}
              onClick={() => void copy("cli")}
              className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11"
            >
              {feedback?.kind === "cli" && feedback.success ? (
                <Check aria-hidden="true" className="size-4" />
              ) : (
                <Terminal aria-hidden="true" className="size-4" />
              )}
            </button>
            <button
              type="button"
              disabled={loading}
              aria-label={`Copy prompt: ${item.title}`}
              title="Copy prompt for AI"
              onClick={() => void copy("prompt")}
              className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-50 pointer-coarse:size-11"
            >
              {feedback?.kind === "prompt" && feedback.success ? (
                <Check aria-hidden="true" className="size-4" />
              ) : (
                <Copy aria-hidden="true" className="size-4" />
              )}
            </button>
          </div>
        </div>
        <p className="px-3 text-xs leading-5 text-muted-foreground">
          {item.description}
        </p>
        <p
          role="status"
          className="min-h-5 px-3 pt-1 pb-1 text-xs leading-5 text-muted-foreground"
        >
          {feedback?.message ??
            (!open && error
              ? error
              : loading && !open
                ? "Preparing prompt…"
                : "")}
        </p>
      </article>
      <IllustrationSourceDrawer
        slug={item.slug}
        title={item.title}
        usage={item.usage}
        source={source}
        loading={loading}
        error={error}
        onRetry={() => void loadSource()}
      />
    </Drawer.Root>
  );
}

export function IllustrationGallery({
  items,
}: {
  items: IllustrationGalleryItem[];
}) {
  return (
    <div
      aria-label="Illustration gallery"
      className="grid grid-cols-1 items-stretch gap-2 @min-[36rem]:grid-cols-2 @min-[70rem]:grid-cols-6"
    >
      {items.map((item) => (
        <IllustrationCard key={item.slug} item={item} />
      ))}
    </div>
  );
}
