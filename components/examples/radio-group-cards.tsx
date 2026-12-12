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
    value: "private",
    label: "Private project",
    description: "Only invited teammates have access.",
  },
  {
    value: "workspace",
    label: "Workspace project",
    description: "Everyone in your workspace can join.",
  },
];
export default function Example() {
  const id = useId();
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend id={id}>Project access</FieldLegend>
      <RadioGroup name="access" aria-labelledby={id} defaultValue="private">
        {options.map((option) => (
          <div
            key={option.value}
            className="relative rounded-lg border border-border p-4 has-data-checked:border-primary has-data-checked:bg-accent/40 motion-safe:transition-colors motion-safe:duration-150"
          >
            <Field>
              <div className="flex items-start gap-3">
                <Radio value={option.value} className="mt-0.5" />
                <div className="flex min-w-0 flex-col gap-1">
                  <FieldLabel className="after:absolute after:inset-0">
                    {option.label}
                  </FieldLabel>
                  <FieldDescription>{option.description}</FieldDescription>
                </div>
              </div>
            </Field>
          </div>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
