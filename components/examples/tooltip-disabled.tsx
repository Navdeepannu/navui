"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import { Field, FieldGroup, FieldLabel } from "@/registry/components/field";
import { Input } from "@/registry/components/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/components/tooltip";

export default function DisabledPublish() {
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState("");
  const blocked = !title.trim();
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel>Draft title</FieldLabel>
        <Input
          value={title}
          onValueChange={setTitle}
          placeholder="Name your draft"
        />
      </Field>
      <Tooltip disabled={!blocked} type="description">
        <TooltipTrigger
          render={
            <Button
              className="self-start"
              disabled={blocked}
              focusableWhenDisabled
              onClick={() => setStatus("Published in this local preview.")}
            />
          }
        >
          Publish draft
        </TooltipTrigger>
        <TooltipContent>
          Add a title before publishing this demo.
        </TooltipContent>
      </Tooltip>
      <p role="status" className="min-h-5 text-xs text-muted-foreground">
        {status}
      </p>
    </FieldGroup>
  );
}
