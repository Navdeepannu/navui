import Link from "next/link";
import { cn } from "cn";

import { pageMetadata } from "@/lib/seo";

import {
  getCategoryIllustrations,
  illustrationCategories,
} from "@/registry/illustration-categories";
import { IllustrationGalleryPreview } from "@/components/illustration-library/illustration-gallery-preview";
import { LibraryHeading } from "@/components/library/library-heading";
import { PageData } from "@/components/seo/page-data";

export const metadata = pageMetadata("/illustrations", "Illustrations");

const totalIllustrations = illustrationCategories.reduce(
  (total, category) => total + getCategoryIllustrations(category).length,
  0,
);

export default function IllustrationsPage() {
  return (
    <>
      <PageData path="/illustrations" title="Illustrations" />
      <main className="w-full min-w-0 pb-6">
        <LibraryHeading title="Illustrations" count={totalIllustrations}>
          Graphics for product stories, data and interfaces. Choose a category
          to explore the collection.
        </LibraryHeading>
        <div
          aria-label="Illustration categories"
          className="mt-6 grid grid-cols-1 gap-2 @min-[36rem]:grid-cols-2 @min-[64rem]:grid-cols-3"
        >
          {illustrationCategories.map((category) => {
            const items = getCategoryIllustrations(category);
            if (!items.length) return null;
            return (
              <Link
                key={category.id}
                id={category.id}
                href={`/illustrations/${category.id}`}
                className={cn(
                  "group/category flex min-w-0 scroll-mt-6 flex-col rounded-2xl bg-muted/70 p-1.5 ring-1 ring-foreground/10 outline-none hover:shadow-sm focus-visible:ring-2 focus-visible:ring-ring dark:bg-accent",
                  category.id === "interface-illustrations" &&
                    "@min-[64rem]:col-span-2 @min-[64rem]:row-span-2",
                )}
              >
                <div
                  aria-hidden="true"
                  inert
                  className="flex min-h-64 flex-1 items-center justify-center overflow-hidden rounded-xl bg-background p-3"
                >
                  <IllustrationGalleryPreview slug={category.preview} />
                </div>
                <div className="flex items-end justify-between gap-4 px-3 py-3">
                  <div className="min-w-0">
                    <h2 className="text-sm font-medium tracking-tight">
                      {category.name}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {items.length}{" "}
                      {items.length === 1 ? "illustration" : "illustrations"}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </>
  );
}
