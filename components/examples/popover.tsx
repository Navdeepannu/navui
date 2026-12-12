"use client";

import { SlidersHorizontalIcon } from "lucide-react";

import { Button } from "@/registry/components/button";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/registry/components/field";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/components/popover";
import { Switch } from "@/registry/components/switch";

export default function DisplayPreferences() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        <SlidersHorizontalIcon aria-hidden="true" />
        Display preferences
      </PopoverTrigger>
      <PopoverContent keepMounted>
        <div className="flex flex-col gap-1">
          <PopoverTitle>Display preferences</PopoverTitle>
          <PopoverDescription>
            Choose what appears in your project list.
          </PopoverDescription>
        </div>
        <FieldGroup>
          <Field className="flex-row items-center justify-between">
            <div className="flex min-w-0 flex-col gap-1">
              <FieldLabel>Project icons</FieldLabel>
              <FieldDescription>
                Identify projects at a glance.
              </FieldDescription>
            </div>
            <Switch defaultChecked />
          </Field>
          <Field className="flex-row items-center justify-between">
            <div className="flex min-w-0 flex-col gap-1">
              <FieldLabel>Archived projects</FieldLabel>
              <FieldDescription>Include completed work.</FieldDescription>
            </div>
            <Switch />
          </Field>
        </FieldGroup>
      </PopoverContent>
    </Popover>
  );
}
