"use client";

import { useState } from "react";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/registry/components/command";

export default function CommandExample() {
  const [message, setMessage] = useState(
    "Choose an action to update this local preview.",
  );
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <Command
        onAction={(value) =>
          setMessage(
            value === "draft"
              ? "New draft is ready in this preview."
              : "Review queue opened in this preview.",
          )
        }
      >
        <CommandInput
          aria-label="Search document commands"
          placeholder="Find an action…"
        />
        <CommandEmpty>No actions match.</CommandEmpty>
        <CommandList>
          <CommandGroup>
            <CommandGroupLabel>Documents</CommandGroupLabel>
            <CommandItem value="draft">Create a draft</CommandItem>
            <CommandItem value="queue">Open review queue</CommandItem>
            <CommandItem value="publish" disabled>
              Publish · unavailable in preview
            </CommandItem>
          </CommandGroup>
        </CommandList>
      </Command>
      <p role="status" className="text-sm text-muted-foreground">
        {message}
      </p>
    </div>
  );
}
