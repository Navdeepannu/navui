import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import {
  getCategoryIllustrations,
  type IllustrationCategory,
} from "@/registry/illustration-categories";
import { getBlockInstallCommands } from "@/registry/install";
import { LibraryHeading } from "@/components/library/library-heading";

import { IllustrationGallery } from "./illustration-gallery";

export function IllustrationCategoryPage({
  category,
}: {
  category: IllustrationCategory;
}) {
  const items = getCategoryIllustrations(category);
  return (
    <main className="w-full min-w-0 pb-6">
      <Link
        href="/illustrations"
        className="mb-5 inline-flex min-h-7 items-center gap-1.5 rounded-sm text-xs text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring pointer-coarse:min-h-11"
      >
        <ArrowLeft aria-hidden="true" className="size-3.5" />
        All categories
      </Link>
      <LibraryHeading title={category.name}>
        {category.description}
      </LibraryHeading>
      <p className="mt-2 mb-6 text-xs text-muted-foreground">
        {items.length} {items.length === 1 ? "illustration" : "illustrations"} ·
        Preview, install or copy the source.
      </p>
      <IllustrationGallery
        items={items.map((item) => ({
          slug: item.slug,
          title: item.title,
          description: item.description,
          usage: item.usage,
          commands: getBlockInstallCommands(item),
        }))}
      />
    </main>
  );
}
