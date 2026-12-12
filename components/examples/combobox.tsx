"use client";

import { CheckIcon, ChevronDownIcon } from "lucide-react";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/registry/components/combobox";

const frameworks = [
  "Next.js",
  "Astro",
  "SvelteKit",
  "Nuxt",
  "React Router",
  "SolidStart",
];
export default function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Combobox items={frameworks} name="framework">
        <ComboboxLabel>Framework</ComboboxLabel>
        <div className="flex gap-2">
          <ComboboxInput placeholder="Search frameworks…" />
          <ComboboxTrigger aria-label="Show frameworks">
            <ChevronDownIcon aria-hidden="true" />
          </ComboboxTrigger>
        </div>
        <ComboboxContent sideOffset={6}>
          <ComboboxEmpty>No frameworks found.</ComboboxEmpty>
          <ComboboxList>
            {(state) =>
              state.items
                .filter((entry) => typeof entry === "string")
                .map((value) => (
                  <ComboboxItem key={value} value={value}>
                    {value}
                    <ComboboxItemIndicator keepMounted>
                      <CheckIcon aria-hidden="true" />
                    </ComboboxItemIndicator>
                  </ComboboxItem>
                ))
            }
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
