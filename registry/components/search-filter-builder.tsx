"use client";

import { useRef, useState, type ComponentProps } from "react";
import { cn } from "cn";
import {
  CheckIcon,
  ChevronDownIcon,
  ListFilterIcon,
  PlusIcon,
  XIcon,
} from "lucide-react";

import { Button } from "./button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxList,
} from "./combobox";
import { Field, FieldLabel } from "./field";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "./popover";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

export type SearchFilter = { field: string; value: string };
export type SearchFilterField = {
  value: string;
  label: string;
  options: string[];
};
export type SearchFilterBuilderProps = Omit<
  ComponentProps<"div">,
  "onChange" | "children"
> & {
  fields: readonly SearchFilterField[];
  value: readonly SearchFilter[];
  onValueChange: (value: SearchFilter[]) => void;
  disabled?: boolean;
};

export function SearchFilterBuilder({
  fields,
  value,
  onValueChange,
  disabled,
  className,
  ...props
}: SearchFilterBuilderProps) {
  const addButton = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [fieldId, setFieldId] = useState(fields[0]?.value ?? "");
  const [choice, setChoice] = useState<string | null>(null);
  const field = fields.find((item) => item.value === fieldId) ?? fields[0];
  const duplicate = value.some(
    (item) => item.field === field?.value && item.value === choice,
  );
  const valid =
    field && choice !== null && field.options.includes(choice) && !duplicate;
  return (
    <div {...props} className={cn("flex min-w-0 flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            ref={addButton}
            render={
              <Button variant="outline" disabled={disabled || !fields.length} />
            }
          >
            <ListFilterIcon aria-hidden="true" /> Add filter
          </PopoverTrigger>
          <PopoverContent sideOffset={8} className="w-72">
            <PopoverTitle>Add a condition</PopoverTitle>
            <div className="mt-4 flex flex-col gap-4">
              <Field>
                <FieldLabel>Filter field</FieldLabel>
                <Select
                  disabled={disabled}
                  items={fields.map((item) => ({
                    value: item.value,
                    label: item.label,
                  }))}
                  value={field?.value ?? null}
                  onValueChange={(next) => {
                    setFieldId(next ?? "");
                    setChoice(null);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                    <ChevronDownIcon aria-hidden="true" />
                  </SelectTrigger>
                  <SelectContent sideOffset={4}>
                    <SelectGroup>
                      {fields.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Filter value</FieldLabel>
                <Combobox
                  disabled={disabled}
                  key={field?.value}
                  items={field?.options ?? []}
                  value={choice}
                  onValueChange={setChoice}
                >
                  <ComboboxInput placeholder="Search values…" />
                  <ComboboxContent sideOffset={4}>
                    <ComboboxEmpty>No matching values.</ComboboxEmpty>
                    <ComboboxList>
                      {(state) =>
                        state.items
                          .filter(
                            (item): item is string => typeof item === "string",
                          )
                          .map((item) => (
                            <ComboboxItem key={item} value={item}>
                              {item}
                              <ComboboxItemIndicator keepMounted>
                                <CheckIcon aria-hidden="true" />
                              </ComboboxItemIndicator>
                            </ComboboxItem>
                          ))
                      }
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
              </Field>
              {duplicate && (
                <p role="status" className="text-sm text-muted-foreground">
                  This condition is already included.
                </p>
              )}
              <Button
                disabled={!valid || disabled}
                onClick={() => {
                  if (disabled || !valid) return;
                  onValueChange([
                    ...value,
                    { field: field.value, value: choice },
                  ]);
                  setChoice(null);
                  setOpen(false);
                }}
              >
                <PlusIcon aria-hidden="true" /> Add condition
              </Button>
            </div>
          </PopoverContent>
        </Popover>
        {value.length > 0 && (
          <Button
            variant="ghost"
            disabled={disabled}
            onClick={() => {
              onValueChange([]);
              addButton.current?.focus();
            }}
          >
            Clear all
          </Button>
        )}
      </div>
      {value.length > 0 ? (
        <ul aria-label="Active filters" className="flex flex-wrap gap-2">
          {value.map((filter, index) => {
            const label =
              fields.find((item) => item.value === filter.field)?.label ??
              filter.field;
            return (
              <li
                key={JSON.stringify([filter.field, filter.value])}
                className="flex max-w-full items-center gap-1 rounded-md border border-border bg-muted py-0.5 ps-2 text-[13px] leading-5"
              >
                <span className="min-w-0 wrap-anywhere">
                  <span className="text-muted-foreground">{label}</span> is{" "}
                  {filter.value}
                </span>
                <Button
                  size="icon-xs"
                  variant="ghost"
                  disabled={disabled}
                  aria-label={`Remove ${label}: ${filter.value}`}
                  onClick={() => {
                    onValueChange(
                      value.filter((_, itemIndex) => itemIndex !== index),
                    );
                    addButton.current?.focus();
                  }}
                >
                  <XIcon aria-hidden="true" />
                </Button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">
          No filters. All results are included.
        </p>
      )}
      <p className="sr-only" role="status">
        {value.length} active {value.length === 1 ? "condition" : "conditions"}.
        Conditions are combined with AND.
      </p>
    </div>
  );
}
