"use client";

import { useId } from "react";

import { FieldLegend, FieldSet } from "@/registry/components/field";
import { Radio, RadioGroup } from "@/registry/components/radio-group";

export default function Example() {
  const id = useId();
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend id={id}>Notification frequency</FieldLegend>
      <RadioGroup name="frequency" aria-labelledby={id} defaultValue="Daily">
        {["Instant", "Daily", "Weekly"].map((value) => (
          <label
            key={value}
            className="flex min-h-11 w-fit items-center gap-3 text-[13px]"
          >
            <Radio value={value} />
            {value}
          </label>
        ))}
      </RadioGroup>
    </FieldSet>
  );
}
