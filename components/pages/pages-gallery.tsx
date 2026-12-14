import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty";
import { pageCatalog } from "@/registry/page-catalog";
import {
  pageCategories,
  type PageCategoryId,
} from "@/registry/page-categories";
import { BlockThumbnail } from "@/components/blocks/block-thumbnail";
import { LibraryHeading } from "@/components/library/library-heading";

export function PagesGallery({
  category,
  designSystem = "base",
}: {
  category?: PageCategoryId;
  designSystem?: "base" | "pro";
}) {
  const name = pageCategories.find((item) => item.id === category)?.name;
  const allPages = pageCatalog.filter(
    (item) =>
      item.status === "published" && (!category || item.category === category),
  );
  const pages = allPages.filter((item) => item.designSystem === designSystem);
  return (
    <main className="w-full min-w-0 pb-6">
      <LibraryHeading title={name ?? "Pages"}>
        Complete website experiences, built on the same foundation as our
        components, blocks and illustrations.
      </LibraryHeading>
      <div
        hidden={!pages.length}
        className="mt-5 grid gap-2 @min-[44rem]:grid-cols-2 @min-[90rem]:grid-cols-3"
      >
        {allPages.map((page) => (
          <article
            key={page.id}
            hidden={page.designSystem !== designSystem}
            className="flex h-full min-w-0 flex-col rounded-2xl bg-muted/70 shadow-sm ring-1 ring-foreground/10 focus-within:ring-ring/60 hover:bg-muted hover:ring-foreground/20 hover:focus-within:ring-foreground/20 motion-safe:transition-[box-shadow,background-color] motion-safe:duration-150 dark:bg-accent dark:hover:bg-accent"
          >
            <Link
              href={`/pages/${page.category}/${page.slug}${page.designSystem === "pro" ? "?designSystem=pro" : ""}`}
              className="flex min-w-0 flex-1 flex-col rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <div
                className="relative aspect-4/5 min-w-0 overflow-hidden rounded-2xl bg-background"
                aria-hidden="true"
                inert
              >
                <BlockThumbnail
                  path={`/preview/pages/thumbnails/${page.designSystem}/${page.slug}`}
                  title={page.title}
                />
              </div>
              <div className="flex min-h-12 flex-wrap items-center gap-3 rounded-b-2xl px-4 py-3 text-sm font-medium tracking-tight">
                <h2 className="me-auto text-sm font-medium">{page.title}</h2>
                <Badge variant="secondary">
                  {page.designSystem === "base" ? "Base" : "Pro"}
                </Badge>
              </div>
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 pb-4 text-xs text-muted-foreground">
              <span>
                {pageCategories.find((item) => item.id === page.category)?.name}
              </span>
              <Link
                href={`/preview/pages/${page.designSystem}/${page.slug}`}
                className="rounded-sm underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                Full-page preview
              </Link>
            </div>
          </article>
        ))}
      </div>
      {!pages.length && (
        <Empty className="mt-6 min-h-80 border">
          <EmptyHeader>
            <EmptyTitle>
              {designSystem === "pro"
                ? "No published Pro pages yet"
                : "No published pages in this category yet"}
            </EmptyTitle>
            <EmptyDescription>
              Only implemented pages appear in the library.{" "}
              <Link href="/pages" className="underline underline-offset-4">
                Browse available Base pages
              </Link>
              .
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      )}
    </main>
  );
}
