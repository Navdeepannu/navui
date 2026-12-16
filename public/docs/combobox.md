# Combobox

Search an option collection and select one or several values.

Documentation: https://navui.dev/components/combobox

Registry: https://navui.dev/r/combobox.json

Preview: https://navui.dev/preview/components/combobox

Implementation: ui-sdk; collection: primitive; design system: shared.

## Installation

```sh

pnpm dlx shadcn@latest add @navui/combobox

```

## Usage

"use client";
import {
  Combobox,
  ComboboxLabel,
  ComboboxInput,
  ComboboxTrigger,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxList,
  ComboboxItem,
  ComboboxItemIndicator,
} from "@/components/navui/combobox";
import { CheckIcon, ChevronDownIcon } from "lucide-react";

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


## Dependencies

@ui-sdk/core@0.1.0-beta.17, @ui-sdk/react@0.1.0-beta.17, cn

Name the input with ComboboxLabel or FieldLabel. Install NavUI Field and Lucide icons for the composed examples.

Pass items to the root for server-rendered labels, then render styled ComboboxItem parts from the list’s filtered state.items. Items, filtering, focus, selection, and popup presence belong to UI SDK.

Arrow keys move through enabled options; Enter selects and Escape closes. Multiple selection supports chips and keyboard removal.

## Customization

Preserve semantic theme tokens, responsive layout, accessible names, keyboard behavior and reduced-motion support. Retrieve the registry JSON for exact source and installation targets.

## Access and licensing

Publicly available. No repository-wide license is declared; confirm usage permissions with the author before redistribution.
