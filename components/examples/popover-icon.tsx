"use client";

import { InfoIcon } from "lucide-react";

import { Button } from "@/registry/components/button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverDescription,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/components/popover";

export default function ProjectDetails() {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[13px] font-medium">Component explorer</span>
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Project details"
            />
          }
        >
          <InfoIcon aria-hidden="true" />
        </PopoverTrigger>
        <PopoverContent align="center">
          <div className="flex flex-col gap-1">
            <PopoverTitle>Project details</PopoverTitle>
            <PopoverDescription>
              A shared space for reviewing reusable components.
            </PopoverDescription>
          </div>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
            <dt className="text-muted-foreground">Owner</dt>
            <dd>Design systems team</dd>
            <dt className="text-muted-foreground">Access</dt>
            <dd>Workspace members</dd>
          </dl>
          <PopoverClose
            render={<Button variant="outline" size="sm" className="self-end" />}
          >
            Done
          </PopoverClose>
        </PopoverContent>
      </Popover>
    </div>
  );
}
