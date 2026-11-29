"use client";

import { Radio, RadioGroup } from "@/registry/components/radio-group";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from "@/registry/components/field";

const options = ["Daily", "Weekly"];
export default function Example() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field invalid>
        <FieldLabel>Delivery preference</FieldLabel>
        <RadioGroup required name="delivery">
          {options.map((value) => (
            <label
              key={value}
              className="flex min-h-11 items-center gap-3 text-[13px]"
            >
              <Radio value={value} />
              {value}
            </label>
          ))}
        </RadioGroup>
        <FieldError match>Choose when you want to receive updates.</FieldError>
      </Field>
      <Field disabled>
        <FieldLabel>Archived schedule</FieldLabel>
        <RadioGroup disabled defaultValue="Daily">
          {options.map((value) => (
            <label
              key={value}
              className="flex min-h-11 items-center gap-3 text-[13px]"
            >
              <Radio value={value} />
              {value}
            </label>
          ))}
        </RadioGroup>
      </Field>
      <Field>
        <FieldLabel>Organization policy</FieldLabel>
        <RadioGroup readOnly defaultValue="Weekly">
          {options.map((value) => (
            <label
              key={value}
              className="flex min-h-11 items-center gap-3 text-[13px]"
            >
              <Radio value={value} />
              {value}
            </label>
          ))}
        </RadioGroup>
      </Field>
    </FieldGroup>
  );
}
