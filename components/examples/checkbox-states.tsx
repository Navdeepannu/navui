"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import { Checkbox } from "@/registry/components/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/components/field";

export default function ReviewReportRecipients() {
  const [feedback, setFeedback] = useState("");

  return (
    <form
      aria-label="Review report recipients"
      className="grid w-full max-w-sm gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        if (data.has("reviewed"))
          setFeedback("Recipients confirmed for this preview.");
      }}
      onReset={() => setFeedback("")}
    >
      <Field name="reviewed" className="flex-row items-start gap-3">
        <Checkbox className="mt-0.5" required value="yes" />
        <div className="grid gap-0.5">
          <FieldLabel>I reviewed the recipient list</FieldLabel>
          <FieldDescription>
            Confirm who should receive the next activity report.
          </FieldDescription>
          <FieldError match="valueMissing">
            Review the recipient list before continuing.
          </FieldError>
        </div>
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Confirm recipients</Button>
        <Button type="reset" variant="outline">
          Reset
        </Button>
      </div>
      <p role="status" className="min-h-5 text-[13px] text-muted-foreground">
        {feedback}
      </p>
    </form>
  );
}
