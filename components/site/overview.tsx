import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowUpRight } from "lucide-react";

import { getBlockPreviewEstimate } from "@/registry/block-preview-estimates";
import { blockCatalog } from "@/registry/catalog";
import { pageCatalog } from "@/registry/page-catalog";
import { BlockPreviewFrame } from "@/components/blocks/block-preview-frame";
import { Logo } from "@/components/site/logo";

import { OverviewPreview } from "./overview-preview";

function ShowcaseTile({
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
      aria-label={title}
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-border bg-background",
        className,
      )}
    >
      <div className="relative flex min-h-0 min-w-0 flex-1 items-center justify-center">
        {children}
      </div>
      <Link
        href={href}
        className="flex min-h-10 shrink-0 items-center justify-between gap-3 rounded-b-xl px-4 py-2 text-xs text-muted-foreground transition-colors outline-none hover:bg-muted/40 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset motion-reduce:transition-none"
      >
        {title}
        <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0" />
      </Link>
    </article>
  );
}

function LiveBlock({
  logicalId,
  className,
}: {
  logicalId: string;
  className?: string;
}) {
  const block = blockCatalog.find(
    (item) => item.logicalId === logicalId && item.status === "published",
  );
  if (!block) return null;
  return (
    <ShowcaseTile
      title={block.canonicalTitle}
      href={`/blocks/${block.designSystem}/${block.category}#${block.logicalId}`}
      className={className}
    >
      <div className="w-full min-w-0 overflow-hidden rounded-t-xl">
        <BlockPreviewFrame
          blockId={block.id}
          previewPath={`/preview/${block.designSystem}/${block.canonicalSlug}`}
          title={block.canonicalTitle}
          reloadKey={0}
          width="full"
          embedded
          previewEstimate={getBlockPreviewEstimate(block)}
        />
      </div>
    </ShowcaseTile>
  );
}

export function Overview() {
  const page = pageCatalog.find(
    (item) => item.slug === "customer-story-one" && item.status === "published",
  );
  return (
    <main
      aria-label="NavUI library showcase"
      className="@container mx-auto w-full max-w-[96rem] min-w-0 px-3 py-3 sm:px-4 sm:py-4 lg:px-5"
    >
      <header className="mb-5 px-1 pt-3 sm:mb-6 sm:pt-4">
        <h1 className="text-2xl font-medium tracking-tight sm:text-3xl">
          A library of considered details.
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Thoughtfully crafted components, blocks, illustrations, and pages.
          Explore them live, then make them yours.
        </p>
      </header>
      <section
        aria-label="Live blocks, pages, and components"
        className="grid items-stretch gap-3 @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3"
      >
        <ShowcaseTile
          title="Rich Text Editor"
          href="/components/rich-text-editor"
          className="@min-[40rem]:col-span-2"
        >
          <OverviewPreview id="editor" className="min-h-64" />
        </ShowcaseTile>
        <ShowcaseTile
          title="Magnetic Button"
          href="/components/magnetic-button"
        >
          <OverviewPreview id="magnetic" className="min-h-64" />
        </ShowcaseTile>
        <LiveBlock logicalId="integration-one" />
        <ShowcaseTile
          title="NavUI"
          href="/brand"
          className="bg-muted/20 @min-[40rem]:col-span-2 @min-[64rem]:col-span-1"
        >
          <div className="flex min-h-96 w-full flex-col items-center justify-center gap-6 px-5 py-10">
            <Logo aria-label="NavUI" className="h-auto w-36 max-w-full" />
            <OverviewPreview id="orb" className="min-h-56 p-0!" />
          </div>
        </ShowcaseTile>
        {page && (
          <ShowcaseTile
            title={`${page.title} · Pages`}
            href={`/pages/${page.category}/${page.slug}`}
            className="@min-[40rem]:col-span-2 @min-[64rem]:col-span-1"
          >
            <div className="w-full min-w-0 overflow-hidden rounded-t-xl">
              <BlockPreviewFrame
                blockId={page.id}
                previewPath={`/preview/pages/${page.designSystem}/${page.slug}`}
                title={page.title}
                reloadKey={0}
                width="full"
                embedded
              />
            </div>
          </ShowcaseTile>
        )}
        <ShowcaseTile
          title="Contribution Graph"
          href="/components/contribution-graph"
        >
          <OverviewPreview id="contributions" className="min-h-64" />
        </ShowcaseTile>
        <ShowcaseTile title="Rail Nav" href="/components/rail-nav">
          <OverviewPreview id="rail" className="min-h-64" />
        </ShowcaseTile>
        <ShowcaseTile
          title="Animated Numbers"
          href="/components/animated-numbers"
          className="@min-[40rem]:col-span-2 @min-[64rem]:col-span-1"
        >
          <OverviewPreview id="numbers" className="min-h-64" />
        </ShowcaseTile>
      </section>
      <section
        aria-label="Illustrations"
        className="mt-3 grid items-stretch gap-3 @min-[40rem]:grid-cols-2 @min-[64rem]:grid-cols-3"
      >
        <ShowcaseTile
          title="Connection Knot"
          href="/illustrations/connection-knot"
        >
          <OverviewPreview id="knot" className="min-h-64" />
        </ShowcaseTile>
        <ShowcaseTile title="Dotted Globe" href="/illustrations/globe">
          <OverviewPreview id="globe" className="min-h-64" />
        </ShowcaseTile>
        <ShowcaseTile
          title="Brand Connection"
          href="/illustrations/brand-connection"
          className="@min-[40rem]:col-span-2 @min-[64rem]:col-span-1"
        >
          <OverviewPreview id="connection" className="min-h-64" />
        </ShowcaseTile>
      </section>
    </main>
  );
}
