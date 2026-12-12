"use client";

import { useState } from "react";

import {
  SearchFilterBuilder,
  type SearchFilter,
  type SearchFilterField,
} from "@/registry/components/search-filter-builder";

const fields: SearchFilterField[] = [
  {
    value: "status",
    label: "Status",
    options: ["In progress", "In review", "Done"],
  },
  { value: "owner", label: "Owner", options: ["Alex", "Jordan", "Sam"] },
];
const tasks = [
  {
    id: "DS-12",
    title: "Refine keyboard focus",
    status: "In progress",
    owner: "Alex",
  },
  {
    id: "DS-18",
    title: "Review compact controls",
    status: "In review",
    owner: "Jordan",
  },
  { id: "DS-24", title: "Document token roles", status: "Done", owner: "Sam" },
  {
    id: "DS-28",
    title: "Validate touch targets",
    status: "In progress",
    owner: "Sam",
  },
];
export default function SearchFilterBuilderExample() {
  const [filters, setFilters] = useState<SearchFilter[]>([
    { field: "status", value: "In progress" },
  ]);
  const results = tasks.filter((task) =>
    filters.every(
      (filter) =>
        (filter.field === "status" ? task.status : task.owner) === filter.value,
    ),
  );
  return (
    <div className="flex w-full max-w-xl flex-col gap-5">
      <header className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold">Design tasks</h2>
        <p className="font-mono text-xs text-muted-foreground">
          All conditions · AND
        </p>
      </header>
      <SearchFilterBuilder
        fields={fields}
        value={filters}
        onValueChange={setFilters}
      />
      <p role="status" className="text-xs text-muted-foreground">
        {results.length} matching {results.length === 1 ? "task" : "tasks"}
      </p>
      <ul className="divide-y divide-border rounded-lg border border-border bg-card text-card-foreground">
        {results.map((task) => (
          <li
            key={task.id}
            className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3"
          >
            <span className="font-mono text-xs text-muted-foreground">
              {task.id}
            </span>
            <span className="min-w-0 flex-1 text-sm">{task.title}</span>
            <span className="text-xs text-muted-foreground">{task.owner}</span>
          </li>
        ))}
        {!results.length && (
          <li className="p-5 text-sm text-muted-foreground">
            No tasks match. Remove a condition or clear all filters.
          </li>
        )}
      </ul>
    </div>
  );
}
