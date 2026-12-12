"use client";

import { useState } from "react";
import { BellIcon, LinkIcon, SearchIcon } from "lucide-react";

import { Button } from "@/registry/components/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/components/tooltip";

const actions = [
  { label: "Search project", icon: SearchIcon },
  { label: "Copy project link", icon: LinkIcon },
  { label: "View notifications", icon: BellIcon },
];
export default function ProjectToolbar() {
  const [action, setAction] = useState("");
  return (
    <div className="flex flex-col items-center gap-3">
      <div role="group" aria-label="Project toolbar" className="flex gap-2">
        {actions.map(({ label, icon: Icon }) => (
          <Tooltip key={label}>
            <TooltipTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={label}
                  onClick={() =>
                    setAction(`${label} selected in this preview.`)
                  }
                />
              }
            >
              <Icon aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </div>
      <p role="status" className="min-h-5 text-xs text-muted-foreground">
        {action}
      </p>
    </div>
  );
}
