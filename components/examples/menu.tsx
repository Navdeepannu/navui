"use client";

import { useState } from "react";
import {
  ArchiveIcon,
  ChevronDownIcon,
  CopyIcon,
  PencilIcon,
} from "lucide-react";

import { Button } from "@/registry/components/button";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuTrigger,
} from "@/registry/components/menu";

export default function ProjectActions() {
  const [status, setStatus] = useState("");
  return (
    <div className="flex flex-col items-center gap-3">
      <Menu
        onAction={(value) =>
          setStatus(
            `${value === "rename" ? "Rename" : value === "duplicate" ? "Duplicate" : "Archive"} selected for Component explorer.`,
          )
        }
      >
        <MenuTrigger render={<Button variant="outline" />}>
          Project actions
          <ChevronDownIcon aria-hidden="true" />
        </MenuTrigger>
        <MenuContent>
          <MenuGroup>
            <MenuItem value="rename">
              <MenuItemIcon>
                <PencilIcon aria-hidden="true" />
              </MenuItemIcon>
              Rename project
            </MenuItem>
            <MenuItem value="duplicate">
              <MenuItemIcon>
                <CopyIcon aria-hidden="true" />
              </MenuItemIcon>
              Duplicate project
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuGroup>
            <MenuItem
              value="archive"
              destructive
              data-agent-confirm="Archive project"
            >
              <MenuItemIcon>
                <ArchiveIcon aria-hidden="true" />
              </MenuItemIcon>
              Archive project
            </MenuItem>
          </MenuGroup>
        </MenuContent>
      </Menu>
      <p role="status" className="min-h-5 text-xs text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
