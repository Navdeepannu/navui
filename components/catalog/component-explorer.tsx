import Link from "next/link";

import {
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
} from "@/registry/components/collapsible";
import type { PreviewSource } from "@/registry/component-previews";
import type { GalleryPresentation } from "@/registry/types";

import { ComponentGallery } from "./component-gallery";

type ComponentSummary = {
  preview: PreviewSource;
  gallery?: GalleryPresentation;
  slug: string;
  title: string;
  description: string;
  custom?: boolean;
};

export function ComponentExplorer({
  items,
}: {
  items: readonly ComponentSummary[];
}) {
  const originals = items.filter((item) => item.custom);
  const primitives = items.filter((item) => !item.custom);
  const renderItems = (entries: readonly ComponentSummary[]) => (
    <ul className="grid gap-x-8 gap-y-3 @xl:grid-cols-2">
      {entries.map((item) => {
        const Heading = item.custom ? "h2" : "h3";
        return (
          <li key={item.slug}>
            <Link
              href={`/components/${item.slug}`}
              className="group flex h-full flex-col gap-2 rounded-lg border border-border px-5 py-5 outline-none hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:transition-colors"
            >
              <Heading className="text-base font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4">
                {item.title}
              </Heading>
              <p className="text-sm leading-6 text-muted-foreground">
                {item.description}
              </p>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="flex flex-col gap-10">
      <section
        id="custom-components"
        aria-label="Original components"
        hidden={!originals.length}
        className="scroll-mt-20"
      >
        <ComponentGallery
          items={originals}
          visibleSlugs={originals.map((item) => item.slug)}
        />
      </section>
      {primitives.length > 0 && (
        <Collapsible id="primitives" className="scroll-mt-20">
          <h2>
            <CollapsibleTrigger className="w-full">
              Primitives
            </CollapsibleTrigger>
          </h2>
          <CollapsiblePanel>
            <div className="flex flex-col gap-4 pt-3">
              <p className="text-sm leading-6 text-muted-foreground">
                Supporting references from the NavUI design system.
              </p>
              {renderItems(primitives)}
            </div>
          </CollapsiblePanel>
        </Collapsible>
      )}
      {!items.length && (
        <p className="py-8 text-sm text-muted-foreground">
          No components are available yet.
        </p>
      )}
    </div>
  );
}
