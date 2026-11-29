"use client";
import { useState } from "react";
import {
  Combobox,
  ComboboxLabel,
  ComboboxInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxList,
  ComboboxItem,
  ComboboxItemIndicator,
} from "@/registry/components/combobox";
import { CheckIcon } from "lucide-react";
import {
  ComboboxChips,
  ComboboxChip,
  ComboboxChipRemove,
} from "@/registry/components/combobox";
import { XIcon } from "lucide-react";

const labels = [
  "Design",
  "Engineering",
  "Research",
  "Documentation",
  "Accessibility",
];
export default function Example() {
  const [value, setValue] = useState<string[]>(["Design"]);
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Combobox
        multiple
        items={labels}
        name="labels"
        value={value}
        onValueChange={setValue}
      >
        <ComboboxLabel>Project labels</ComboboxLabel>
        <ComboboxChips>
          {value.map((label) => (
            <ComboboxChip key={label} value={label}>
              {label}
              <ComboboxChipRemove aria-label={`Remove ${label}`}>
                <XIcon aria-hidden="true" />
              </ComboboxChipRemove>
            </ComboboxChip>
          ))}
          <ComboboxInput
            className="w-auto flex-1 basis-28"
            placeholder="Add labels…"
          />
        </ComboboxChips>
        <ComboboxContent sideOffset={6}>
          <ComboboxEmpty>No labels found.</ComboboxEmpty>
          <ComboboxList>
            {(state) =>
              state.items
                .filter((entry) => typeof entry === "string")
                .map((label) => (
                  <ComboboxItem key={label} value={label}>
                    {label}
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
