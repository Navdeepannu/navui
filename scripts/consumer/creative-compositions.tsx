"use client";

import { useState } from "react";

import { ReasoningTrail } from "@/registry/components/reasoning-trail";
import { RichTextEditor } from "@/registry/components/rich-text-editor";
import {
  SearchFilterBuilder,
  type SearchFilter,
} from "@/registry/components/search-filter-builder";

export default function CreativeCompositions() {
  const [filters, setFilters] = useState<SearchFilter[]>([]);
  return (
    <main>
      <h1>Independent creative compositions</h1>
      <RichTextEditor defaultValue="Select text to format" />
      <SearchFilterBuilder
        fields={[
          { value: "status", label: "Status", options: ["Open", "Done"] },
        ]}
        value={filters}
        onValueChange={setFilters}
      />
      <ReasoningTrail
        steps={[
          {
            id: "review",
            title: "Review source",
            status: "running",
            detail: "Inspect the provided files.",
          },
        ]}
      />
    </main>
  );
}
