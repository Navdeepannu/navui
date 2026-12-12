"use client";

import { useState } from "react";
import {
  CopyIcon,
  DownloadIcon,
  FilePlusIcon,
  MoreHorizontalIcon,
} from "lucide-react";

import { Button } from "@/registry/components/button";
import {
  Menu,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItem,
  MenuItemIcon,
  MenuSeparator,
  MenuShortcut,
  MenuTrigger,
} from "@/registry/components/menu";

export default function DocumentActions() {
  const [status, setStatus] = useState("");
  return (
    <div className="flex flex-col items-center gap-3">
      <Menu
        onAction={(value) => setStatus(`${value} selected in this preview.`)}
      >
        <MenuTrigger
          render={
            <Button
              variant="outline"
              size="icon"
              aria-label="Document actions"
            />
          }
        >
          <MoreHorizontalIcon aria-hidden="true" />
        </MenuTrigger>
        <MenuContent align="end">
          <MenuGroup>
            <MenuGroupLabel>Document</MenuGroupLabel>
            <MenuItem value="New document" shortcut="mod+n">
              <MenuItemIcon>
                <FilePlusIcon aria-hidden="true" />
              </MenuItemIcon>
              New document
              <MenuShortcut />
            </MenuItem>
            <MenuItem value="Duplicate" shortcut="mod+shift+d">
              <MenuItemIcon>
                <CopyIcon aria-hidden="true" />
              </MenuItemIcon>
              Duplicate
              <MenuShortcut />
            </MenuItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuGroup>
            <MenuGroupLabel>Export</MenuGroupLabel>
            <MenuItem value="Download" shortcut="mod+shift+e">
              <MenuItemIcon>
                <DownloadIcon aria-hidden="true" />
              </MenuItemIcon>
              Download
              <MenuShortcut />
            </MenuItem>
            <MenuItem value="Publish" disabled>
              Publish to workspace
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
