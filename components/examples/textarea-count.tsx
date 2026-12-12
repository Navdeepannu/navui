"use client";

import { useState } from "react";

import {
  Field,
  FieldDescription,
  FieldLabel,
} from "@/registry/components/field";
import { Textarea } from "@/registry/components/textarea";

export default function Example() {
  const [bio, setBio] = useState("I design useful tools for small teams.");
  return (
    <Field name="bio" className="w-full max-w-sm">
      <FieldLabel>Short bio</FieldLabel>
      <Textarea value={bio} onValueChange={setBio} maxLength={160} />
      <FieldDescription className="text-end">
        <span className="tabular-nums">{bio.length} / 160 characters</span>
      </FieldDescription>
    </Field>
  );
}
