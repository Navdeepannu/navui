"use client";

import { useState } from "react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";

import { Button } from "@/registry/components/button";
import { Checkbox } from "@/registry/components/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/components/field";
import { Input } from "@/registry/components/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue,
} from "@/registry/components/select";
import { Switch } from "@/registry/components/switch";

const frequencies = ["Weekly", "Monthly"];

export default function ReportSettingsForm() {
  const [feedback, setFeedback] = useState("");

  return (
    <form
      aria-label="Report settings"
      className="w-full max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const { project, email, frequency } = Object.fromEntries(data);
        const delivery = data.has("delivery")
          ? `${frequency} delivery to ${email}.`
          : "Automatic delivery is off.";
        const history = data.has("history")
          ? "Deployment history is included."
          : "Deployment history is excluded.";
        setFeedback(
          `Settings saved for “${project}” in this preview. ${delivery} ${history}`,
        );
      }}
      onReset={() => setFeedback("")}
    >
      <FieldGroup>
        <Field name="project">
          <FieldLabel>Project name</FieldLabel>
          <Input required defaultValue="Launch dashboard" />
          <FieldError match="valueMissing">Enter a project name.</FieldError>
        </Field>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
          <Field name="email">
            <FieldLabel>Report email</FieldLabel>
            <Input
              type="email"
              autoComplete="email"
              required
              placeholder="you@example.com"
            />
            <FieldDescription>
              Activity reports go to this address.
            </FieldDescription>
            <FieldError match="valueMissing">Enter a report email.</FieldError>
            <FieldError match="typeMismatch">
              Enter a complete email address.
            </FieldError>
          </Field>
          <Field name="frequency">
            <FieldLabel>Frequency</FieldLabel>
            <Select items={frequencies} defaultValue="Weekly">
              <SelectTrigger>
                <SelectValue />
                <ChevronDownIcon aria-hidden="true" />
              </SelectTrigger>
              <SelectContent sideOffset={4}>
                <SelectGroup>
                  {frequencies.map((frequency) => (
                    <SelectItem key={frequency} value={frequency}>
                      {frequency}
                      <SelectItemIndicator>
                        <CheckIcon aria-hidden="true" />
                      </SelectItemIndicator>
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </div>
        <FieldSet className="gap-1 border-t border-border pt-2">
          <FieldLegend className="mb-0 pe-3 text-sm">
            Report preferences
          </FieldLegend>
          <Field
            name="history"
            className="min-h-8 flex-row items-center gap-3 pointer-coarse:min-h-11"
          >
            <Checkbox defaultChecked />
            <FieldLabel>Include deployment history</FieldLabel>
          </Field>
          <Field
            name="delivery"
            className="min-h-11 flex-row items-center justify-between gap-4"
          >
            <div className="grid gap-0.5">
              <FieldLabel>Send reports automatically</FieldLabel>
              <FieldDescription>
                Email each report at the chosen frequency.
              </FieldDescription>
            </div>
            <Switch defaultChecked />
          </Field>
        </FieldSet>
        <div className="flex flex-wrap gap-2">
          <Button type="submit">Save settings</Button>
          <Button type="reset" variant="outline">
            Reset
          </Button>
        </div>
        <p
          role="status"
          className="min-h-5 text-sm wrap-anywhere text-muted-foreground"
        >
          {feedback}
        </p>
      </FieldGroup>
    </form>
  );
}
