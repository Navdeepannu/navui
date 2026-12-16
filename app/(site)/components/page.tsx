import { pageMetadata } from "@/lib/seo";

import { componentCatalog, isDiscoverableComponent } from "@/registry/catalog";
import { ComponentExplorer } from "@/components/catalog/component-explorer";
import { LibraryHeading } from "@/components/library/library-heading";
import { PageData } from "@/components/seo/page-data";

export const metadata = pageMetadata("/components", "Components");

export default function ComponentsPage() {
  return (
    <>
      <PageData path="/components" title="Components" />
      <main data-library-overview className="w-full min-w-0 pb-6">
        <LibraryHeading title="Components">
          Original React components with thoughtful details and distinctive
          interactions. Try the preview, inspect the source, and make it your
          own.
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
    </>
  );
}
