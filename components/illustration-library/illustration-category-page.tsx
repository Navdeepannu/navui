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
    <main className="w-full min-w-0">
      <IllustrationGallery
        items={items.map((item) => ({
          slug: item.slug,
          title: item.title,
          description: item.description,
          usage: item.usage,
          commands: getBlockInstallCommands(item),
        }))}
      >
        <LibraryHeading title={category.name}>
          {category.description}
        </LibraryHeading>
      </IllustrationGallery>
    </main>
  );
}
