"use client";

import { CheckIcon } from "lucide-react";

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
} from "@/registry/components/combobox";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/registry/components/field";

const options = [
  { value: "alex", label: "Alex Morgan" },
  { value: "sam", label: "Sam Rivera (unavailable)", disabled: true },
  { value: "jules", label: "Jules Park" },
];
export default function Example() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field invalid>
        <FieldLabel>Assignee</FieldLabel>
        <Combobox items={options} name="assignee">
          <ComboboxInput placeholder="Find a teammate…" />
          <ComboboxContent sideOffset={6}>
            <ComboboxEmpty>No teammates found. Try another name.</ComboboxEmpty>
            <ComboboxList>
              {(state) =>
                state.items
                  .filter(
                    (entry) => typeof entry !== "string" && "value" in entry,
                  )
                  .map((option) => (
                    <ComboboxItem key={String(option.value)} {...option}>
                      {option.label}
                      <ComboboxItemIndicator keepMounted>
                        <CheckIcon aria-hidden="true" />
                      </ComboboxItemIndicator>
                    </ComboboxItem>
                  ))
              }
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <FieldError match>
          Choose an available teammate before continuing.
        </FieldError>
      </Field>
      <Field disabled>
        <FieldLabel>Archived workspace</FieldLabel>
        <Combobox items={["Studio"]} defaultValue="Studio" disabled>
          <ComboboxInput />
        </Combobox>
      </Field>
      <Field>
        <FieldLabel>Billing workspace</FieldLabel>
        <Combobox items={["Studio"]} defaultValue="Studio" readOnly>
          <ComboboxInput />
        </Combobox>
      </Field>
    </FieldGroup>
  );
}
