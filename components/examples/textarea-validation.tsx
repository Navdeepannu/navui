"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/registry/components/field";
import { Textarea } from "@/registry/components/textarea";

export default function Example() {
  const [value, setValue] = useState("");
  const [validated, setValidated] = useState(false);
  const invalid = validated && value.trim().length < 20;
  return (
    <form
      className="w-full max-w-sm"
      onSubmit={(event) => {
        event.preventDefault();
        setValidated(true);
      }}
    >
      <FieldGroup>
        <Field name="review" invalid={invalid}>
          <FieldLabel>Review</FieldLabel>
          <Textarea
            value={value}
            onValueChange={setValue}
            placeholder="What worked well, and what could improve?"
          />
          <FieldDescription>Write at least 20 characters.</FieldDescription>
          <FieldError match={invalid}>
            Add a little more detail before saving.
          </FieldError>
        </Field>
        <Button type="submit" className="w-fit">
          Validate review
        </Button>
        {validated && !invalid && (
          <p role="status" className="text-[13px] text-muted-foreground">
            Your review is ready to save.
          </p>
        )}
        <Field disabled>
          <FieldLabel>Archived note</FieldLabel>
          <Textarea defaultValue="This discussion is closed." />
        </Field>
        <Field>
          <FieldLabel>Reference note</FieldLabel>
          <Textarea
            readOnly
            defaultValue="Keep the original packaging for returns."
          />
        </Field>
      </FieldGroup>
    </form>
  );
}
