"use client";

import { useId, useState } from "react";

import { Button } from "@/registry/components/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
} from "@/registry/components/combobox";
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/components/field";
import { Radio, RadioGroup } from "@/registry/components/radio-group";
import { Textarea } from "@/registry/components/textarea";

type Reviewer = { id: string; name: string };
const reviewers: Reviewer[] = [
  { id: "alex", name: "Alex Morgan" },
  { id: "jules", name: "Jules Park" },
];
const items = reviewers.map((value) => ({ value, label: value.name }));

export default function ProjectReview() {
  const id = useId();
  const [access, setAccess] = useState<"private" | "workspace" | null>(
    "private",
  );
  const [selected, setSelected] = useState<Reviewer[]>([reviewers[0]]);
  const [submitted, setSubmitted] = useState<
    [string, FormDataEntryValue][] | null
  >(null);
  return (
    <main className="mx-auto flex max-w-lg flex-col gap-6 p-6">
      <h1 className="text-xl font-semibold">Project review</h1>
      <form
        onReset={() => {
          setAccess("private");
          setSelected([reviewers[0]]);
          setSubmitted(null);
        }}
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted([...new FormData(event.currentTarget).entries()]);
        }}
      >
        <FieldGroup>
          <Field name="notes">
            <FieldLabel>Review notes</FieldLabel>
            <Textarea required defaultValue="Ready for review." />
            <FieldDescription>
              Include the changes reviewers should focus on.
            </FieldDescription>
          </Field>
          <FieldSet>
            <FieldLegend id={id}>Project access</FieldLegend>
            <RadioGroup
              name="access"
              aria-labelledby={id}
              value={access}
              onValueChange={setAccess}
            >
              <label className="flex min-h-11 items-center gap-3 text-[13px]">
                <Radio value="private" />
                Private
              </label>
              <label className="flex min-h-11 items-center gap-3 text-[13px]">
                <Radio value="workspace" />
                Workspace
              </label>
            </RadioGroup>
          </FieldSet>
          <Field>
            <FieldLabel>Reviewers</FieldLabel>
            <Combobox<Reviewer, true>
              multiple
              name="reviewers"
              items={items}
              value={selected}
              onValueChange={setSelected}
              itemToValue={(person) => person.id}
              itemToLabel={(person) => person.name}
            >
              <ComboboxInput placeholder="Find reviewers…" />
              <ComboboxContent sideOffset={6}>
                <ComboboxEmpty>No reviewers found.</ComboboxEmpty>
                <ComboboxList>
                  {(state) =>
                    state.items
                      .filter(
                        (entry) =>
                          typeof entry !== "string" && "value" in entry,
                      )
                      .map((item) => (
                        <ComboboxItem
                          key={item.label}
                          value={item.value}
                          label={item.label}
                        >
                          {item.label}
                        </ComboboxItem>
                      ))
                  }
                </ComboboxList>
              </ComboboxContent>
              <p className="text-[13px] text-muted-foreground">
                Selected: <ComboboxValue />
              </p>
            </Combobox>
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button type="submit">Save review</Button>
            <Button type="reset" variant="outline">
              Reset
            </Button>
          </div>
          {submitted && (
            <output
              aria-label="Submitted values"
              className="text-xs whitespace-pre-wrap"
            >
              {JSON.stringify(submitted, null, 2)}
            </output>
          )}
        </FieldGroup>
      </form>
    </main>
  );
}
