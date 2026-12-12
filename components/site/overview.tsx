import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowUpRight } from "lucide-react";

import { BlockThumbnail } from "@/components/blocks/block-thumbnail";

import { OverviewPreview, type OverviewPreviewId } from "./overview-preview";

function Tile({
  title,
  href,
  children,
  className,
}: {
  title: string;
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "flex min-w-0 flex-col rounded-2xl border bg-background",
        className,
      )}
    >
      <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center">
        {children}
      </div>
      <h2>
        <Link
          href={href}
          className="flex min-h-12 items-center justify-between gap-3 rounded-b-2xl px-5 py-3 text-[13px] text-muted-foreground outline-none hover:bg-muted/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        >
          {title}
          <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
        </Link>
      </h2>
    </article>
  );
}

const tiles: {
  id: OverviewPreviewId;
  title: string;
  href: string;
  className?: string;
}[] = [
  {
    id: "numbers",
    title: "Animated Numbers",
    href: "/components/animated-numbers",
  },
  {
    id: "knot",
    title: "Connection Knot",
    href: "/illustrations/connection-knot",
  },
  {
    id: "editor",
    title: "Rich Text Editor",
    href: "/components/rich-text-editor",
    className: "@min-[42rem]:col-span-2",
  },
  { id: "magnetic", title: "Explore creative components", href: "/components" },
  {
    id: "contributions",
    title: "Contribution Graph",
    href: "/components/contribution-graph",
    className: "@min-[42rem]:col-span-2",
  },
  { id: "orb", title: "Particle Orb · Brand experiments", href: "/brand" },
  {
    id: "connection",
    title: "Brand Connection",
    href: "/illustrations/brand-connection",
    className: "@min-[42rem]:col-span-2",
  },
  {
    id: "ascii",
    title: "ASCII illustration · Security One",
    href: "/pages/security/security-one",
  },
];

export function Overview() {
  return (
    <main className="@container mx-auto w-full max-w-[100rem] min-w-0 px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium tracking-tight">
            A library of considered details.
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
            Original components, reusable sections, illustrations and complete
            pages. Explore the work, then make it yours.
          </p>
        </div>
        <Link
          href="/design-system"
          className="rounded-sm text-sm underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Built on a shared foundation
        </Link>
      </header>
      <div className="grid items-stretch gap-2 @min-[42rem]:grid-cols-2 @min-[68rem]:grid-cols-3">
        {tiles.map((tile) => (
          <Tile
            key={tile.id}
            title={tile.title}
            href={tile.href}
            className={tile.className}
          >
            <OverviewPreview id={tile.id} />
          </Tile>
        ))}
        <Tile title="Explore Blocks" href="/blocks/base">
          <div
            className="relative aspect-16/10 w-full overflow-hidden rounded-t-2xl"
            aria-hidden="true"
            inert
          >
            <BlockThumbnail
              path="/preview/thumbnails/base/header-three"
              title="Header Three"
            />
          </div>
        </Tile>
        <Tile title="Explore complete Pages" href="/pages">
          <div
            className="relative aspect-4/5 w-full overflow-hidden rounded-t-2xl"
            aria-hidden="true"
            inert
          >
            <BlockThumbnail
              path="/preview/pages/thumbnails/base/customer-story-one"
              title="Customer Story One"
            />
          </div>
        </Tile>
      </div>
    </main>
  );
}
