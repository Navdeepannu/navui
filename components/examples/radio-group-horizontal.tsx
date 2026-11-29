"use client";
import { Radio, RadioGroup } from "@/registry/components/radio-group";
import { FieldSet, FieldLegend } from "@/registry/components/field";
import { useId } from "react";

export default function Example() {
  const id = useId();
  return (
    <FieldSet className="w-full max-w-sm">
      <FieldLegend id={id}>Appearance</FieldLegend>
      <RadioGroup
        name="appearance"
        aria-labelledby={id}
        defaultValue="System"
        className="flex flex-wrap"
      >
        {["Light", "Dark", "System"].map((value) => (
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
