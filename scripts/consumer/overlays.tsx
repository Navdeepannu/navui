"use client";

import { useState } from "react";

import { Button } from "@/registry/components/button";
import {
  Menu,
  MenuCheckboxItem,
  MenuContent,
  MenuGroup,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSub,
  MenuSubContent,
  MenuSubTrigger,
  MenuTrigger,
} from "@/registry/components/menu";
import {
  createPopoverController,
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/components/popover";
import {
  createTooltipController,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/components/tooltip";

export default function OverlayConsumer() {
  const [popover] = useState(() =>
    createPopoverController<{ projectId: string }>(),
  );
  const [tooltip] = useState(() => createTooltipController<string>());
  const [feedback, setFeedback] = useState("");
  const [checked, setChecked] = useState(false);
  const [sort, setSort] = useState<"name" | "updated" | null>("updated");
  return (
    <main className="mx-auto flex max-w-lg flex-col items-start gap-6 p-6">
      <h1 className="text-xl font-semibold">Installed overlay controls</h1>
      <Popover controller={popover}>
        <PopoverTrigger
          payload={{ projectId: "navui" }}
          render={<Button variant="outline" />}
        >
          Project information
        </PopoverTrigger>
        <PopoverContent<{ projectId: string }>>
          {(state) => (
            <>
              <PopoverTitle>Project {state.payload?.projectId}</PopoverTitle>
              <PopoverClose render={<Button variant="outline" />}>
                Done
              </PopoverClose>
            </>
          )}
        </PopoverContent>
      </Popover>
      <Tooltip controller={tooltip}>
        <TooltipTrigger payload="Save" render={<Button variant="outline" />}>
          Save preview
        </TooltipTrigger>
        <TooltipContent<string>>
          {(state) => `${state.payload ?? "Save"} this preview locally`}
        </TooltipContent>
      </Tooltip>
      <Menu onAction={(value) => setFeedback(value)}>
        <MenuTrigger render={<Button variant="outline" />}>
          Project actions
        </MenuTrigger>
        <MenuContent>
          <MenuGroup>
            <MenuItem value="duplicate">Duplicate</MenuItem>
            <MenuCheckboxItem
              value="archived"
              checked={checked}
              onCheckedChange={setChecked}
              closeOnSelect={false}
            >
              Show archived
            </MenuCheckboxItem>
          </MenuGroup>
          <MenuSub>
            <MenuSubTrigger>Sort projects</MenuSubTrigger>
            <MenuSubContent>
              <MenuRadioGroup
                value={sort}
                onValueChange={setSort}
                aria-label="Sort order"
              >
                <MenuRadioItem value="updated">Last updated</MenuRadioItem>
                <MenuRadioItem value="name">Name</MenuRadioItem>
              </MenuRadioGroup>
            </MenuSubContent>
          </MenuSub>
        </MenuContent>
      </Menu>
      <output aria-label="Local selection">
        {feedback} · {checked ? "Archived included" : "Active only"} · {sort}
      </output>
    </main>
  );
}
