"use client";

import { useState } from "react";
import Link from "next/link";
import { Field, FieldLabel } from "@/registry/components/field";
import { Collapsible, CollapsibleTrigger, CollapsiblePanel } from "@/registry/components/collapsible";
import { Input } from "@/registry/components/input";

import { ComponentGallery } from "./component-gallery";
import type { PreviewSource } from "@/registry/component-previews";
import type { GalleryPresentation } from "@/registry/types";

type ComponentSummary = {
  preview: PreviewSource;
  gallery?: GalleryPresentation;
  slug: string;
  title: string;
  description: string;
  category: string;
  tags: readonly string[];
  custom?: boolean;
};

export function ComponentExplorer({
  items,
}: {
  items: readonly ComponentSummary[];
}) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const matches = items.filter((item) =>
    [item.title, item.description, item.category, ...item.tags]
      .join(" ")
      .toLowerCase()
      .includes(search),
  );

  const allOriginals = items.filter(item => item.custom);
  const originals = matches.filter(item => item.custom);
  const primitives = matches.filter(item => !item.custom);
  const renderItems = (entries: readonly ComponentSummary[]) => (
    <ul className="grid gap-x-8 gap-y-3 @xl:grid-cols-2">
      {entries.map(item => {
        const Heading = item.custom ? "h2" : "h3";
        return <li key={item.slug}>
        <Link href={`/components/${item.slug}`} className="group flex h-full flex-col gap-2 rounded-lg border border-border px-5 py-5 outline-none motion-safe:transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
          <Heading className="text-base font-semibold tracking-tight group-hover:underline group-hover:underline-offset-4">{item.title}</Heading>
          <p className="text-sm leading-6 text-muted-foreground">{item.description}</p>
        </Link>
      </li>;
      })}
    </ul>
  );

  return (
    <div className="flex flex-col gap-5">
      <Field className="max-w-md">
        <FieldLabel>Search components</FieldLabel>
        <Input
          type="search"
          value={query}
          onValueChange={setQuery}
          placeholder="Search by name, use, or interaction…"
        />
      </Field>
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {originals.length} {originals.length === 1 ? "component" : "components"}
        {primitives.length > 0 && <> · {primitives.length} primitive {primitives.length === 1 ? "reference" : "references"}</>}
      </p>
      <div className="flex flex-col gap-10">
          <section id="custom-components" aria-label="Original components" hidden={!originals.length} className="scroll-mt-20">
            <ComponentGallery items={allOriginals} visibleSlugs={originals.map(item => item.slug)} />
          </section>
          {primitives.length > 0 && (
            <Collapsible key={search ? "search" : "browse"} defaultOpen={!!search} id="primitives" className="scroll-mt-20">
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
      </div>
      {!matches.length && (
        <p className="py-8 text-sm text-muted-foreground">
          No matching components. Try a shorter name or a different interaction.
        </p>
      )}
    </div>
  );
}
