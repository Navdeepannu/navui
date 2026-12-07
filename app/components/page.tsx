import type { Metadata } from "next";
import { ComponentExplorer } from "@/components/catalog/component-explorer";
import { componentCatalog, isDiscoverableComponent } from "@/registry/catalog";

export const metadata: Metadata = {
  title: "Components · NavUI",
  description:
    "Original React components with distinctive interactions, purposeful motion, accessible behavior, and registry installation.",
};

export default function ComponentsPage() {
  return (
    <main className="flex min-w-0 w-full flex-col gap-6 pb-12">
      <header className="flex max-w-2xl flex-col gap-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Components
        </h1>
        <p className="text-base leading-7 text-muted-foreground">
          Original React components with thoughtful details and distinctive
          interactions. Try the preview, inspect the source, and make it your own.
        </p>
      </header>
      <ComponentExplorer
        items={componentCatalog
          .filter(isDiscoverableComponent)
          .map(({ slug, title, description, category, tags, ...item }) => ({
            slug,
            title,
            description,
            category,
            tags,
            custom: "collection" in item && item.collection === "custom",
            preview: item.preview,
            gallery: "gallery" in item ? item.gallery : undefined,
          }))}
      />
    </main>
  );
}
