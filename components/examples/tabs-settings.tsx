"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/registry/components/field";
import { Input } from "@/registry/components/input";
import { Switch } from "@/registry/components/switch";
import {
  Tabs,
  TabsIndicator,
  TabsList,
  TabsPanel,
  TabsTab,
} from "@/registry/components/tabs";

export default function ProjectSettingsTabs() {
  const [name, setName] = useState("Launch dashboard");
  const [notify, setNotify] = useState(true);
  const [notice, setNotice] = useState("");

  return (
    <Tabs defaultValue="general" className="w-full max-w-sm">
      <TabsList aria-label="Project settings">
        <TabsTab value="general">General</TabsTab>
        <TabsTab value="notifications">Notifications</TabsTab>
        <TabsIndicator />
      </TabsList>
      <TabsPanel value="general" keepMounted>
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const project = new FormData(event.currentTarget).get("project");
            if (typeof project === "string") {
              setName(project.trim());
              setNotice("Project name saved in this preview.");
            }
          }}
        >
          <Field name="project">
            <FieldLabel>Project name</FieldLabel>
            <Input defaultValue={name} required pattern={String.raw`.*\S.*`} />
            <FieldError>Enter a project name.</FieldError>
          </Field>
          <Button type="submit" className="justify-self-start">
            Save changes
          </Button>
          <p role="status" className="min-h-5 text-sm text-muted-foreground">
            {notice}
          </p>
        </form>
      </TabsPanel>
      <TabsPanel value="notifications" keepMounted>
        <Field className="flex-row items-center justify-between gap-4">
          <div className="grid gap-0.5">
            <FieldLabel>Deployment updates</FieldLabel>
            <FieldDescription>
              Get an email when a new build goes live.
            </FieldDescription>
          </div>
          <Switch checked={notify} onCheckedChange={setNotify} />
        </Field>
      </TabsPanel>
    </Tabs>
  );
}
