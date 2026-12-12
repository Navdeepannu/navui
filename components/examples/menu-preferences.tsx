"use client";

import { useState } from "react";
import {
  CheckIcon,
  ChevronRightIcon,
  SlidersHorizontalIcon,
} from "lucide-react";

import { Button } from "@/registry/components/button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuGroupLabel,
  MenuItemIndicator,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/registry/components/menu";

export default function ProjectListOptions() {
  const [archived, setArchived] = useState(false);
  const [sort, setSort] = useState<"updated" | "name" | null>("updated");
  return (
    <div className="flex flex-col items-center gap-3">
      <Menu>
        <MenuTrigger render={<Button variant="outline" />}>
          <SlidersHorizontalIcon aria-hidden="true" />
          List options
        </MenuTrigger>
        <MenuContent>
          <MenuGroup>
            <MenuGroupLabel>Visibility</MenuGroupLabel>
            <MenuCheckboxItem
              value="archived"
              checked={archived}
              onCheckedChange={setArchived}
              closeOnSelect={false}
            >
              <MenuItemIndicator keepMounted>
                <CheckIcon aria-hidden="true" />
              </MenuItemIndicator>
              Show archived
            </MenuCheckboxItem>
          </MenuGroup>
          <MenuSeparator />
          <MenuSub>
            <MenuSubTrigger>
              Sort by
              <ChevronRightIcon
                aria-hidden="true"
                className="ms-auto rtl:rotate-180"
              />
            </MenuSubTrigger>
            <MenuSubContent>
              <MenuRadioGroup
                value={sort}
                onValueChange={setSort}
                aria-label="Sort projects"
              >
                <MenuRadioItem value="updated">
                  <MenuItemIndicator keepMounted>
                    <CheckIcon aria-hidden="true" />
                  </MenuItemIndicator>
                  Last updated
                </MenuRadioItem>
                <MenuRadioItem value="name">
                  <MenuItemIndicator keepMounted>
                    <CheckIcon aria-hidden="true" />
                  </MenuItemIndicator>
                  Project name
                </MenuRadioItem>
              </MenuRadioGroup>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
      <p role="status" className="text-xs text-muted-foreground">
        {archived ? "Including archived projects" : "Active projects only"} ·
        Sorted by {sort === "name" ? "name" : "last updated"}
      </p>
    </div>
  );
}
