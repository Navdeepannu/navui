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

const regions = [
  "Africa/Cairo",
  "Africa/Johannesburg",
  "America/Argentina/Buenos_Aires",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Mexico_City",
  "America/New_York",
  "America/Sao_Paulo",
  "America/Toronto",
  "America/Vancouver",
  "Asia/Dubai",
  "Asia/Hong_Kong",
  "Asia/Kolkata",
  "Asia/Seoul",
  "Asia/Singapore",
  "Asia/Tokyo",
  "Australia/Melbourne",
  "Australia/Sydney",
  "Europe/Amsterdam",
  "Europe/Berlin",
  "Europe/Lisbon",
  "Europe/London",
  "Europe/Paris",
  "Pacific/Auckland",
  "Pacific/Honolulu",
];
export default function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <Combobox items={regions} defaultValue="America/Toronto" name="timezone">
        <ComboboxLabel>Time zone</ComboboxLabel>
        <div className="flex gap-2">
          <ComboboxInput placeholder="Search time zones…" />
          <ComboboxTrigger aria-label="Show time zones">
            <ChevronDownIcon aria-hidden="true" />
          </ComboboxTrigger>
        </div>
        <ComboboxContent sideOffset={6}>
          <ComboboxEmpty>No time zones found. Try a city name.</ComboboxEmpty>
          <ComboboxList>
            {(state) =>
              state.items
                .filter((entry) => typeof entry === "string")
                .map((value) => (
                  <ComboboxItem key={value} value={value}>
                    {value.replaceAll("_", " ")}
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
