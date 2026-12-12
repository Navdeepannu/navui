"use client";

import { useState } from "react";

import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/registry/components/field";
import { Switch } from "@/registry/components/switch";

export default function ActivityStatus() {
  const [visible, setVisible] = useState(true);

  return (
    <Field className="w-full max-w-sm flex-row items-center justify-between gap-4">
      <div className="grid gap-0.5">
        <FieldLabel>Show activity status</FieldLabel>
        <FieldDescription>
          {visible
            ? "Teammates can see when you’re active."
            : "Your activity status is hidden."}
        </FieldDescription>
      </div>
      <Switch checked={visible} onCheckedChange={setVisible} />
    </Field>
  );
}
