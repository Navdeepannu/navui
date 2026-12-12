"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/components/dialog";
import { Field, FieldError, FieldLabel } from "@/registry/components/field";
import { Input } from "@/registry/components/input";

export default function RenameProjectDialog() {
  const [name, setName] = useState("Launch dashboard");

  return (
    <div className="grid justify-items-center gap-2">
      <Dialog>
        <DialogTrigger render={<Button />}>Rename project</DialogTrigger>
        <DialogBackdrop />
        <DialogContent className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
            <DialogDescription>
              The new name will appear in your workspace.
            </DialogDescription>
          </DialogHeader>
          <form
            method="dialog"
            className="grid gap-4"
            onSubmit={(event) => {
              const value = new FormData(event.currentTarget).get("name");
              if (typeof value === "string") setName(value.trim());
            }}
          >
            <Field name="name">
              <FieldLabel>Project name</FieldLabel>
              <Input
                defaultValue={name}
                required
                pattern={String.raw`.*\S.*`}
              />
              <FieldError>Enter a project name.</FieldError>
            </Field>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>
                Cancel
              </DialogClose>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <p role="status" className="text-sm text-muted-foreground">
        Current project: {name}
      </p>
    </div>
  );
}
