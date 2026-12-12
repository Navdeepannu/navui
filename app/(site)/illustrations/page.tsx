import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { illustrationCatalog } from "@/registry/illustration-catalog";
import { IllustrationGalleryPreview } from "@/components/illustration-library/illustration-gallery-preview";
import { LibraryHeading } from "@/components/library/library-heading";

export const metadata: Metadata = {
  title: "Illustrations · NavUI",
  description:
    "Installable graphics for product stories, metrics, and interfaces.",
};

export default function IllustrationsPage() {
  const categories = new Map<string, (typeof illustrationCatalog)[number][]>();
  for (const item of illustrationCatalog) {
    const category = categories.get(item.category);
    if (category) category.push(item);
    else categories.set(item.category, [item]);
  }
  return (
    <main className="w-full min-w-0 pb-6">
      <LibraryHeading title="Illustrations">
        Reusable graphics for product features, data, and interfaces. Full
        compositions, ready to customize and install.
      </LibraryHeading>
      <div className="grid gap-12">
        {[...categories].map(([category, items]) => (
          <section
            key={category}
            id={category.toLowerCase().replaceAll(" ", "-")}
            className="scroll-mt-24"
          >
            <h2 className="mb-4 text-lg font-medium tracking-tight">
              {category}
            </h2>
            <div className="grid items-start gap-2 @min-[42rem]:grid-cols-2 @min-[90rem]:grid-cols-3">
              {items.map((item) => (
                <article
                  key={item.slug}
                  className="showcase-gallery-card self-start"
                >
                  <div className="showcase-gallery-preview flex min-h-72 items-center justify-center bg-background p-4 sm:p-8">
                    <IllustrationGalleryPreview slug={item.slug} />
                  </div>
                  <div className="border-t border-border p-4">
                    <h3>
                      <Link
                        href={`/illustrations/${item.slug}`}
                        className="flex items-center justify-between gap-3 rounded-sm text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                      >
                        {item.title}
                        <ArrowUpRight
                          aria-hidden="true"
                          className="size-4 shrink-0 text-muted-foreground"
                        />
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
