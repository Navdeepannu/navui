import type { Metadata } from "next";

import { componentCatalog, isDiscoverableComponent } from "@/registry/catalog";
import { ComponentExplorer } from "@/components/catalog/component-explorer";
import { LibraryHeading } from "@/components/library/library-heading";

export const metadata: Metadata = {
  title: "Components · NavUI",
  description:
    "Original React components with distinctive interactions, purposeful motion, accessible behavior, and registry installation.",
};

export default function ComponentsPage() {
  return (
    <main data-library-overview className="w-full min-w-0 pb-6">
      <LibraryHeading title="Components">
        Original React components with thoughtful details and distinctive
        interactions. Try the preview, inspect the source, and make it your own.
      </LibraryHeading>
      <ComponentExplorer
        items={componentCatalog
          .filter(isDiscoverableComponent)
          .map(({ slug, title, description, ...item }) => ({
            slug,
            title,
            description,
            custom: "collection" in item && item.collection === "custom",
            preview: item.preview,
            gallery: "gallery" in item ? item.gallery : undefined,
          }))}
      />
    </main>
  );
}
