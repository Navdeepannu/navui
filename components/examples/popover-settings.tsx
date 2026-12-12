"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import { Field, FieldGroup, FieldLabel } from "@/registry/components/field";
import { Input } from "@/registry/components/input";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/components/popover";

export default function EditProjectName() {
  const [name, setName] = useState("Component explorer");
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-[13px] text-muted-foreground">{name}</p>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="outline" />}>
          Rename project
        </PopoverTrigger>
        <PopoverContent>
          <div className="flex flex-col gap-1">
            <PopoverTitle>Project name</PopoverTitle>
            <PopoverDescription>
              Update the name in this preview.
            </PopoverDescription>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const next = new FormData(event.currentTarget).get("name");
              if (typeof next === "string" && next.trim()) {
                setName(next.trim());
                setOpen(false);
              }
            }}
          >
            <FieldGroup>
              <Field>
                <FieldLabel>Name</FieldLabel>
                <Input
                  name="name"
                  defaultValue={name}
                  required
                  maxLength={60}
                  pattern=".*\S.*"
                />
              </Field>
              <div className="flex flex-wrap justify-end gap-2">
                <PopoverClose render={<Button variant="ghost" />}>
                  Cancel
                </PopoverClose>
                <Button type="submit">Save name</Button>
              </div>
            </FieldGroup>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  );
}
