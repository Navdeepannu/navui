"use client";

import { useId } from "react";

import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/components/field";
import { Radio, RadioGroup } from "@/registry/components/radio-group";

const options = [
  {
    value: "all",
    label: "All activity",
    description: "Every update in your projects.",
  },
  {
    value: "mentions",
    label: "Mentions only",
    description: "Only when someone needs your attention.",
  },
  {
    value: "none",
    label: "Pause notifications",
    description: "You can still catch up in your inbox.",
  },
];
export default function Example() {
  const id = useId();
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend id={id}>Email notifications</FieldLegend>
      <RadioGroup
        name="notifications"
        aria-labelledby={id}
        defaultValue="mentions"
      >
        {options.map((option) => (
          <Field key={option.value}>
            <div className="flex items-start gap-3 py-1.5">
              <Radio value={option.value} className="mt-0.5" />
              <div className="flex min-w-0 flex-col gap-1">
                <FieldLabel>{option.label}</FieldLabel>
                <FieldDescription>{option.description}</FieldDescription>
              </div>
            </div>
          </Field>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
