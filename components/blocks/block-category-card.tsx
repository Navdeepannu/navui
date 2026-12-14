"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Eye, Link2, MoreHorizontal } from "lucide-react";

import { Button } from "@/registry/components/button";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "@/registry/components/menu";

import { BlockThumbnail } from "./block-thumbnail";

type BlockCategoryCardProps = {
  hidden?: boolean;
  blockCount: number;
  categoryName: string;
  href: string;
  preview?: { path: string; title: string; estimatedHeight: number };
};

export function BlockCategoryCard({
  hidden,
  blockCount,
  categoryName,
  href,
  preview,
}: BlockCategoryCardProps) {
  const [copyStatus, setCopyStatus] = useState("");
  async function copyLink() {
    setCopyStatus("");
    try {
      await navigator.clipboard.writeText(
        new URL(href, window.location.origin).href,
      );
      setCopyStatus("Category link copied");
    } catch {
      setCopyStatus("Could not copy link. Try again.");
    }
  }
  return (
    <article
      hidden={hidden}
      data-block-category-card=""
      className="group relative flex h-auto min-w-0 flex-col rounded-2xl bg-muted/70 shadow-sm ring-1 ring-foreground/10 focus-within:ring-ring/60 hover:bg-muted hover:ring-foreground/20 hover:focus-within:ring-foreground/20 motion-safe:transition-[box-shadow,background-color] motion-safe:duration-150 dark:bg-accent dark:hover:bg-accent"
    >
      <Link
        href={href}
        aria-label={`Browse ${categoryName}: ${blockCount} ${blockCount === 1 ? "block" : "blocks"}`}
        className="flex min-w-0 flex-1 flex-col rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <div
          className="relative min-w-0 overflow-hidden rounded-2xl bg-background"
          aria-hidden="true"
          inert
        >
          {preview && (
            <BlockThumbnail
              path={preview.path}
              title={preview.title}
              estimatedHeight={preview.estimatedHeight}
            />
          )}
        </div>
        <div className="flex min-h-12 flex-1 items-center gap-3 rounded-b-2xl px-4 py-3 pe-12 text-sm font-medium tracking-tight">
          <h2 className="min-w-0 flex-1 text-sm font-medium">{categoryName}</h2>
          <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground tabular-nums">
            {blockCount} {blockCount === 1 ? "block" : "blocks"}
          </span>
        </div>
      </Link>
      <div className="absolute end-2 bottom-2 text-muted-foreground group-focus-within:opacity-100 group-hover:opacity-100 has-[[aria-expanded=true]]:opacity-100 motion-safe:transition-opacity [@media(hover:hover)_and_(pointer:fine)]:opacity-60">
        <Menu>
          <MenuTrigger
            aria-label={`${categoryName} category actions`}
            render={<Button variant="ghost" size="icon" />}
          >
            <MoreHorizontal aria-hidden="true" />
          </MenuTrigger>
          <MenuContent
            align="end"
            aria-label={`${categoryName} category actions`}
          >
            <MenuItem value="open" render={<Link href={href} />}>
              <Eye aria-hidden="true" /> Open category
            </MenuItem>
            <MenuItem
              value="new-tab"
              render={
                <a href={href} target="_blank" rel="noopener noreferrer" />
              }
            >
              <ArrowUpRight aria-hidden="true" /> Open category in a new tab
            </MenuItem>
            <MenuItem value="copy-link" onSelect={copyLink}>
              <Link2 aria-hidden="true" /> Copy category link
            </MenuItem>
          </MenuContent>
        </Menu>
      </div>
      <span className="sr-only" role="status">
        {copyStatus}
      </span>
    </article>
  );
}
