"use client";

import type { ComponentProps } from "react";
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  ItalicIcon,
  UnderlineIcon,
} from "lucide-react";

import { Toggle, ToggleGroup } from "./toggle";
import { Toolbar, ToolbarSeparator } from "./toolbar";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

type GroupProps = ComponentProps<typeof ToggleGroup>;
export type FormattingToolbarProps = Omit<
  ComponentProps<typeof Toolbar>,
  "children"
> & {
  marks?: string[];
  defaultMarks?: string[];
  onMarksChange?: GroupProps["onValueChange"];
  alignment?: string[];
  defaultAlignment?: string[];
  onAlignmentChange?: GroupProps["onValueChange"];
  disabled?: boolean;
};

const marksList = [
  { value: "bold", label: "Bold", icon: BoldIcon },
  { value: "italic", label: "Italic", icon: ItalicIcon },
  { value: "underline", label: "Underline", icon: UnderlineIcon },
];
const alignmentList = [
  { value: "start", label: "Align start", icon: AlignLeftIcon },
  { value: "center", label: "Align center", icon: AlignCenterIcon },
  { value: "end", label: "Align end", icon: AlignRightIcon },
];

export function FormattingToolbar({
  marks,
  defaultMarks,
  onMarksChange,
  alignment,
  defaultAlignment = ["start"],
  onAlignmentChange,
  disabled,
  orientation = "horizontal",
  ...props
}: FormattingToolbarProps) {
  return (
    <Toolbar aria-label="Text formatting" orientation={orientation} {...props}>
      <ToggleGroup
        orientation={orientation}
        multiple
        aria-label="Text style"
        value={marks}
        defaultValue={marks === undefined ? defaultMarks : undefined}
        onValueChange={onMarksChange}
        disabled={disabled}
      >
        {marksList.map(({ value, label, icon: Icon }) => (
          <Tooltip key={value}>
            <TooltipTrigger
              render={<Toggle size="icon" value={value} aria-label={label} />}
            >
              <Icon aria-hidden="true" />
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </ToggleGroup>
      <ToolbarSeparator />
      <ToggleGroup
        orientation={orientation}
        aria-label="Text alignment"
        value={alignment}
        defaultValue={alignment === undefined ? defaultAlignment : undefined}
        onValueChange={onAlignmentChange}
        deselectable={false}
        disabled={disabled}
      >
        {alignmentList.map(({ value, label, icon: Icon }) => (
          <Tooltip key={value}>
            <TooltipTrigger
              render={<Toggle size="icon" value={value} aria-label={label} />}
            >
              <Icon
                aria-hidden="true"
                className={value === "center" ? undefined : "rtl:-scale-x-100"}
              />
            </TooltipTrigger>
            <TooltipContent>{label}</TooltipContent>
          </Tooltip>
        ))}
      </ToggleGroup>
    </Toolbar>
  );
}
