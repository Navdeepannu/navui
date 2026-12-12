"use client";

import { useState } from "react";
import { CheckIcon, ChevronDownIcon, XIcon } from "lucide-react";

import { Button } from "@/registry/components/button";
import { Checkbox } from "@/registry/components/checkbox";
import {
  Combobox,
  ComboboxChip,
  ComboboxChipRemove,
  ComboboxChips,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxLabel,
  ComboboxList,
} from "@/registry/components/combobox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/registry/components/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/registry/components/field";
import { Input } from "@/registry/components/input";
import {
  Menu,
  MenuContent,
  MenuItem,
  MenuTrigger,
} from "@/registry/components/menu";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/components/popover";
import { Radio, RadioGroup } from "@/registry/components/radio-group";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/components/select";
import { Switch } from "@/registry/components/switch";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/registry/components/tabs";
import { Textarea } from "@/registry/components/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/components/tooltip";

const labels = ["Design", "Engineering", "Documentation", "Accessibility"];
export default function FoundationSettings({
  onSave,
}: {
  onSave?: (values: FormData) => Promise<void>;
}) {
  const [selected, setSelected] = useState(["Design"]);
  const [notice, setNotice] = useState("");
  const [slug, setSlug] = useState("not valid");
  const invalidSlug = !/^[a-z0-9-]+$/.test(slug);
  return (
    <section
      aria-label="Foundation composition fixture"
      className="mx-auto w-full max-w-2xl p-4 sm:p-6"
    >
      <Tabs defaultValue="general">
        <TabsList aria-label="Project settings sections">
          <TabsTab value="general">General</TabsTab>
          <TabsTab value="notifications">Notifications</TabsTab>
        </TabsList>
        <TabsPanel value="general" keepMounted>
          <form
            aria-label="Project settings"
            onSubmit={(event) => event.preventDefault()}
            onReset={() => {
              setSelected(["Design"]);
              setNotice("");
              setSlug("not valid");
            }}
          >
            <FieldGroup>
              <div className="grid min-w-0 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel>Project name</FieldLabel>
                  <Input
                    name="project"
                    defaultValue="NavUI Foundation"
                    required
                    maxLength={64}
                  />
                  <FieldDescription>
                    Shown to workspace members.
                  </FieldDescription>
                </Field>
                <Field>
                  <FieldLabel>Access</FieldLabel>
                  <Select
                    name="access"
                    items={["Private", "Workspace"]}
                    defaultValue="Private"
                  >
                    <SelectTrigger>
                      <SelectValue />
                      <ChevronDownIcon aria-hidden="true" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="Private">Private</SelectItem>
                        <SelectItem value="Workspace">Workspace</SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              </div>
              <Field invalid={invalidSlug}>
                <FieldLabel>Project slug</FieldLabel>
                <Input
                  name="slug"
                  value={slug}
                  onValueChange={setSlug}
                  pattern="[a-z0-9-]+"
                  required
                />
                <FieldError match>
                  Use lowercase letters, numbers and hyphens.
                </FieldError>
              </Field>
              <Field>
                <FieldLabel>Description</FieldLabel>
                <Textarea
                  name="description"
                  rows={3}
                  defaultValue="A shared foundation for project interfaces."
                />
              </Field>
              <Combobox
                multiple
                items={labels}
                value={selected}
                onValueChange={setSelected}
                name="labels"
              >
                <ComboboxLabel>Project labels</ComboboxLabel>
                <ComboboxChips>
                  {selected.map((label) => (
                    <ComboboxChip key={label} value={label}>
                      {label}
                      <ComboboxChipRemove aria-label={`Remove ${label}`}>
                        <XIcon aria-hidden="true" />
                      </ComboboxChipRemove>
                    </ComboboxChip>
                  ))}
                  <ComboboxInput
                    placeholder="Add labels…"
                    className="w-auto min-w-24 flex-1"
                  />
                </ComboboxChips>
                <ComboboxContent>
                  <ComboboxEmpty>No matching labels.</ComboboxEmpty>
                  <ComboboxList>
                    {(state) =>
                      state.items
                        .filter((item) => typeof item === "string")
                        .map((label) => (
                          <ComboboxItem key={label} value={label}>
                            {label}
                            <ComboboxItemIndicator keepMounted>
                              <CheckIcon aria-hidden="true" />
                            </ComboboxItemIndicator>
                          </ComboboxItem>
                        ))
                    }
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
              <label className="flex min-h-8 items-center gap-2 text-[13px] leading-5">
                <Checkbox name="digest" defaultChecked />
                Send a weekly summary
              </label>
              <fieldset>
                <legend className="mb-2 text-[13px] leading-5 font-medium">
                  Density
                </legend>
                <RadioGroup
                  name="density"
                  defaultValue="Comfortable"
                  aria-label="Density"
                >
                  {["Comfortable", "Compact"].map((value) => (
                    <label
                      key={value}
                      className="flex min-h-8 items-center gap-2 text-[13px] leading-5"
                    >
                      <Radio value={value} />
                      {value}
                    </label>
                  ))}
                </RadioGroup>
              </fieldset>
              <Field>
                <FieldLabel>Automatic backups</FieldLabel>
                <FieldDescription>
                  Keep local project settings backed up.
                </FieldDescription>
                <Switch name="backups" defaultChecked />
              </Field>
              <Field disabled>
                <FieldLabel>Organization</FieldLabel>
                <Input
                  name="organization"
                  defaultValue="Design systems"
                  disabled
                />
              </Field>
              <div className="flex flex-wrap items-center gap-3">
                <Menu onAction={(value) => setNotice(`Selected: ${value}`)}>
                  <MenuTrigger render={<Button variant="outline" />}>
                    Project actions
                  </MenuTrigger>
                  <MenuContent>
                    <MenuItem value="duplicate">Duplicate project</MenuItem>
                    <MenuItem value="publish" disabled>
                      Publish project
                    </MenuItem>
                  </MenuContent>
                </Menu>
                <Popover>
                  <PopoverTrigger render={<Button variant="outline" />}>
                    Display preferences
                  </PopoverTrigger>
                  <PopoverContent>
                    <PopoverTitle>Display preferences</PopoverTitle>
                    <Field>
                      <FieldLabel>Project icons</FieldLabel>
                      <Switch defaultChecked />
                    </Field>
                  </PopoverContent>
                </Popover>
                <Dialog>
                  <DialogTrigger render={<Button variant="outline" />}>
                    Review settings
                  </DialogTrigger>
                  <DialogContent>
                    <DialogTitle>Review project settings</DialogTitle>
                    <DialogDescription>
                      Review the project before saving your changes.
                    </DialogDescription>
                    <DialogClose render={<Button variant="outline" />}>
                      Done reviewing
                    </DialogClose>
                  </DialogContent>
                </Dialog>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        variant="outline"
                        disabled
                        focusableWhenDisabled
                      />
                    }
                  >
                    Deploy
                  </TooltipTrigger>
                  <TooltipContent>
                    Deployment is unavailable in this internal fixture.
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="flex flex-wrap gap-3">
                <Button
                  type="submit"
                  onClick={async (event) => {
                    event.preventDefault();
                    const form = event.currentTarget.closest("form");
                    if (!form?.reportValidity()) return;
                    try {
                      await onSave?.(new FormData(form));
                      setNotice("Settings saved.");
                    } catch (error) {
                      setNotice("Settings could not be saved. Try again.");
                      throw error;
                    }
                  }}
                >
                  {(state) =>
                    state.pending ? "Saving settings…" : "Save changes"
                  }
                </Button>
                <Button type="reset" variant="outline">
                  Discard changes
                </Button>
              </div>
              <p role="status" className="text-[13px] leading-5">
                {notice}
              </p>
            </FieldGroup>
          </form>
        </TabsPanel>
        <TabsPanel value="notifications">
          <p className="text-[13px] leading-5 text-muted-foreground">
            Notification preferences use the weekly summary and backup controls
            in General.
          </p>
        </TabsPanel>
      </Tabs>
    </section>
  );
}
