import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { BlockThumbnail } from "./block-thumbnail";

type BlockCategoryCardProps = {
  blockCount: number;
  categoryName: string;
  href: string;
  preview?: { path: string; title: string };
};

export function BlockCategoryCard({
  blockCount,
  categoryName,
  href,
  preview,
}: BlockCategoryCardProps) {
  return (
    <Link
      href={href}
      aria-label={`Browse ${categoryName}: ${blockCount} ${blockCount === 1 ? "block" : "blocks"}`}
      className="group block min-w-0 overflow-hidden rounded-lg border border-border bg-background outline-none motion-safe:transition-colors hover:border-foreground/25 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <div
        className="relative aspect-16/10 overflow-hidden bg-muted/30"
        aria-hidden="true"
        inert
      >
        {preview && (
          <BlockThumbnail path={preview.path} title={preview.title} />
        )}
      </div>
      <div className="flex items-center gap-3 px-3 py-3">
        <h2 className="min-w-0 flex-1 text-sm font-medium">{categoryName}</h2>
        <span className="text-xs tabular-nums text-muted-foreground">
          {blockCount} {blockCount === 1 ? "block" : "blocks"}
        </span>
        <ArrowUpRight
          aria-hidden="true"
          className="size-3.5 text-muted-foreground motion-safe:transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100"
        />
      </div>
    </Link>
  );
}
